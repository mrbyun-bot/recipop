#!/usr/bin/env python3
"""심사 정보의 메모(notes)만 바꿉니다. 내용은 tools/review_notes.txt.
환경 변수: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH"""
import os, json, time, urllib.request, urllib.error
import jwt

API = 'https://api.appstoreconnect.apple.com'
BUNDLE = 'com.mrbyun.recipop'
now = int(time.time())
TOK = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1150, 'aud': 'appstoreconnect-v1'},
                 open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


def call(method, path, body=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            t = r.read(); return r.status, (json.loads(t) if t else {})
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try: return e.code, json.loads(t)
        except Exception: return e.code, {'raw': t}


notes = open(os.path.join(os.path.dirname(__file__), 'review_notes.txt')).read().strip()
c, js = call('GET', f'/v1/apps?filter[bundleId]={BUNDLE}'); APP = js['data'][0]['id']
c, js = call('GET', f'/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=10')
vers = js.get('data', [])
for v in vers: print('버전', v['attributes']['versionString'], v['attributes']['appStoreState'])
v = vers[0]; VID = v['id']
c, js = call('GET', f'/v1/appStoreVersions/{VID}/appStoreReviewDetail')
if c < 300 and js.get('data'):
    rid = js['data']['id']
    c, js = call('PATCH', f'/v1/appStoreReviewDetails/{rid}', {'data': {'type': 'appStoreReviewDetails', 'id': rid, 'attributes': {'notes': notes}}})
else:
    c, js = call('POST', '/v1/appStoreReviewDetails', {'data': {'type': 'appStoreReviewDetails', 'attributes': {'demoAccountRequired': False, 'notes': notes},
                 'relationships': {'appStoreVersion': {'data': {'type': 'appStoreVersions', 'id': VID}}}}})
print('✓ 심사 메모 저장' if c < 300 else f'✗ 심사 메모 실패 ({c}) {json.dumps(js.get("errors", js), ensure_ascii=False)[:600]}')
if c < 300:
    print('저장된 길이', len(js['data']['attributes'].get('notes') or ''))
raise SystemExit(0 if c < 300 else 1)
