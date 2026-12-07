#!/usr/bin/env python3
"""앱 판매 지역에서 중국 본토(CHN)만 제외 (여러 번 실행해도 안전).
환경 변수: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH"""
import os, json, time, urllib.request, urllib.error
import jwt

API = 'https://api.appstoreconnect.apple.com'; BUNDLE = 'com.mrbyun.recipop'
now = int(time.time())
TOK = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1150, 'aud': 'appstoreconnect-v1'},
                 open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


def call(method, path, body=None):
    url = path if path.startswith('http') else API + path
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            t = r.read(); return r.status, (json.loads(t) if t else {})
    except urllib.error.HTTPError as e:
        t = e.read().decode()
        try: return e.code, json.loads(t)
        except Exception: return e.code, {'raw': t}


def get_all(path):
    out, nxt = [], path
    while nxt:
        c, js = call('GET', nxt)
        if c >= 300: print('GET 실패', c, str(js)[:400]); return out
        out += js.get('data', []); nxt = js.get('links', {}).get('next')
    return out


code, js = call('GET', f'/v1/apps?filter[bundleId]={BUNDLE}'); APP = js['data'][0]['id']
c, av = call('GET', f'/v1/apps/{APP}/appAvailabilityV2')
if c >= 300: raise SystemExit(f'판매 지역 정보를 못 읽음 {c} {str(av)[:400]}')
AV = av['data']['id']
tas = get_all(f'/v2/appAvailabilities/{AV}/territoryAvailabilities?include=territory&limit=200')
print('지역 수', len(tas))
chn = None
for t in tas:
    tid = (t.get('relationships', {}).get('territory', {}).get('data') or {}).get('id')
    if tid == 'CHN': chn = t
if not chn: raise SystemExit('중국 본토 항목을 찾지 못함')
print('중국 본토 현재 판매 여부:', chn['attributes'].get('available'))
if chn['attributes'].get('available'):
    c, r = call('PATCH', f'/v1/territoryAvailabilities/{chn["id"]}', {'data': {'type': 'territoryAvailabilities', 'id': chn['id'], 'attributes': {'available': False}}})
    print('중국 본토 제외:', '성공' if c < 300 else f'실패 {c} {str(r)[:500]}')
tas = get_all(f'/v2/appAvailabilities/{AV}/territoryAvailabilities?include=territory&limit=200')
print('확인:', [(t['attributes'].get('available')) for t in tas if (t.get('relationships', {}).get('territory', {}).get('data') or {}).get('id') == 'CHN'])
