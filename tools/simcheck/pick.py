import json, re, subprocess, sys
d = json.loads(subprocess.check_output(['xcrun', 'simctl', 'list', 'devices', 'available', '-j']))['devices']
c = []
for k, v in d.items():
    m = re.search(r'iOS-(\d+)-(\d+)', k)
    if m:
        c += [((int(m[1]), int(m[2])), bool(re.search(r'Pro$', x['name'])), x['name'], x['udid'], k) for x in v if x['name'].startswith('iPhone')]
for x in sorted(c): print(x[2], x[4], file=sys.stderr)
duo = len(sys.argv) > 1
b = max(x for x in c if (x[2] == 'iPhone Duo') == duo); print('고름:', b[2], b[4], file=sys.stderr); print(b[3])
