#!/usr/bin/env python3
"""읽기 전용: 앱스토어에 올라간 언어별 현지화(이름·부제·설명 길이·스크린샷 수)를 출력한다. 아무것도 바꾸지 않는다.
환경 변수: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH"""
import os, json, time, urllib.request, urllib.error
import jwt

API = 'https://api.appstoreconnect.apple.com'; BUNDLE = 'com.mrbyun.recipop'
now = int(time.time())
TOK = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 1150, 'aud': 'appstoreconnect-v1'},
                 open(os.environ['ASC_KEY_PATH']).read(), algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


def get(path):
    req = urllib.request.Request(path if path.startswith('http') else API + path, headers={'Authorization': 'Bearer ' + TOK})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        print('GET 실패', e.code, e.read().decode()[:300]); return {}


def all_(path):
    out, nxt = [], path
    while nxt:
        js = get(nxt); out += js.get('data', []); nxt = js.get('links', {}).get('next')
    return out


app = all_(f'/v1/apps?filter[bundleId]={BUNDLE}')[0]; APP = app['id']
print('기본 언어(primaryLocale):', app['attributes'].get('primaryLocale'))
for ai in all_(f'/v1/apps/{APP}/appInfos'):
    print('[앱 정보]', ai['attributes'].get('appStoreState') or ai['attributes'].get('state'))
    for l in all_(f"/v1/appInfos/{ai['id']}/appInfoLocalizations"):
        a = l['attributes']; print('  ', a['locale'], '| 이름:', a.get('name'), '| 부제:', a.get('subtitle'))
for v in all_(f'/v1/apps/{APP}/appStoreVersions?limit=10'):
    print('[버전]', v['attributes'].get('versionString'), v['attributes'].get('appStoreState'))
    for l in all_(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations"):
        a = l['attributes']; n = {}
        for s in all_(f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets"):
            c = get(f"/v1/appScreenshotSets/{s['id']}/appScreenshots?limit=50")
            n[s['attributes']['screenshotDisplayType']] = len(c.get('data', []))
        print('  ', a['locale'], '| 설명 글자수:', len(a.get('description') or ''), '| 스크린샷:', n)
