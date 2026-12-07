#!/usr/bin/env python3
"""store/play/ 의 글과 그림을 Google Play 스토어 등록 정보에 올린다.
환경 변수: TOKEN (androidpublisher 범위 액세스 토큰), PKG"""
import os, sys, json, glob, urllib.request, urllib.error

PKG = os.environ.get('PKG', 'com.mrbyun.recipop')
TOK = os.environ['TOKEN']
API = f'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{PKG}'
UP = f'https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/{PKG}'


def call(method, url, body=None, data=None, ctype='application/json'):
    if body is not None:
        data = json.dumps(body).encode()
    req = urllib.request.Request(url, method=method, data=data, headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': ctype})
    try:
        with urllib.request.urlopen(req) as r:
            t = r.read()
            return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        print(f'::error::{method} {url.split(PKG)[-1]} -> {e.code} {e.read().decode()[:600]}')
        sys.exit(1)


edit = call('POST', API + '/edits', {})['id']
E = f'{API}/edits/{edit}'
U = f'{UP}/edits/{edit}'
print('edit', edit)

for d in sorted(glob.glob('store/play/*-*')):
    loc = os.path.basename(d)
    rd = lambda n: open(f'{d}/{n}.txt', encoding='utf-8').read().strip()
    call('PUT', f'{E}/listings/{loc}', {'language': loc, 'title': rd('title'), 'shortDescription': rd('short'), 'fullDescription': rd('full')})
    print(loc, '글 올림')
    call('DELETE', f'{E}/listings/{loc}/phoneScreenshots')
    for f in sorted(glob.glob(f'{d}/phone/*.png')):
        call('POST', f'{U}/listings/{loc}/phoneScreenshots?uploadType=media', data=open(f, 'rb').read(), ctype='image/png')
    print(loc, '휴대전화 스크린샷', len(glob.glob(f'{d}/phone/*.png')))
    call('DELETE', f'{E}/listings/{loc}/featureGraphic')
    call('POST', f'{U}/listings/{loc}/featureGraphic?uploadType=media', data=open(f'{d}/feature.png', 'rb').read(), ctype='image/png')
    call('DELETE', f'{E}/listings/{loc}/icon')
    call('POST', f'{U}/listings/{loc}/icon?uploadType=media', data=open('store/play/icon.png', 'rb').read(), ctype='image/png')
    print(loc, '그래픽 이미지·아이콘 올림')

req = urllib.request.Request(f'{E}:commit', method='POST', data=b'', headers={'Authorization': 'Bearer ' + TOK})
try:
    with urllib.request.urlopen(req) as r:
        print('commit ok')
except urllib.error.HTTPError as e:
    print(f'::error::commit -> {e.code} {e.read().decode()[:600]}'); sys.exit(1)
