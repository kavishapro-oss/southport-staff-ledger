"""Copy seed.json into Firestore under parties/<code>/ using the public REST API.
Usage: python3 -I seed.py <projectId> <apiKey> <passcode> <seed.json>
Creates the party document parties/<code> first if it is missing."""
import json,sys,urllib.request,urllib.parse,urllib.error
pid,key,code,path=sys.argv[1:5]
def val(v):
    if v is None:return {'nullValue':None}
    if isinstance(v,bool):return {'booleanValue':v}
    if isinstance(v,int):return {'integerValue':str(v)}
    if isinstance(v,float):return {'doubleValue':v}
    if isinstance(v,str):return {'stringValue':v}
    if isinstance(v,list):return {'arrayValue':{'values':[val(x) for x in v]}}
    return {'mapValue':{'fields':{k:val(x) for k,x in v.items()}}}
seed=json.load(open(path))
base=f'https://firestore.googleapis.com/v1/projects/{pid}/databases/(default)/documents/parties/{urllib.parse.quote(code)}'
n=0
import time
try:
    urllib.request.urlopen(urllib.request.Request(f'{base}?key={key}&currentDocument.exists=false',method='PATCH',
        data=json.dumps({'fields':{'created':val(int(time.time()))}}).encode(),headers={'Content-Type':'application/json'})).read()
    print('created party')
except urllib.error.HTTPError as e:
    if e.code not in (400,409,412):raise
    print('party already exists')
for col,docs in seed.items():
    for id,data in docs.items():
        req=urllib.request.Request(f'{base}/{col}/{urllib.parse.quote(id)}?key={key}',method='PATCH',
            data=json.dumps({'fields':{k:val(x) for k,x in data.items()}}).encode(),headers={'Content-Type':'application/json'})
        urllib.request.urlopen(req).read();n+=1
print('wrote',n,'documents')
