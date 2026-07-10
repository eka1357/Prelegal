import urllib.request
import urllib.error
import json

req = urllib.request.Request(
    'http://localhost:8000/api/chat',
    method='POST',
    headers={'Content-Type': 'application/json'},
    data=json.dumps({'messages': [{'role': 'user', 'content': 'I want an NDA'}], 'document_name': None}).encode()
)

try:
    res = urllib.request.urlopen(req)
    print(res.read().decode())
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print(e.read().decode())
