#!/usr/bin/env python3
"""App Store Connect 에 Recipop 인앱 상품 8개를 만든다 (이미 있으면 건너뜀).
환경 변수: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH (p8 파일 경로), BUNDLE_ID
가격은 한국(KOR) 기준으로 정하고 나머지 나라는 애플 자동 환산을 따른다."""
import os, time, json, sys, urllib.request, urllib.error
import jwt  # pyjwt

API = 'https://api.appstoreconnect.apple.com'
BUNDLE = os.environ.get('BUNDLE_ID', 'com.mrbyun.recipop')

# productId, 종류, 원화 가격, 리뷰 메모, {언어: (이름 30자, 설명 45자)}
PRODUCTS = [
    ('recipop_starter', 'NON_CONSUMABLE', 1200, 'One-time starter pack: coins and items.',
     {'ko': ('첫 구매 스타터팩', '코인 1,000과 아이템 묶음, 한 번만 구매 가능'),
      'en-US': ('Starter Pack', '1,000 coins plus items. One time only.'),
      'ja': ('スターターパック', 'コイン1,000とアイテムのセット。1回のみ')}),
    ('recipop_remove_ads', 'NON_CONSUMABLE', 3300, 'Removes banner and interstitial ads permanently.',
     {'ko': ('광고 제거', '배너와 전면 광고가 영구히 사라져요'),
      'en-US': ('Remove Ads', 'Banner and interstitial ads gone for good.'),
      'ja': ('広告を消す', 'バナーと全画面広告がずっと消えます')}),
    ('recipop_chef_pack', 'NON_CONSUMABLE', 9900, 'No ads, coins, all recipes unlocked, items.',
     {'ko': ('셰프 패키지', '광고 제거, 코인 3,000, 전체 레시피, 아이템'),
      'en-US': ('Chef Pack', 'No ads, 3,000 coins, every recipe and items.'),
      'ja': ('シェフパック', '広告なし・コイン3,000・全レシピ・アイテム')}),
    ('recipop_coin_pass_30', 'CONSUMABLE', 5500, '1,000 coins now and 200 coins daily for 30 days. Buying again extends 30 days.',
     {'ko': ('30일 코인 패스', '바로 코인 1,000, 30일 동안 매일 코인 200'),
      'en-US': ('30-Day Coin Pass', '1,000 coins now, 200 coins daily for 30 days.'),
      'ja': ('30日コインパス', 'すぐにコイン1,000、30日間毎日コイン200')}),
    ('recipop_coins_1200', 'CONSUMABLE', 2500, 'Adds 1,200 in-game coins.',
     {'ko': ('코인 1,200', '게임 코인 1,200개'),
      'en-US': ('1,200 Coins', '1,200 in-game coins.'),
      'ja': ('コイン 1,200', 'ゲーム内コイン1,200枚')}),
    ('recipop_coins_3000', 'CONSUMABLE', 5900, 'Adds 3,000 in-game coins.',
     {'ko': ('코인 3,000', '게임 코인 3,000개 (보너스 포함)'),
      'en-US': ('3,000 Coins', '3,000 in-game coins, bonus included.'),
      'ja': ('コイン 3,000', 'ゲーム内コイン3,000枚（ボーナス込み）')}),
    ('recipop_coins_7000', 'CONSUMABLE', 12000, 'Adds 7,000 in-game coins.',
     {'ko': ('코인 7,000', '게임 코인 7,000개 (보너스 포함)'),
      'en-US': ('7,000 Coins', '7,000 in-game coins, bonus included.'),
      'ja': ('コイン 7,000', 'ゲーム内コイン7,000枚（ボーナス込み）')}),
    ('recipop_coins_22000', 'CONSUMABLE', 33000, 'Adds 22,000 in-game coins.',
     {'ko': ('코인 22,000', '게임 코인 22,000개 (보너스 포함)'),
      'en-US': ('22,000 Coins', '22,000 in-game coins, bonus included.'),
      'ja': ('コイン 22,000', 'ゲーム内コイン22,000枚（ボーナス込み）')}),
]


def token():
    key = open(os.environ['ASC_KEY_PATH']).read()
    now = int(time.time())
    return jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1100, 'aud': 'appstoreconnect-v1'},
                      key, algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


TOK = token()


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read()
            return r.status, (json.loads(t) if t else {})
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try:
            return e.code, json.loads(t)
        except Exception:
            return e.code, {'raw': t}


def must(res, what):
    code, js = res
    if code >= 300:
        print(f'::error::{what} 실패 ({code}): ' + json.dumps(js.get('errors', js), ensure_ascii=False)[:800])
        sys.exit(1)
    return js


app = must(call('GET', f'/v1/apps?filter[bundleId]={BUNDLE}'), '앱 찾기')['data']
if not app:
    print(f'::error::App Store Connect 에 {BUNDLE} 앱이 없습니다'); sys.exit(1)
APP = app[0]['id']
print('앱 ID', APP)

existing = {}
nxt = f'/v1/apps/{APP}/inAppPurchasesV2?limit=200'
while nxt:
    js = must(call('GET', nxt), '기존 상품 목록')
    for d in js['data']:
        existing[d['attributes']['productId']] = d['id']
    n = js.get('links', {}).get('next')
    nxt = n.replace(API, '') if n else None
print('이미 있는 상품', sorted(existing))

fails = 0
for pid, kind, krw, note, locs in PRODUCTS:
    print(f'--- {pid}')
    if pid in existing:
        iid = existing[pid]; print('  이미 있음', iid)
    else:
        js = must(call('POST', '/v2/inAppPurchases', {'data': {'type': 'inAppPurchases', 'attributes': {
            'name': locs['en-US'][0], 'productId': pid, 'inAppPurchaseType': kind, 'reviewNote': note, 'familySharable': False},
            'relationships': {'app': {'data': {'type': 'apps', 'id': APP}}}}}), pid + ' 만들기')
        iid = js['data']['id']; print('  만듦', iid)

    # 언어별 이름·설명
    have = {d['attributes']['locale']: d['id'] for d in must(call('GET', f'/v2/inAppPurchases/{iid}/inAppPurchaseLocalizations'), '언어 목록')['data']}
    for loc, (nm, ds) in locs.items():
        if loc in have:
            code, js = call('PATCH', f'/v1/inAppPurchaseLocalizations/{have[loc]}', {'data': {'type': 'inAppPurchaseLocalizations', 'id': have[loc], 'attributes': {'name': nm, 'description': ds}}})
        else:
            code, js = call('POST', '/v1/inAppPurchaseLocalizations', {'data': {'type': 'inAppPurchaseLocalizations', 'attributes': {'locale': loc, 'name': nm, 'description': ds},
                'relationships': {'inAppPurchaseV2': {'data': {'type': 'inAppPurchases', 'id': iid}}}}})
        print(f'  {loc}:', 'ok' if code < 300 else f'실패 {code} ' + json.dumps(js.get("errors", js), ensure_ascii=False)[:300])
        fails += code >= 300

    # 가격: 한국 원화에서 가장 가까운 가격대
    pts, nxt = [], f'/v2/inAppPurchases/{iid}/pricePoints?filter[territory]=KOR&limit=200'
    while nxt:
        js = must(call('GET', nxt), '가격대 목록')
        pts += js['data']
        n = js.get('links', {}).get('next'); nxt = n.replace(API, '') if n else None
    best = min(pts, key=lambda p: abs(float(p['attributes']['customerPrice']) - krw))
    print('  가격', best['attributes']['customerPrice'], 'KRW')
    code, js = call('POST', '/v1/inAppPurchasePriceSchedules', {
        'data': {'type': 'inAppPurchasePriceSchedules', 'relationships': {
            'inAppPurchase': {'data': {'type': 'inAppPurchases', 'id': iid}},
            'baseTerritory': {'data': {'type': 'territories', 'id': 'KOR'}},
            'manualPrices': {'data': [{'type': 'inAppPurchasePrices', 'id': '${p0}'}]}}},
        'included': [{'type': 'inAppPurchasePrices', 'id': '${p0}', 'attributes': {'startDate': None},
                      'relationships': {'inAppPurchasePricePoint': {'data': {'type': 'inAppPurchasePricePoints', 'id': best['id']}}}}]})
    print('  가격 설정:', 'ok' if code < 300 else f'실패 {code} ' + json.dumps(js.get("errors", js), ensure_ascii=False)[:300])
    fails += code >= 300

    # 판매 국가: 모든 국가 + 새 국가 자동
    terrs, nxt = [], '/v1/territories?limit=200'
    while nxt:
        js = must(call('GET', nxt), '국가 목록'); terrs += [t['id'] for t in js['data']]
        n = js.get('links', {}).get('next'); nxt = n.replace(API, '') if n else None
    code, js = call('POST', '/v1/inAppPurchaseAvailabilities', {'data': {'type': 'inAppPurchaseAvailabilities', 'attributes': {'availableInNewTerritories': True},
        'relationships': {'inAppPurchase': {'data': {'type': 'inAppPurchases', 'id': iid}},
                          'availableTerritories': {'data': [{'type': 'territories', 'id': t} for t in terrs]}}}})
    print('  판매 국가:', 'ok' if code < 300 else f'실패 {code} ' + json.dumps(js.get("errors", js), ensure_ascii=False)[:300])
    fails += code >= 300

print('끝. 실패한 단계 수:', fails)
sys.exit(1 if fails else 0)
