#!/usr/bin/env python3
"""One-off: copy Rasd's Firestore data and rules from the shared project to Rasd's own.
Run in Google Cloud Shell as the owner of both projects. The old project is only read.
Prints counts only, never document contents."""
import json, os, subprocess, sys, urllib.parse, urllib.request, urllib.error

OLD, NEW = 'daftari-515600', 'rasd-deab9'
RAW = 'https://raw.githubusercontent.com/mahmoudbassiuoni/rasd/new-firebase/firebase/rasd.rules'
TOKEN = subprocess.check_output(['gcloud', 'auth', 'print-access-token']).decode().strip()


def call(method, url, project, body=None, ok404=False):
    req = urllib.request.Request(url, method=method,
                                 data=None if body is None else json.dumps(body).encode(),
                                 headers={'Authorization': 'Bearer ' + TOKEN, 'x-goog-user-project': project,
                                          'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if ok404 and e.code == 404:
            return None
        sys.exit('STOP: %s %s -> %s %s' % (method, project, e.code, e.read().decode()[:300]))


def base(p):
    return 'https://firestore.googleapis.com/v1/projects/%s/databases/(default)/documents' % p


def enc(path):
    return urllib.parse.quote(path, safe='/')


def pages(method, url, project, key, body=None):
    token = None
    while True:
        if method == 'GET':
            u = url + ('&pageToken=' + urllib.parse.quote(token) if token else '')
            r = call('GET', u, project)
        else:
            r = call('POST', url, project, dict(body or {}, **({'pageToken': token} if token else {})))
        yield from r.get(key, [])
        token = r.get('nextPageToken')
        if not token:
            return


def collections(p, doc=''):
    url = base(p) + ('/' + enc(doc) if doc else '') + ':listCollectionIds'
    return list(pages('POST', url, p, 'collectionIds'))


def walk(p, col, out):
    """out[path] = fields (None for a missing parent that only has sub-collections)."""
    for d in pages('GET', base(p) + '/' + enc(col) + '?pageSize=300&showMissing=true', p, 'documents'):
        rel = d['name'].split('/documents/', 1)[1]
        out[rel] = d.get('fields', {}) if 'createTime' in d else None
        for sub in collections(p, rel):
            walk(p, rel + '/' + sub, out)


def read_all(p):
    out = {}
    for col in collections(p):
        if col.startswith('rasd_'):
            walk(p, col, out)
    return {k: v for k, v in out.items() if v is not None}


def summary(docs):
    c = {}
    for k in docs:
        parts = k.split('/')
        name = '/'.join(parts[0:-1:2])
        c[name] = c.get(name, 0) + 1
    return c


print('1/3 reading Rasd data from', OLD)
src = read_all(OLD)
for rel, fields in src.items():
    call('PATCH', base(NEW) + '/' + enc(rel), NEW, {'fields': fields})
dst = read_all(NEW)
bad = [k for k, v in src.items() if dst.get(k) != v]
for name, n in sorted(summary(src).items()):
    print('   %-20s %d' % (name, n))
print('   copied %d documents, mismatches: %d' % (len(src), len(bad)))
if bad:
    sys.exit('STOP: copy is not identical')

print('2/3 publishing Rasd security rules to', NEW)
with urllib.request.urlopen(RAW, timeout=60) as r:
    rasd = r.read().decode()
rules = ("rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n"
         + rasd + "\n    match /{document=**} { allow read, write: if false; }\n  }\n}\n")
api = 'https://firebaserules.googleapis.com/v1/projects/' + NEW
rs = call('POST', api + '/rulesets', NEW, {'source': {'files': [{'name': 'firestore.rules', 'content': rules}]}})
rel = 'projects/%s/releases/cloud.firestore' % NEW
done = call('PATCH', 'https://firebaserules.googleapis.com/v1/' + rel, NEW,
            {'release': {'name': rel, 'rulesetName': rs['name']}}, ok404=True)
if done is None:
    call('POST', api + '/releases', NEW, {'name': rel, 'rulesetName': rs['name']})
print('   rules published')

print('3/3 turning on the Drive API in', NEW)
subprocess.check_call(['gcloud', 'services', 'enable', 'drive.googleapis.com', '--project', NEW])
print('DONE')
