import json,sys,urllib.request,urllib.error,time
pid,key,src,dst=sys.argv[1:5]
B=f'https://firestore.googleapis.com/v1/projects/{pid}/databases/(default)/documents/parties'
def req(u,m='GET',d=None):
    r=urllib.request.Request(u,method=m,data=json.dumps(d).encode() if d else None,headers={'Content-Type':'application/json'})
    return json.loads(urllib.request.urlopen(r).read() or b'{}')
try:req(f'{B}/{dst}?key={key}&currentDocument.exists=false','PATCH',{'fields':{'created':{'integerValue':str(int(time.time()))}}});print('created',dst)
except urllib.error.HTTPError as e:print('party exists',e.code)
n=0
for c in ('chars','sessions','notes'):
    docs=req(f'{B}/{src}/{c}?key={key}&pageSize=300').get('documents',[])
    for d in docs:
        id=d['name'].rsplit('/',1)[1]
        req(f'{B}/{dst}/{c}/{id}?key={key}','PATCH',{'fields':d.get('fields',{})});n+=1
    print(c,len(docs))
print('copied',n)
