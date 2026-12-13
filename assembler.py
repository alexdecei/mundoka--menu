"""Construit une édition portable. Aucune requête, écriture ou installation externe."""
import base64, json, mimetypes, re, sys, posixpath
from pathlib import Path
base=Path(__file__).resolve().parent
def read(n):return (base/n).read_text(encoding="utf-8")
def js(data):return json.dumps(data,ensure_ascii=False).replace('<','\\u003c')
items={}
for folder in ['pack/peintures','pack/son','pack/polices','production/son']:
 for p in sorted((base/folder).iterdir()):
  if p.suffix in ('.webp','.mp3','.wav','.ttf'):
   items[p.relative_to(base).as_posix()]=[mimetypes.guess_type(str(p))[0],base64.b64encode(p.read_bytes()).decode()]
def style(m):
 name=m[1]
 return '<style>'+re.sub(r'url\(([^)]+)\)',lambda g:'url(@@'+posixpath.normpath(posixpath.join(posixpath.dirname(name),g[1]))+'@@)',read(name))+'</style>'
def script(m):
 s=read(m[1])
 for pattern in ["paints+'compagnie-'+x+'.webp'","paints+'port.webp'","paints+'rive.webp'","paints+s.file","paints+pack.scenes[n].file","'pack/son/sceau.wav'","'production/son/'+id+'.mp3'","art+s.file"]:
  s=s.replace(pattern,'asset('+pattern+')')
 for root in ['art','paints']:
  s=s.replace("'+%s+'compagnie-'+p.atlas+'.webp)'"%root,"'+asset(%s+'compagnie-'+p.atlas+'.webp')+')'"%root)
 s=s.replace("location.hash.slice(1)","window.sessionCode").replace("location.protocol==='file:'?'*':location.origin","window.origin==='null'?'*':window.origin").replace("e.origin!==location.origin","e.origin!==window.origin")
 s=s.replace("controller=window.open('PUPITRE.html#'+nonce,'_blank','popup,width=410,height=845');","controller=deskWindow(nonce);")
 return '<script>'+s+'</script>'
def inline(n):
 html=re.sub('<link rel="stylesheet" href="([^"]+)">',style,read(n))
 return re.sub('<script src="([^"]+)"></script>',script,html)
desk=inline('PUPITRE.html').replace('<body>','<body><script>const asset=window.bundleAsset;</script>')
stage=inline('index.html')
bootstrap="""<script>
const files=Object.create(null);
function asset(name){if(!files[name])throw Error('Média absent : '+name);return files[name]}
"""+''.join('files['+js(k)+']=["data:'+mime+';base64,",\n'+',\n'.join('"'+raw[i:i+4096]+'"' for i in range(0,len(raw),4096))+'].join("");\n' for k,(mime,raw) in items.items())+"""
function inject(html){return html.replace(/@@([^@]+)@@/g,(_,name)=>asset(name))}
function deskWindow(code){
 const w=window.open('','_blank','popup,width=410,height=845');
 if(!w)return null;
 w.document.open();w.sessionCode=code;w.bundleAsset=asset;
 w.document.write(inject("""+js(desk)+"""));w.document.close();return w
}
</script>"""
css=''.join(re.findall('<style>.*?</style>',stage,re.S))
stage=re.sub('<style>.*?</style>','',stage,flags=re.S).replace('</head>',bootstrap+"<script>{const feuille=document.createElement('style');feuille.textContent=inject("+js(css.replace('<style>','').replace('</style>','\n'))+");document.head.appendChild(feuille)}</script></head>")
licenses='\n'.join(p.read_text(encoding='utf-8') for p in sorted((base/'pack/polices').glob('OFL*.txt')))
stage=stage.replace('</body>', '<script type="text/plain" id="licences">'+licenses+'</script></body>')
Path(sys.argv[1] if len(sys.argv)>1 else 'MundoKai.html').write_text(stage,encoding='utf-8')
