#!/usr/bin/env python3
"""Game Center 설정 (여러 번 실행해도 안전): 번들 ID 기능 켜기, 순위표 1개, 업적 6개, 한·영·일 문구, 업적 그림.
환경 변수: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH"""
import os, json, time, hashlib, urllib.request, urllib.error
import jwt

API = 'https://api.appstoreconnect.apple.com'
BUNDLE = 'com.mrbyun.recipop'
now = int(time.time())
TOK = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1150, 'aud': 'appstoreconnect-v1'},
                 open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})
FAIL = []


def call(method, path, body=None, raw=None, headers=None, noauth=False):
    url = path if path.startswith('http') else API + path
    h = {} if noauth else {'Authorization': 'Bearer ' + TOK}
    if body is not None: h['Content-Type'] = 'application/json'
    if headers: h.update(headers)
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url, method=method, data=data, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            t = r.read(); return r.status, (json.loads(t) if t and t[:1] in b'{[' else {})
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try: js = json.loads(t)
        except Exception: js = {'raw': t}
        return e.code, js


def step(name, res, quiet_dup=False):
    code, js = res
    if code >= 300:
        msg = json.dumps(js.get('errors', js), ensure_ascii=False)[:600]
        if quiet_dup and code == 409: print(f'  · {name} (이미 있음)'); return None
        print(f'  ✗ {name} ({code}) {msg}'); FAIL.append(name); return None
    print(f'  ✓ {name}'); return js


def get_all(path):
    out, nxt = [], path
    while nxt:
        code, js = call('GET', nxt)
        if code >= 300: print('  ✗ GET', path, code, str(js)[:300]); return out
        out += js.get('data', []); nxt = js.get('links', {}).get('next')
    return out


def rel(t, i): return {'data': {'type': t, 'id': i}}


app = get_all(f'/v1/apps?filter[bundleId]={BUNDLE}')[0]; APP = app['id']; print('앱', APP)

print('[번들 ID 기능]')
bid = get_all(f'/v1/bundleIds?filter[identifier]={BUNDLE}')[0]['id']
caps = get_all(f'/v1/bundleIds/{bid}/bundleIdCapabilities')
if any(c['attributes'].get('capabilityType') == 'GAME_CENTER' for c in caps): print('  · Game Center 기능 이미 켜짐')
else: step('Game Center 기능 켜기', call('POST', '/v1/bundleIdCapabilities', {'data': {'type': 'bundleIdCapabilities', 'attributes': {'capabilityType': 'GAME_CENTER'}, 'relationships': {'bundleId': rel('bundleIds', bid)}}}))

print('[Game Center 정보]')
code, js = call('GET', f'/v1/apps/{APP}/gameCenterDetail')
if code < 300 and js.get('data'): GCD = js['data']['id']; print('  · 이미 있음', GCD)
else:
    js = step('Game Center 만들기', call('POST', '/v1/gameCenterDetails', {'data': {'type': 'gameCenterDetails', 'attributes': {}, 'relationships': {'app': rel('apps', APP)}}}))
    GCD = js['data']['id'] if js else None
if not GCD: raise SystemExit('Game Center 정보를 만들 수 없습니다: ' + str(FAIL))

LOCS = ['ko', 'en-US', 'ja']
print('[순위표]')
LB = 'recipop.best'
have = {x['attributes']['vendorIdentifier']: x for x in get_all(f'/v1/gameCenterDetails/{GCD}/gameCenterLeaderboards')}
if LB in have: LBID = have[LB]['id']; print('  · 이미 있음')
else:
    js = step('순위표 만들기', call('POST', '/v1/gameCenterLeaderboards', {'data': {'type': 'gameCenterLeaderboards', 'attributes': {
        'defaultFormatter': 'INTEGER', 'referenceName': 'Best Score', 'vendorIdentifier': LB, 'submissionType': 'BEST_SCORE',
        'scoreSortType': 'DESC', 'scoreRangeStart': '0', 'scoreRangeEnd': '99999999'}, 'relationships': {'gameCenterDetail': rel('gameCenterDetails', GCD)}}}))
    LBID = js['data']['id'] if js else None
LBN = {'ko': ('최고 점수', '점'), 'en-US': ('Best Score', 'pts'), 'ja': ('ハイスコア', '点')}
if LBID:
    got = {l['attributes']['locale'] for l in get_all(f'/v1/gameCenterLeaderboards/{LBID}/localizations')}
    for loc in LOCS:
        if loc in got: continue
        n, suf = LBN[loc]
        step(f'순위표 문구 {loc}', call('POST', '/v1/gameCenterLeaderboardLocalizations', {'data': {'type': 'gameCenterLeaderboardLocalizations', 'attributes': {
            'locale': loc, 'name': n, 'formatterOverride': 'INTEGER', 'formatterSuffix': suf, 'formatterSuffixSingular': suf}, 'relationships': {'gameCenterLeaderboard': rel('gameCenterLeaderboards', LBID)}}}))

ACH = [  # key, 점수, ko(이름, 전, 후), en, ja
    ('first_dish', 10, ('첫 요리', '요리를 처음 완성해 보세요.', '첫 요리를 완성했어요!'), ('First Dish', 'Complete your first dish.', 'You completed your first dish!'), ('はじめての料理', '初めて料理を完成させよう。', '初めての料理を完成させました！')),
    ('dish_10', 20, ('요리 10가지', '서로 다른 요리 10가지를 만들어 보세요.', '요리 10가지를 만들었어요!'), ('10 Dishes', 'Make 10 different dishes.', 'You made 10 different dishes!'), ('料理10種類', '10種類の料理を作ろう。', '10種類の料理を作りました！')),
    ('dish_50', 40, ('요리 50가지', '서로 다른 요리 50가지를 만들어 보세요.', '요리 50가지를 만들었어요!'), ('50 Dishes', 'Make 50 different dishes.', 'You made 50 different dishes!'), ('料理50種類', '50種類の料理を作ろう。', '50種類の料理を作りました！')),
    ('combo_5', 20, ('5연속 콤보', '콤보를 5번 이어 보세요.', '5연속 콤보를 달성했어요!'), ('5x Combo', 'Chain a 5x combo.', 'You chained a 5x combo!'), ('5コンボ', '5コンボを達成しよう。', '5コンボを達成しました！')),
    ('day_10', 30, ('10일 클리어', '스테이지를 10번 클리어해 보세요.', '스테이지 10번을 클리어했어요!'), ('10 Days Cleared', 'Clear 10 days.', 'You cleared 10 days!'), ('10日クリア', '10日分をクリアしよう。', '10日分をクリアしました！')),
    ('cooked_1', 30, ('진짜 요리', '레시피를 보고 직접 요리해 보세요.', '직접 요리를 완성했어요!'), ('Real Cook', 'Cook a real recipe yourself.', 'You cooked a real recipe!'), ('本物の料理', 'レシピを見て実際に作ろう。', '実際に料理を作りました！')),
]
print('[업적]')
have = {x['attributes']['vendorIdentifier']: x for x in get_all(f'/v1/gameCenterDetails/{GCD}/gameCenterAchievements')}
for key, pts, ko, en, ja in ACH:
    vid = 'recipop.' + key
    if vid in have: AID = have[vid]['id']; print(f'  · {key} 이미 있음')
    else:
        js = step(f'업적 {key}', call('POST', '/v1/gameCenterAchievements', {'data': {'type': 'gameCenterAchievements', 'attributes': {
            'referenceName': key, 'vendorIdentifier': vid, 'points': pts, 'showBeforeEarned': True, 'repeatable': False}, 'relationships': {'gameCenterDetail': rel('gameCenterDetails', GCD)}}}))
        AID = js['data']['id'] if js else None
    if not AID: continue
    locs = {l['attributes']['locale']: l for l in get_all(f'/v1/gameCenterAchievements/{AID}/localizations')}
    for loc, (n, b, a) in zip(LOCS, (ko, en, ja)):
        if loc in locs: LID = locs[loc]['id']
        else:
            js = step(f'  문구 {key} {loc}', call('POST', '/v1/gameCenterAchievementLocalizations', {'data': {'type': 'gameCenterAchievementLocalizations', 'attributes': {
                'locale': loc, 'name': n, 'beforeEarnedDescription': b, 'afterEarnedDescription': a}, 'relationships': {'gameCenterAchievement': rel('gameCenterAchievements', AID)}}}))
            LID = js['data']['id'] if js else None
        if not LID: continue
        # 그림 (이미 올라가 있으면 건너뜀)
        code, im = call('GET', f'/v1/gameCenterAchievementLocalizations/{LID}/gameCenterAchievementImage')
        if code < 300 and im.get('data'):
            st = ((im['data'].get('attributes') or {}).get('assetDeliveryState') or {}).get('state')
            if st == 'COMPLETE': continue
            call('DELETE', f'/v1/gameCenterAchievementImages/{im["data"]["id"]}')   # 올리다 만 것은 지우고 다시
        path = f'tools/gc_icons/{key}.png'; blob = open(path, 'rb').read()
        js = step(f'  그림 예약 {key} {loc}', call('POST', '/v1/gameCenterAchievementImages', {'data': {'type': 'gameCenterAchievementImages', 'attributes': {
            'fileName': f'{key}.png', 'fileSize': len(blob)}, 'relationships': {'gameCenterAchievementLocalization': rel('gameCenterAchievementLocalizations', LID)}}}))
        if not js: continue
        iid = js['data']['id']
        for op in js['data']['attributes'].get('uploadOperations', []):
            hdr = {h['name']: h['value'] for h in op.get('requestHeaders', [])}
            c, r = call(op['method'], op['url'], raw=blob[op['offset']:op['offset'] + op['length']], headers=hdr, noauth=True)
            if c >= 300: print('  ✗ 그림 올리기', c, str(r)[:200]); FAIL.append('upload ' + key)
        step(f'  그림 확정 {key} {loc}', call('PATCH', f'/v1/gameCenterAchievementImages/{iid}', {'data': {'type': 'gameCenterAchievementImages', 'id': iid, 'attributes': {
            'uploaded': True}}}))

print('[버전에 Game Center 켜기]')
gv = get_all(f'/v1/gameCenterDetails/{GCD}/gameCenterAppVersions')
print('  버전 목록:', [(g['id'][:8], g['attributes'].get('enabled')) for g in gv])
for g in gv:
    if not g['attributes'].get('enabled'):
        step('버전 Game Center 켜기', call('PATCH', f'/v1/gameCenterAppVersions/{g["id"]}', {'data': {'type': 'gameCenterAppVersions', 'id': g['id'], 'attributes': {'enabled': True}}}))
gv = get_all(f'/v1/gameCenterDetails/{GCD}/gameCenterAppVersions')
print('  켠 뒤:', [(g['id'][:8], g['attributes'].get('enabled')) for g in gv])
vers = get_all(f'/v1/apps/{APP}/appStoreVersions?filter[appStoreState]=PREPARE_FOR_SUBMISSION')
for v in vers:
    code, js = call('GET', f'/v1/appStoreVersions/{v["id"]}/gameCenterAppVersion')
    print('  버전', v['attributes'].get('versionString'), '→ Game Center 연결:', (js.get('data') or {}).get('attributes') if code < 300 else code)

for v in vers:
    code, js = call('GET', f'/v1/appStoreVersions/{v["id"]}/gameCenterAppVersion')
    if code < 300 and js.get('data'): continue
    step('버전 Game Center 만들기', call('POST', '/v1/gameCenterAppVersions', {'data': {'type': 'gameCenterAppVersions', 'attributes': {'enabled': True}, 'relationships': {'appStoreVersion': rel('appStoreVersions', v['id'])}}}))
    code, js = call('GET', f'/v1/appStoreVersions/{v["id"]}/gameCenterAppVersion'); print('  확인:', code, (js.get('data') or {}).get('attributes') if code < 300 else str(js)[:300])

print('끝. 실패:', FAIL if FAIL else '없음')
