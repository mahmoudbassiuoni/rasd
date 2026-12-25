#!/usr/bin/env python3
"""One-off: delete Rasd's old Firestore data (rasd_* collections) from the shared project
daftari-515600, after the move to rasd-deab9. Run in Google Cloud Shell as the owner.
Saves a backup file in the home folder first. Prints counts only, never document contents."""
import json, os, subprocess, sys, urllib.parse, urllib.request, urllib.error

OLD, NEW = 'daftari-515600', 'rasd-deab9'
TOKEN = subprocess.check_output(['gcloud', 'auth', 'print-access-token']).decode().strip()


def call(method, url, project, body=None):
    req = urllib.request.Request(url, method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={'Authorization': 'Bearer ' + TOKEN, 'x-goog-user-project': project,
                                          'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit('STOP: %s %s -> %s %s' % (method, project, e.code, e.read().decode()[:300]))


def base(p):
    return 'https://firestore.googleapis.com/v1/projects/%s/databases/(default)/documents' % p


def enc(path):
    return '/'.join(urllib.parse.quote(x, safe='') for x in path.split('/'))


def pages(method, url, project, key):
    token = None
    while True:
        if method == 'GET':
            r = call('GET', url + ('&pageToken=' + urllib.parse.quote(token) if token else ''), project)
        else:
            r = call('POST', url, project, {'pageToken': token} if token else {})
        yield from r.get(key, [])
        token = r.get('nextPageToken')
        if not token:
            return


def collections(p, doc=''):
    url = base(p) + ('/' + enc(doc) if doc else '') + ':listCollectionIds'
    return list(pages('POST', url, p, 'collectionIds'))


def walk(p, col, out):
    for d in pages('GET', base(p) + '/' + enc(col) + '?pageSize=300&showMissing=true', p, 'documents'):
        rel = d['name'].split('/documents/', 1)[1]
        if 'createTime' in d:
            out[rel] = d.get('fields', {})
        for sub in collections(p, rel):
            walk(p, rel + '/' + sub, out)


def read_rasd(p):
    out = {}
    for col in collections(p):
        if col.startswith('rasd_'):
            walk(p, col, out)
    return out


if not any(k.startswith('rasd_users/') for k in read_rasd(NEW)):
    sys.exit('STOP: the new project has no access list; nothing deleted')
old = read_rasd(OLD)
backup = os.path.expanduser('~/rasd-old-backup.json')
with open(backup, 'w', encoding='utf-8') as f:
    json.dump(old, f, ensure_ascii=False)
print('backup of %d documents saved to %s' % (len(old), backup))
for rel in sorted(old, key=lambda k: -k.count('/')):
    if not rel.startswith('rasd_'):
        sys.exit('STOP: unexpected path')
    call('DELETE', base(OLD) + '/' + enc(rel), OLD)
left = read_rasd(OLD)
print('deleted %d documents from %s; left: %d' % (len(old), OLD, len(left)))
print('DONE' if not left else 'STOP: some documents are left')
