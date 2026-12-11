#!/usr/bin/env python3
"""Recipop 상태를 읽기만 하고, 작업 상황판 형식의 기록 파일을 만든다.
출력 경로: 첫 번째 인자. 비밀 값(키, 광고 ID)은 기록에 적지 않는다."""
import os, sys, json, time, datetime, urllib.request, urllib.parse, urllib.error
import jwt

OUT = sys.argv[1]
KST = datetime.timezone(datetime.timedelta(hours=9))
now_kst = datetime.datetime.now(KST).strftime('%Y-%m-%d %H:%M')
lines_done, lines_todo, lines_user, lines_block = [], [], [], []


def http(url, headers=None, data=None, method=None):
    req = urllib.request.Request(url, headers=headers or {}, data=data, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


# 1) 아이폰
ios_state = {}
try:
    n = int(time.time())
    tok = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': n, 'exp': n + 600, 'aud': 'appstoreconnect-v1'},
                     open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256',
                     headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})
    h = {'Authorization': 'Bearer ' + tok}
    A = 'https://api.appstoreconnect.apple.com'
    app = http(A + '/v1/apps?filter[bundleId]=com.mrbyun.recipop', h)['data'][0]
    vs = http(A + '/v1/apps/%s/appStoreVersions?filter[platform]=IOS' % app['id'], h)['data']
    names = {'READY_FOR_SALE': '판매 중', 'WAITING_FOR_REVIEW': '심사 대기', 'IN_REVIEW': '심사 중',
             'PENDING_DEVELOPER_RELEASE': '승인됨, 출시 대기', 'REJECTED': '거절됨',
             'PREPARE_FOR_SUBMISSION': '제출 준비 중', 'DEVELOPER_REJECTED': '제출 취소됨',
             'METADATA_REJECTED': '메타데이터 거절됨', 'PROCESSING_FOR_DISTRIBUTION': '배포 처리 중'}
    for v in vs:
        s = v['attributes']['appStoreState']
        ios_state[v['attributes']['versionString']] = s
        lines_done.append('아이폰 %s: %s' % (v['attributes']['versionString'], names.get(s, s)))
    if any(s == 'REJECTED' or s == 'METADATA_REJECTED' for s in ios_state.values()):
        lines_user.append('아이폰 심사가 거절됨 — 앱스토어 커넥트의 해결 센터 확인')
        lines_block.append('아이폰 심사 거절')
except Exception as e:
    lines_block.append('아이폰 상태를 못 읽음: %s' % type(e).__name__)

# 2) 안드로이드
try:
    P = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.mrbyun.recipop'
    ph = {'Authorization': 'Bearer ' + os.environ['PLAY_TOKEN']}
    edit = http(P + '/edits', dict(ph, **{'Content-Type': 'application/json'}), data=b'{}', method='POST')['id']
    try:
        for t in ('production', 'alpha', 'internal'):
            try:
                tr = http('%s/edits/%s/tracks/%s' % (P, edit, t), ph)
            except urllib.error.HTTPError:
                continue
            for r in tr.get('releases', []):
                lines_done.append('안드로이드 %s 트랙 %s: %s (%s)' % (t, r.get('name', ''), r.get('status', ''), ','.join(r.get('versionCodes', []))))
    finally:
        try:
            http('%s/edits/%s' % (P, edit), ph, method='DELETE')
        except Exception:
            pass
    lines_user.append('안드로이드 구글 심사 진행은 API로 안 보임 — Play Console 게시 개요에서 확인')
except Exception as e:
    lines_block.append('안드로이드 상태를 못 읽음: %s' % type(e).__name__)

# 3) AdMob (동의 후 키가 들어 있을 때만)
need = ('ADMOB_PUB_ID', 'ADMOB_CLIENT_ID', 'ADMOB_CLIENT_SECRET', 'ADMOB_REFRESH_TOKEN')
if all(os.environ.get(k) for k in need):
    try:
        tk = http('https://oauth2.googleapis.com/token', data=urllib.parse.urlencode({
            'client_id': os.environ['ADMOB_CLIENT_ID'], 'client_secret': os.environ['ADMOB_CLIENT_SECRET'],
            'refresh_token': os.environ['ADMOB_REFRESH_TOKEN'], 'grant_type': 'refresh_token'}).encode(), method='POST')['access_token']
        res = http('https://admob.googleapis.com/v1/accounts/%s/apps?pageSize=50' % os.environ['ADMOB_PUB_ID'],
                   {'Authorization': 'Bearer ' + tk})
        ap = {'APPROVED': '승인됨', 'IN_REVIEW': '검토 중', 'ACTION_REQUIRED': '조치 필요', 'UNSPECIFIED': '미확인'}
        for a in res.get('apps', []):
            nm = a.get('manualAppInfo', {}).get('displayName') or a.get('linkedAppInfo', {}).get('displayName') or '앱'
            lines_done.append('AdMob %s (%s): %s' % (nm, a.get('platform', ''), ap.get(a.get('appApprovalState'), a.get('appApprovalState'))))
    except Exception as e:
        lines_block.append('AdMob 상태를 못 읽음: %s' % type(e).__name__)
else:
    lines_user.append('AdMob 자동 확인은 구글 읽기 전용 동의가 아직 없어 꺼져 있음')

# 상태 줄
if lines_block:
    state = '멈춤'
elif any('심사 대기' in l or '심사 중' in l for l in lines_done):
    state = '진행 중'
else:
    state = '진행 중'
summary = lines_done[0] if lines_done else '확인할 내용을 못 읽음'

with open(OUT, 'w', encoding='utf-8') as f:
    f.write('# Recipop 자동 확인 (매일 아침)\n')
    f.write('- 갱신: %s (KST)\n- 상태: %s\n- 한 줄 요약: %s\n\n' % (now_kst, state, summary))
    f.write('## 한 일 (자동으로 읽은 상태)\n' + '\n'.join('- ' + l for l in lines_done) + '\n\n')
    f.write('## Claude 다음 할 일\n- 내일 아침 같은 확인을 자동으로 다시 함\n\n')
    f.write('## 사용자가 할 일\n' + ('\n'.join('- ' + l for l in lines_user) or '- 없음') + '\n\n')
    f.write('## 막힌 곳\n' + ('\n'.join('- ' + l for l in lines_block) or '- 없음') + '\n\n')
    f.write('## 수익·비용 메모\n- 아직 수익 없음\n\n')
    f.write('## 위치\n- 저장소: github.com/mrbyun-bot/recipop, 워크플로 status-report\n')
# 공개 저장소의 실행 기록에 매출·심사 내용이 남지 않도록 본문은 출력하지 않는다
print('기록 파일 만듦: %d줄' % len(open(OUT, encoding='utf-8').read().splitlines()))
