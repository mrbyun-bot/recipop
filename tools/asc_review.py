#!/usr/bin/env python3
"""App Store 심사 준비 (여러 번 실행해도 안전).
- 앱 정보: 카테고리(게임>퍼즐), 부제목, 개인정보처리방침 URL
- 버전 1.0: 설명·키워드·지원 URL (한·영·일), iPhone 6.7형 스크린샷
- 연령 등급, 가격(무료), 최신 빌드 연결, 심사 메모
- 인앱 상품 심사용 스크린샷
- SUBMIT=1 이면 심사 제출까지 (인앱 상품 포함)
환경 변수: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH, (선택) REVIEW_FIRST/LAST/PHONE/EMAIL, SUBMIT"""
import os, sys, json, time, glob, hashlib, urllib.request, urllib.error
import jwt

API = 'https://api.appstoreconnect.apple.com'
BUNDLE = 'com.mrbyun.recipop'
PRIV = 'https://mrbyun-bot.github.io/recipop/privacy.html'
SUP = 'https://mrbyun-bot.github.io/recipop/support.html'
MKT = 'https://mrbyun-bot.github.io'
now = int(time.time())
TOK = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1150, 'aud': 'appstoreconnect-v1'},
                 open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})
FAIL = []
VERSION = os.environ.get('VERSION') or '1.0'   # 새 업데이트는 1.0.1 처럼 지정
UPDATE = VERSION != '1.0'
WHATS = {   # 업데이트 때만 쓰는 '이번 버전의 새로운 기능'
    'ko': '• 처음 시작하면 직접 눌러 보며 배우는 튜토리얼이 생겼어요 (레시피북 요리까지)\n• 하루 시작 전에 고르는 아이템 안내를 더 쉽게 바꿨어요\n• 게임 화면에서 적용 중인 아이템이 보여요\n• 실패하면 아이템을 쓰고 다시 도전하도록 안내해요\n• 앱이 열리지 않을 때 다시 시도할 수 있는 화면을 추가했어요\n• 게임센터 로그인 안정화',
    'en-US': '• A new hands-on tutorial teaches you the game step by step, including real cooking from the recipe book\n• Clearer item guide before each day\n• Active items are now shown on the game screen\n• After a failed day, you are guided to retry with items\n• New recovery screen if the app is slow to open\n• Game Center sign-in fix',
    'ja': '• 実際に操作して覚えられるチュートリアルを追加（レシピブックでの調理まで）\n• 一日の前に選べるアイテムの説明をわかりやすくしました\n• ゲーム画面で使用中のアイテムが見えるようになりました\n• 失敗したときにアイテムを使って再挑戦できるよう案内します\n• アプリがなかなか開かないときの復旧画面を追加\n• Game Centerのログインを安定化',
}


def call(method, path, body=None, ok_fail=False):
    url = path if path.startswith('http') else API + path
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            t = r.read(); return r.status, (json.loads(t) if t else {})
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try: js = json.loads(t)
        except Exception: js = {'raw': t}
        return e.code, js


def step(name, res):
    code, js = res
    if code >= 300:
        msg = json.dumps(js.get('errors', js), ensure_ascii=False)[:700]
        # 숨은 관련 오류(associatedErrors)의 코드와 설명을 모두 펼쳐서 보여 줌
        try:
            for e in js.get('errors', []):
                for k, lst in ((e.get('meta') or {}).get('associatedErrors') or {}).items():
                    for a in lst: print('      ↳', k.split('/')[-1][:8], a.get('code'), '-', a.get('detail'))
        except Exception: pass
        print(f'  ✗ {name} ({code}) {msg}'); FAIL.append(name)
    else:
        print(f'  ✓ {name}')
    return js


def get_all(path):
    out, nxt = [], path
    while nxt:
        code, js = call('GET', nxt)
        if code >= 300: print('  ✗ GET', path, code, str(js)[:300]); FAIL.append('GET ' + path); return out
        out += js.get('data', []); n = js.get('links', {}).get('next'); nxt = n
    return out


TXT = {
    'ko': dict(sub='재료 블록 퍼즐 요리', kw='블록퍼즐,퍼즐,요리,레시피,냉장고,블록,킬링타임,두뇌,캐주얼,집밥,요리게임,줄맞추기',
               promo='재료 블록으로 냉장고를 채우고 줄을 지우면 진짜 요리가 완성돼요. 만든 요리는 레시피북에 모여요!'),
    'en-US': dict(sub='Block Puzzle Kitchen', kw='block puzzle,puzzle,cooking,recipe,fridge,blocks,casual,brain,food,kitchen,line clear',
                  promo='Fill the fridge with ingredient blocks, clear lines and cook real dishes. Every dish lands in your recipe book!'),
    'ja': dict(sub='食材ブロックパズル料理', kw='ブロックパズル,パズル,料理,レシピ,冷蔵庫,ブロック,暇つぶし,脳トレ,カジュアル,家庭料理',
               promo='食材ブロックで冷蔵庫をつめて列を消すと、本物の料理が完成。作った料理はレシピ帳に集まります！'),
}
PLAYDIR = {'ko': 'ko-KR', 'en-US': 'en-US', 'ja': 'ja-JP'}

# 앱
app = get_all(f'/v1/apps?filter[bundleId]={BUNDLE}')[0]; APP = app['id']
print('앱', APP, app['attributes'].get('primaryLocale'))

# 콘텐츠 권한: 제3자 콘텐츠 사용 안 함 (사용자가 직접 확인해 답함)
step('콘텐츠 권한 선언(제3자 콘텐츠 사용 안 함)', call('PATCH', f'/v1/apps/{APP}', {'data': {'type': 'apps', 'id': APP, 'attributes': {'contentRightsDeclaration': 'DOES_NOT_USE_THIRD_PARTY_CONTENT'}}}))

# 앱 정보 (편집 가능한 것)
print('[앱 정보]')
infos = get_all(f'/v1/apps/{APP}/appInfos')
info = next((i for i in infos if i['attributes'].get('appStoreState') in ('PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'WAITING_FOR_REVIEW', None)
             or i['attributes'].get('state') in ('PREPARE_FOR_SUBMISSION',)), infos[0])
IID = info['id']
step('카테고리 게임>퍼즐·캐주얼', call('PATCH', f'/v1/appInfos/{IID}', {'data': {'type': 'appInfos', 'id': IID, 'relationships': {
    'primaryCategory': {'data': {'type': 'appCategories', 'id': 'GAMES'}},
    'primarySubcategoryOne': {'data': {'type': 'appCategories', 'id': 'GAMES_PUZZLE'}},
    'primarySubcategoryTwo': {'data': {'type': 'appCategories', 'id': 'GAMES_CASUAL'}}}}}))
have = {l['attributes']['locale']: l for l in get_all(f'/v1/appInfos/{IID}/appInfoLocalizations')}
print('  앱 정보 언어:', {k: v['attributes'].get('name') for k, v in have.items()})
for loc, t in TXT.items():
    attrs = {'subtitle': t['sub'], 'privacyPolicyUrl': PRIV}
    if loc in have:
        step(f'앱 정보 {loc}', call('PATCH', f"/v1/appInfoLocalizations/{have[loc]['id']}", {'data': {'type': 'appInfoLocalizations', 'id': have[loc]['id'], 'attributes': attrs}}))
    else:
        nm = {'ko': 'Recipop', 'en-US': 'Recipop: Block Puzzle Kitchen', 'ja': 'Recipop'}[loc]
        step(f'앱 정보 {loc} 추가', call('POST', '/v1/appInfoLocalizations', {'data': {'type': 'appInfoLocalizations', 'attributes': dict(attrs, locale=loc, name=nm),
            'relationships': {'appInfo': {'data': {'type': 'appInfos', 'id': IID}}}}}))

# 연령 등급
print('[연령 등급]')
code, js = call('GET', f'/v1/appInfos/{IID}/ageRatingDeclaration')
if code < 300 and js.get('data'):
    AR = js['data']['id']; cur = js['data']['attributes']
    SKIP = {'kidsAgeBand', 'ageRatingOverride', 'ageRatingOverrideV2', 'koreaAgeRatingOverride', 'gracRatingClassificationNumber', 'developerAgeRatingInfoUrl'}
    BOOL_TRUE = {'advertising'}   # 앱에 광고가 있음
    want = {k: (k in BOOL_TRUE) if isinstance(v, bool) else 'NONE' for k, v in cur.items() if k not in SKIP}
    for _ in range(4):
        c2, j2 = call('PATCH', f'/v1/ageRatingDeclarations/{AR}', {'data': {'type': 'ageRatingDeclarations', 'id': AR, 'attributes': want}})
        if c2 < 300: break
        changed = False
        for e in j2.get('errors', []):
            k = (e.get('source') or {}).get('pointer', '').split('/')[-1]; d = e.get('detail', '')
            if k in want and 'Expected a BOOLEAN' in d: want[k] = k in BOOL_TRUE; changed = True
            elif k in want and 'Expected a STRING' in d: want[k] = 'NONE'; changed = True
            elif k in want: want.pop(k); changed = True
        if not changed: break
    step('연령 등급 (광고 있음, 폭력·도박 등 없음)', (c2, j2))
else:
    print('  연령 등급 조회 실패', code, str(js)[:300]); FAIL.append('연령 등급')

# 가격: 무료
print('[가격·판매 국가]')
pts = get_all(f'/v1/apps/{APP}/appPricePoints?filter[territory]=USA&limit=200')
free = next((p for p in pts if float(p['attributes']['customerPrice']) == 0), None)
if free:
    step('가격 무료', call('POST', '/v1/appPriceSchedules', {'data': {'type': 'appPriceSchedules', 'relationships': {
        'app': {'data': {'type': 'apps', 'id': APP}}, 'baseTerritory': {'data': {'type': 'territories', 'id': 'USA'}},
        'manualPrices': {'data': [{'type': 'appPrices', 'id': '${p0}'}]}}},
        'included': [{'type': 'appPrices', 'id': '${p0}', 'attributes': {'startDate': None}, 'relationships': {'appPricePoint': {'data': {'type': 'appPricePoints', 'id': free['id']}}}}]}))
code, js = call('GET', f'/v2/appAvailabilities/{APP}')
if code >= 300:
    terrs = [t['id'] for t in get_all('/v1/territories?limit=200')]
    step('판매 국가 전체', call('POST', '/v2/appAvailabilities', {'data': {'type': 'appAvailabilities', 'attributes': {'availableInNewTerritories': True},
        'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}, 'territoryAvailabilities': {'data': [{'type': 'territoryAvailabilities', 'id': f'${{t{i}}}'} for i in range(len(terrs))]}}},
        'included': [{'type': 'territoryAvailabilities', 'id': f'${{t{i}}}', 'attributes': {'available': True}, 'relationships': {'territory': {'data': {'type': 'territories', 'id': t}}}} for i, t in enumerate(terrs)]}))
else:
    print('  판매 국가 이미 설정됨')

if UPDATE and FAIL:
    print('  (업데이트: 출시된 버전의 앱 정보·연령 등급은 수정할 수 없어 건너뜀)'); FAIL.clear()
# 버전
print('[버전]')
if os.environ.get('CANCEL_WAITING') == '1':   # 이미 심사 대기 중인 제출을 취소해 버전을 다시 편집 가능하게
    for sb in get_all(f'/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS&filter[state]=WAITING_FOR_REVIEW'):
        step('대기 중인 제출 취소', call('PATCH', f"/v1/reviewSubmissions/{sb['id']}", {'data': {'type': 'reviewSubmissions', 'id': sb['id'], 'attributes': {'canceled': True}}}))
    for _ in range(18):
        st = [v['attributes']['appStoreState'] for v in get_all(f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS')]
        print('  버전 상태', st)
        if any(x in ('PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED') for x in st): break
        time.sleep(10)
vers = get_all(f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS')
ver = next((v for v in vers if v['attributes']['appStoreState'] in ('PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED')), None)
if not ver:
    ver = step(f'버전 {VERSION} 만들기', call('POST', '/v1/appStoreVersions', {'data': {'type': 'appStoreVersions', 'attributes': {'platform': 'IOS', 'versionString': VERSION},
        'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}})).get('data')
VID = ver['id']; print('  버전', ver['attributes']['versionString'], ver['attributes']['appStoreState'])
step('저작권 표기', call('PATCH', f'/v1/appStoreVersions/{VID}', {'data': {'type': 'appStoreVersions', 'id': VID, 'attributes': {'copyright': '2026 HUI BYUN', 'releaseType': 'AFTER_APPROVAL'}}}))

vl = {l['attributes']['locale']: l for l in get_all(f'/v1/appStoreVersions/{VID}/appStoreVersionLocalizations')}
for loc, t in TXT.items():
    full = open(f"store/play/{PLAYDIR[loc]}/full.txt", encoding='utf-8').read().strip()
    attrs = {'description': full, 'keywords': t['kw'], 'supportUrl': SUP, 'marketingUrl': MKT, 'promotionalText': t['promo']}
    if UPDATE: attrs['whatsNew'] = WHATS[loc]
    if loc in vl:
        LID = vl[loc]['id']
        step(f'설명 {loc}', call('PATCH', f'/v1/appStoreVersionLocalizations/{LID}', {'data': {'type': 'appStoreVersionLocalizations', 'id': LID, 'attributes': attrs}}))
    else:
        js = step(f'설명 {loc} 추가', call('POST', '/v1/appStoreVersionLocalizations', {'data': {'type': 'appStoreVersionLocalizations', 'attributes': dict(attrs, locale=loc),
            'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VID}}}}}))
        if js.get('data'): vl[loc] = js['data']
        else: continue
    # 스크린샷 (6.7형)
    LID = vl[loc]['id']
    sets = get_all(f'/v1/appStoreVersionLocalizations/{LID}/appScreenshotSets')
    s67 = next((s for s in sets if s['attributes']['screenshotDisplayType'] == 'APP_IPHONE_67'), None)
    if not s67:
        s67 = step(f'스크린샷 묶음 {loc}', call('POST', '/v1/appScreenshotSets', {'data': {'type': 'appScreenshotSets', 'attributes': {'screenshotDisplayType': 'APP_IPHONE_67'},
            'relationships': {'appStoreVersionLocalization': {'data': {'type': 'appStoreVersionLocalizations', 'id': LID}}}}})).get('data')
    if not s67: continue
    for old in get_all(f"/v1/appScreenshotSets/{s67['id']}/appScreenshots"):
        call('DELETE', f"/v1/appScreenshots/{old['id']}")
    n = 0
    for f in sorted(glob.glob(f'store/ios/{loc}/[0-9].png')):
        data = open(f, 'rb').read()
        c, js = call('POST', '/v1/appScreenshots', {'data': {'type': 'appScreenshots', 'attributes': {'fileName': os.path.basename(f), 'fileSize': len(data)},
            'relationships': {'appScreenshotSet': {'data': {'type': 'appScreenshotSets', 'id': s67['id']}}}}})
        if c >= 300: step(f'스크린샷 {loc} {f}', (c, js)); continue
        sid = js['data']['id']
        for op in js['data']['attributes']['uploadOperations']:
            chunk = data[op['offset']:op['offset'] + op['length']]
            r = urllib.request.Request(op['url'], method=op['method'], data=chunk, headers={h['name']: h['value'] for h in op['requestHeaders']})
            urllib.request.urlopen(r, timeout=120).read()
        c, js = call('PATCH', f'/v1/appScreenshots/{sid}', {'data': {'type': 'appScreenshots', 'id': sid, 'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(data).hexdigest()}}})
        if c < 300: n += 1
        else: step(f'스크린샷 확정 {loc}', (c, js))
    print(f'  ✓ 스크린샷 {loc} {n}장')

# 심사 정보
print('[심사 정보]')
rd = {'demoAccountRequired': False, 'notes': 'No login needed. Tap the orange button on the home screen to start a day. In-app purchases are in the shop (coin "+" button at top). Ads are shown by Google AdMob.'}
if UPDATE and os.path.exists('tools/review_notes_update.txt'): rd['notes'] = open('tools/review_notes_update.txt', encoding='utf-8').read().strip()
for k, e in (('contactFirstName', 'REVIEW_FIRST'), ('contactLastName', 'REVIEW_LAST'), ('contactPhone', 'REVIEW_PHONE'), ('contactEmail', 'REVIEW_EMAIL')):
    if os.environ.get(e): rd[k] = os.environ[e]
code, js = call('GET', f'/v1/appStoreVersions/{VID}/appStoreReviewDetail')
if code < 300 and js.get('data'):
    step('심사 메모', call('PATCH', f"/v1/appStoreReviewDetails/{js['data']['id']}", {'data': {'type': 'appStoreReviewDetails', 'id': js['data']['id'], 'attributes': rd}}))
else:
    step('심사 메모', call('POST', '/v1/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': rd, 'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VID}}}}}))
if not os.environ.get('REVIEW_PHONE'):
    print('  ! 심사 연락처(이름·전화·이메일)는 Secrets REVIEW_FIRST/REVIEW_LAST/REVIEW_PHONE/REVIEW_EMAIL 이 없어 비워 둠')

# 빌드 연결
print('[빌드]')
builds = get_all(f'/v1/builds?filter[app]={APP}&filter[processingState]=VALID&sort=-uploadedDate&limit=5')
if builds:
    b = builds[0]; print('  최신 빌드', b['attributes']['version'], b['attributes']['uploadedDate'])
    step('빌드 연결', call('PATCH', f'/v1/appStoreVersions/{VID}/relationships/build', {'data': {'type': 'builds', 'id': b['id']}}))
    if b['attributes'].get('usesNonExemptEncryption') is None:
        step('암호화 신고(해당 없음)', call('PATCH', f"/v1/builds/{b['id']}", {'data': {'type': 'builds', 'id': b['id'], 'attributes': {'usesNonExemptEncryption': False}}}))
else:
    print('  ✗ 처리 끝난 빌드가 없음'); FAIL.append('빌드')

# 인앱 상품 심사용 스크린샷
print('[인앱 상품]')
shot = open('store/ios/ko/shop.png', 'rb').read()
iaps = get_all(f'/v1/apps/{APP}/inAppPurchasesV2?limit=50')
for p in iaps:
    pid = p['id']; nm = p['attributes']['productId']; st = p['attributes'].get('state')
    c, js = call('GET', f'/v2/inAppPurchases/{pid}/appStoreReviewScreenshot')
    if c < 300 and js.get('data'):
        print(f'  {nm}: 스크린샷 있음, 상태 {st}'); continue
    c, js = call('POST', '/v1/inAppPurchaseAppStoreReviewScreenshots', {'data': {'type': 'inAppPurchaseAppStoreReviewScreenshots', 'attributes': {'fileName': 'shop.png', 'fileSize': len(shot)},
        'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': pid}}}}})
    if c >= 300: step(f'{nm} 스크린샷', (c, js)); continue
    sid = js['data']['id']
    for op in js['data']['attributes']['uploadOperations']:
        r = urllib.request.Request(op['url'], method=op['method'], data=shot[op['offset']:op['offset'] + op['length']], headers={h['name']: h['value'] for h in op['requestHeaders']})
        urllib.request.urlopen(r, timeout=120).read()
    step(f'{nm} 심사 스크린샷', call('PATCH', f'/v1/inAppPurchaseAppStoreReviewScreenshots/{sid}', {'data': {'type': 'inAppPurchaseAppStoreReviewScreenshots', 'id': sid,
        'attributes': {'uploaded': True, 'sourceFileChecksum': hashlib.md5(shot).hexdigest()}}}))

# 제출 (순서: 이미 들어간 제출이 있으면 취소 → 새 묶음에 버전 먼저 → 인앱 상품 → 제출)
if os.environ.get('SUBMIT') == '1':
    print('[심사 제출]')
    subs = get_all(f'/v1/reviewSubmissions?filter[app]={APP}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW')
    sub = subs[0] if subs else step('심사 제출 묶음', call('POST', '/v1/reviewSubmissions', {'data': {'type': 'reviewSubmissions', 'attributes': {'platform': 'IOS'},
        'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}})).get('data')
    if sub:
        items = get_all(f"/v1/reviewSubmissions/{sub['id']}/items")
        if not items:
            step('버전 넣기', call('POST', '/v1/reviewSubmissionItems', {'data': {'type': 'reviewSubmissionItems', 'relationships': {
                'reviewSubmission': {'data': {'type': 'reviewSubmissions', 'id': sub['id']}}, 'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VID}}}}}))
        for p in get_all(f'/v1/apps/{APP}/inAppPurchasesV2?limit=50'):
            if p['attributes'].get('state') in ('READY_TO_SUBMIT',):
                step(f"인앱 {p['attributes']['productId']} 함께 제출", call('POST', '/v1/inAppPurchaseSubmissions', {'data': {'type': 'inAppPurchaseSubmissions',
                    'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': p['id']}}}}}))
            else:
                print(f"  ! 인앱 {p['attributes']['productId']} 상태 {p['attributes'].get('state')}")
        if FAIL:
            print('  ⚠ 실패한 항목이 있어 제출은 하지 않고 멈춥니다(묶음은 그대로 둠).')
        else:
            step('심사 제출', call('PATCH', f"/v1/reviewSubmissions/{sub['id']}", {'data': {'type': 'reviewSubmissions', 'id': sub['id'], 'attributes': {'submitted': True}}}))

print('끝. 실패:', FAIL if FAIL else '없음')
