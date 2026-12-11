#!/usr/bin/env python3
"""앱스토어 판매 보고서(Sales and Trends)를 읽기만 해서 앱별 다운로드·인앱 결제·매출 숫자를 JSON 으로 만든다.
앱별 심사 상태(버전, 심사 대기·심사 중·통과·판매 중 등)도 함께 읽는다.
모든 앱(같은 개발자 계정)을 함께 센다. 출력 경로: 첫 번째 인자. 비밀 값은 적지 않는다."""
import os, sys, json, time, gzip, io, datetime, urllib.request, urllib.error
import jwt

OUT = sys.argv[1]
VENDOR = os.environ.get('ASC_VENDOR_NUMBER', '95266711')  # 앱스토어 커넥트 > 지불 및 재무 보고서의 공급업체 번호(비밀 아님)
A = 'https://api.appstoreconnect.apple.com/v1/salesReports'


def token():
    n = int(time.time())
    return jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': n, 'exp': n + 1200, 'aud': 'appstoreconnect-v1'},
                      open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256',
                      headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


TOK = token()


def report(freq, date):
    q = 'filter[frequency]=%s&filter[reportType]=SALES&filter[reportSubType]=SUMMARY&filter[vendorNumber]=%s&filter[reportDate]=%s&filter[version]=1_0' % (freq, VENDOR, date)
    req = urllib.request.Request(A + '?' + q, headers={'Authorization': 'Bearer ' + TOK, 'Accept': 'application/a-gzip'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return []  # 그날(달) 판매 없음
        raise
    text = gzip.GzipFile(fileobj=io.BytesIO(raw)).read().decode('utf-8')
    rows = [l.split('\t') for l in text.splitlines() if l.strip()]
    head = rows[0]
    return [dict(zip(head, r)) for r in rows[1:]]


apps, iap = {}, []
today = datetime.date.today()
first = today.replace(day=1)


def add(rows, recent):
    for r in rows:
        t = r.get('Product Type Identifier', '')
        units = int(float(r.get('Units', '0') or 0))
        money = float(r.get('Developer Proceeds', '0') or 0) * units
        cur = r.get('Currency of Proceeds', '')
        if t.startswith('IA'):
            iap.append((r.get('Parent Identifier', ''), units, money, cur, recent))
            continue
        a = apps.setdefault(r.get('SKU', ''), {'title': r.get('Title', ''), 'apple_id': r.get('Apple Identifier', ''),
                                                'downloads': 0, 'downloads_30d': 0, 'updates': 0, 'iap': 0, 'iap_30d': 0, 'proceeds': {}})
        if t in ('1', '1F', '1T', 'F1', '1E', '1EP', '1EU'):
            a['downloads'] += units
            if recent:
                a['downloads_30d'] += units
        elif t.startswith('7') or t == 'F7':
            a['updates'] += units
        if money:
            a['proceeds'][cur] = round(a['proceeds'].get(cur, 0) + money, 2)


errors = []
# 지난달까지는 월 보고서, 이번 달은 일 보고서 (출시가 2026년이라 올해만 셈)
m = datetime.date(today.year, 1, 1)
while m < first:
    try:
        add(report('MONTHLY', m.strftime('%Y-%m')), False)
    except Exception as e:
        errors.append('월 %s: %s' % (m.strftime('%Y-%m'), e))
    m = (m.replace(day=28) + datetime.timedelta(days=4)).replace(day=1)
recent_from = today - datetime.timedelta(days=30)
for i in range(1, 32):
    d = today - datetime.timedelta(days=i)
    if d < recent_from:
        break
    try:
        rows = report('DAILY', d.isoformat())
    except Exception as e:
        errors.append('일 %s: %s' % (d, e))
        continue
    if d >= first:
        add(rows, True)
    else:  # 지난달 일자는 월 보고서에 이미 들어 있으므로 30일 숫자만 센다
        for r in rows:
            t = r.get('Product Type Identifier', '')
            units = int(float(r.get('Units', '0') or 0))
            if t.startswith('IA'):
                iap.append((r.get('Parent Identifier', ''), units, 0, '', True, 'only30'))
            elif t in ('1', '1F', '1T', 'F1', '1E', '1EP', '1EU'):
                apps.setdefault(r.get('SKU', ''), {'title': r.get('Title', ''), 'apple_id': r.get('Apple Identifier', ''), 'downloads': 0, 'downloads_30d': 0, 'updates': 0, 'iap': 0, 'iap_30d': 0, 'proceeds': {}})['downloads_30d'] += units

for x in iap:
    sku, units, money, cur, recent = x[:5]
    a = apps.setdefault(sku, {'title': sku, 'apple_id': '', 'downloads': 0, 'downloads_30d': 0, 'updates': 0, 'iap': 0, 'iap_30d': 0, 'proceeds': {}})
    if len(x) == 5:
        a['iap'] += units
        if money:
            a['proceeds'][cur] = round(a['proceeds'].get(cur, 0) + money, 2)
    if recent:
        a['iap_30d'] += units

# 앱별 심사 상태 (읽기만): 같은 개발자 계정의 모든 앱, 플랫폼별 최근 버전 몇 개
def review_states():
    h = {'Authorization': 'Bearer ' + TOK}
    B = 'https://api.appstoreconnect.apple.com/v1'
    res = {}
    with urllib.request.urlopen(urllib.request.Request(B + '/apps?limit=200&fields[apps]=name,bundleId', headers=h), timeout=60) as r:
        al = json.load(r)['data']
    for ap in al:
        try:
            u = B + '/apps/%s/appStoreVersions?limit=10&fields[appStoreVersions]=versionString,appStoreState,appVersionState,platform,createdDate' % ap['id']
            with urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=60) as r:
                vs = json.load(r)['data']
        except Exception as e:
            errors.append('심사 상태 %s: %s' % (ap['id'], e))
            continue
        vv = []
        for v in vs:
            t = v['attributes']
            vv.append({'v': t.get('versionString', ''), 'state': t.get('appVersionState') or t.get('appStoreState') or '',
                       'store': t.get('appStoreState') or '', 'platform': t.get('platform') or '', 'created': t.get('createdDate') or ''})
        vv.sort(key=lambda x: x['created'], reverse=True)
        res[ap['id']] = {'name': ap['attributes'].get('name', ''), 'versions': vv[:6]}
    return res


try:
    review = review_states()
except Exception as e:
    review = {}
    errors.append('심사 상태: %s' % e)

out = {'at': int(time.time()), 'through': (today - datetime.timedelta(days=1)).isoformat(), 'apps': list(apps.values()), 'review': review, 'review_at': int(time.time())}
if errors:
    out['errors'] = errors[:5]
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
# 이 저장소는 공개라 실행 기록(로그)을 누구나 볼 수 있습니다. 매출·다운로드 숫자는 파일로만 남기고 로그에는 찍지 않습니다.
print('앱 %d개 숫자 기록 완료 (내용은 로그에 출력하지 않음)' % len(out['apps']))
