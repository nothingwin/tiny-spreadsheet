import fs from'node:fs'
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env
const VE={e:'#VALUE!'},DE={e:'#DIV/0!'},RE={e:'#REF!'},NE={e:'#NAME?'},AE={e:'#N/A'},UE={e:'#NUM!'},CE={e:'#CIRC!'}
const q=v=>v&&typeof(v)==='object'
const th=e=>{throw e}
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)]
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y
function parse(src){
const ts=[];let m;TK.lastIndex=0
while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m)
let i=0
const op=v=>ts[i]?.[5]===v
const prim=()=>{
const t=ts[i++]
if(t[1])return['l',+t[1]]
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')]
if(t[3]){const s=t[3].replace(/\$/g,'').split(':'),a=at(s[0]),b=at(s[1]||s[0]);return s[1]?['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:['r',...a]}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const a=[];while(!op(')')){a.push(cmp());if(op(','))i++;else break}i++;return['f',w,a]}return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['x',w]}
const e=cmp();i++;return e
}
const pct=()=>{let a=op('-')||op('+')?['n',ts[i++][5],pct()]:prim();for(;op('%');i++)a=['n','%',a];return a}
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5}
const cmp=(m=0)=>{let a=pct();while(ts[i]&&P[ts[i][5]]>=m){const o=ts[i++][5];a=['b',o,a,cmp(P[o]+1)]}return a}
return cmp()
}
const D0=Date.UTC(1899,11,30)
const N=v=>typeof(v)==='number'?v:v===null?0:typeof(v)==='boolean'?(v?1:0):(m=>m?m[2]?+m[1]/100:+m[1]:th(VE))(/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v))
const S=v=>typeof(v)==='string'?v:v===null?'':typeof(v)==='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15)
const B=v=>typeof(v)==='boolean'?v:v===null?false:typeof(v)==='number'?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??th(VE)
const rk=v=>({number:0,string:1})[typeof(v)]??2
const nz=(v,t)=>v===null?({number:0,string:''})[typeof(t)]??false:v
const oc=(a,b)=>{a=nz(a,b);b=nz(b,a);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0}
const fin=x=>isFinite(x)?x:th(UE)
const ac=(a,l,h)=>a.length<l||a.length>h
function wb(text){
const C=new Map()
for(const line of text.split('\n'))if(line){
const[f,s]=line.split('\t'),[c,r]=at(f),x={c,r,f}
if(s[0]==='=')x.a=parse(s.slice(1))
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s
C.set(r*32+c,x)
}
const Q=[...C.values()].filter(x=>x.a)
const wk=(n,add)=>{
const k=n[0]
if(k==='r'){const x=C.get(n[2]*32+n[1]);if(x&&x.a)add(x)}
else if(k==='g'){for(const x of Q)if(x.c>=n[1]&&x.c<=n[3]&&x.r>=n[2]&&x.r<=n[4])add(x)}
else if(k==='b'){wk(n[2],add);wk(n[3],add)}
else if(k==='n')wk(n[2],add)
else if(k==='f')for(const a of n[2])wk(a,add)
}
const K=new Set()
for(const f of Q){
const sn=new Set(),st=[]
wk(f.a,x=>st.push(x))
while(st.length){const w=st.pop();if(w===f){K.add(f);break}if(!sn.has(w)){sn.add(w);wk(w.a,x=>st.push(x))}}
}
const G=(c,r)=>{
const x=C.get(r*32+c)
if(!x)return null
if(!x.a)return x.v
if(K.has(x))th(CE)
if(x.v===undefined)try{x.v=ev(x.a)??0}catch(e){x.v=e}
if(q(x.v))th(x.v)
return x.v
}
const rc=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null
const Al=(q,s)=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++){if(s){try{o.push(G(c,r))}catch(e){o.push(e)}}else o.push(G(c,r))}return o}
const Ns=a=>{const o=[];for(const n of a){const p=rc(n);if(p){for(const v of Al(p))if(typeof(v)==='number')o.push(v)}else o.push(N(ev(n)))}return o}
const Lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||q(x)||rk(x)!==rk(v))continue;const o=oc(x,v);if(t===0?o===0:t===1?o<=0:o>=0){if(t===0)return k;f=k}else if(t!==0)break}return f}
const W=n=>Math.trunc(N(ev(n)))
const Sd=(a,l)=>{
if(ac(a,1,2))th(VE)
const t=S(ev(a[0]))
let n=a.length===2?W(a[1]):1
if(n<0)th(VE)
return l?t.slice(0,n):n===0?'':t.slice(-n)
}
const Pt=(a,k)=>{
if(ac(a,1,1))th(VE)
let n=N(ev(a[0]))
if((n=Math.floor(n))<61||n>2958465)th(UE)
const t=new Date(D0+n*864e5)
return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k]
}
const Ag=(a,f)=>f(Ns(a))
const FN={
SUM:a=>Ag(a,x=>fin(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>Ag(a,x=>x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):th(DE)),
MIN:a=>Ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>Ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const p=rc(x);if(p){for(const v of Al(p,1))n+=typeof(v)==='number'}else{try{const v=ev(x);n+=typeof(v)==='number'||typeof(v)==='boolean'||typeof(v)==='string'&&!q(N(v))}catch(e){}}}return n},
IF:a=>{if(ac(a,2,3))th(VE);const c=B(ev(a[0]));return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{
if(ac(a,3,4))th(VE)
const v=ev(a[0]);if(v===null)th(AE)
const p=rc(a[1]);if(!p)th(VE)
const c=W(a[2])
const ap=a.length<4||B(ev(a[3]))
if(c<1)th(VE)
if(c>p[3]-p[1]+1)th(RE)
const k=Lk(v,Al(['g',p[1],p[2],p[1],p[4]],1),ap?1:0)
if(k<0)th(AE)
return G(p[1]+c-1,p[2]+k)
},
INDEX:a=>{
if(ac(a,2,3))th(VE)
const p=rc(a[0]);if(!p)th(VE)
let r=W(a[1])
let c=a.length===3?W(a[2]):1
if(a.length===2&&p[2]===p[4]&&p[3]>p[1]){c=r;r=1}
if(r<1||c<1)th(VE)
if(r>p[4]-p[2]+1||c>p[3]-p[1]+1)th(RE)
return G(p[1]+c-1,p[2]+r-1)
},
MATCH:a=>{
if(ac(a,2,3))th(VE)
const v=ev(a[0]);if(v===null)th(AE)
const p=rc(a[1]);if(!p)th(VE)
let t=a.length===3?W(a[2]):1;t=Math.sign(t)
if(p[2]!==p[4]&&p[1]!==p[3])th(AE)
const k=Lk(v,Al(p,1),t)
if(k<0)th(AE)
return k+1
},
CONCAT:a=>{let s='';for(const n of a){const p=rc(n);for(const v of p?Al(p):[ev(n)])s+=S(v)}return s},
LEFT:a=>Sd(a,1),
RIGHT:a=>Sd(a,0),
LEN:a=>{if(ac(a,1,1))th(VE);return S(ev(a[0])).length},
DATE:a=>{
if(ac(a,3,3))th(VE)
const[y,m,d]=a.map(W)
if(y<1900||y>9999)th(UE)
const s=(Date.UTC(y,m-1,d)-D0)/864e5
if(!(s>=61&&s<=2958465))th(UE)
return s
},
YEAR:a=>Pt(a,0),
MONTH:a=>Pt(a,1),
DAY:a=>Pt(a,2),
}
function bn(op,a,b){
if(op==='&')return S(a)+S(b)
if('=<>'.includes(op[0])){
const o=oc(a,b)
return[o===0,o!==0,o<0,o>0,o<=0,o>=0][['=','<>','<','>','<=','>='].indexOf(op)]
}
const x=N(a),y=N(b)
if(op!=='^'){const r=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:y===0?th(DE):x/y;return fin(r)}
if(x===0&&y===0)th(UE)
if(x===0&&y<0)th(DE)
const p=x**y
return p!==p?th(UE):fin(p)
}
function ev(n){
switch(n[0]){
case'l':return n[1]
case'r':return G(n[1],n[2])
case'g':th(VE)
case'x':th(NE)
case'n':{
if(n[1]==='+')return ev(n[2])
const v=N(ev(n[2]))
return n[1]==='%'?v/100:-v
}
case'f':return Object.hasOwn(FN,n[1])?FN[n[1]](n[2]):th(NE)
case'b':return bn(n[1],ev(n[2]),ev(n[3]))
}
}
return Q.map(e=>{let v;try{v=G(e.c,e.r)}catch(x){v=x}return e.f+'\t'+(q(v)?v.e:typeof(v)==='boolean'?(v?'TRUE':'FALSE'):typeof(v)==='string'?JSON.stringify(v):v+'')+'\n'}).join('')
}
for(const id of fs.readdirSync(I)){
fs.mkdirSync(O+'/'+id,{recursive:true})
fs.writeFileSync(O+'/'+id+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))
}
