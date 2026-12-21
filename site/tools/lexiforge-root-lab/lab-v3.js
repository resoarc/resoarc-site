"use strict";
function engine(D,fullKnown=()=>false){
 const [P,R,S]=D.pools,W=D.words;
 const wrap=(i,n)=>((i%n)+n)%n;
 const known=w=>Object.hasOwn(W,w)||fullKnown(w);
 function check([a,b,c]){
  const raw=a+b+c;
  if(known(raw))return {kind:'exact',word:raw};
  const v=[];
  if(c==='tion'&&/[st]$/.test(b))v.push([a+b+'ion','接尾辞のつづりを調整']);
  if(b.endsWith('e')&&/^[aeiou]/.test(c))v.push([a+b.slice(0,-1)+c,'末尾の e が落ちる']);
  if(b.endsWith('y')&&c)v.push([a+b.slice(0,-1)+'i'+c,'y が i に変わる']);
  if(a==='in'){
   const p=/^[bmp]/.test(b)?'im':b.startsWith('r')?'ir':b.startsWith('l')?'il':'';
   if(p)v.push([p+b+c,'in が '+p+' に変わる']);
  }
  const m=v.find(([w])=>w!==raw&&known(w));
  return m?{kind:'variant',word:m[0],rule:m[1],raw}:{kind:'none',word:raw};
 }
 function edge(i,a,b){
  if(!a||!b)return 'blank';
  const kinds=(i===0?S.map(c=>check([a,b,c]).kind):P.map(p=>check([p,a,b]).kind));
  return kinds.includes('exact')?'direct':kinds.includes('variant')?'variant':'none';
 }
 return {wrap,check,edge};
}
function acceptRoot(raw,label){
 const root=String(raw??'').normalize('NFKC').toLowerCase().trim().replace(/^-+|-+$/g,'');
 if(!/^[a-z]{1,24}$/.test(root))return null;
 return {root,meaning:String(label??'').trim().slice(0,48)};
}
function readRoots(raw,builtins){
 let rows;try{rows=JSON.parse(raw)}catch{return []}
 if(!Array.isArray(rows))return [];
 const seen=new Set(builtins),saved=[];
 for(const x of rows.slice(0,150)){
  if(!x||typeof x.root!=='string')continue;
  const entry=acceptRoot(x.root,typeof x.meaning==='string'?x.meaning:'');
  if(!entry||seen.has(entry.root))continue;
  seen.add(entry.root);saved.push(entry);
  if(saved.length>=100)break;
 }
 return saved;
}
const D=JSON.parse(document.getElementById('lex-data').textContent),P=D.pools;
const STORE='lexiforge-custom-roots-v1',builtins=[...P[1]];
let full=null,loading=null;
function ensureFull(){
 if(full)return Promise.resolve(full);
 if(!loading)loading=fetch('dictionary-index.txt').then(r=>{if(!r.ok)throw Error('dictionary');return r.text()}).then(t=>{const rows=t.trim().split('\n');if(rows.length!==83642)throw Error('wrong dictionary');full=new Set(rows);return full}).catch(()=>null).finally(()=>{loading=null});
 return loading;
}
let custom=[];
try{custom=readRoots(localStorage.getItem(STORE),builtins)}catch{}
for(const q of custom){P[1].push(q.root);D.roots[q.root]=q.meaning||'自作の語根'}
const E=engine(D,w=>!!full?.has(w));
const Q=[['telephony','電話を使った通信'],['microscope','小さな物を拡大して見る道具'],['photography','光を使って像を写し取ること'],['biology','生き物を研究する学問'],['geology','地質を研究する学問'],['autograph','本人が書いたサイン'],['revision','見直して、書き直すこと'],['transform','形や状態を変える'],['transport','人や物を運ぶ'],['construction','建物などを組み立てること'],['impossible','できない、不可能な'],['irregular','規則どおりでない'],['illegal','法律で認められていない'],['prediction','先のことを予測すること'],['disconnection','つながりを断つこと']];
const extras={con:'共に',de:'下へ・離れて',possible:'可能な',regular:'規則的な',legal:'合法の',connect:'つなぐ',logue:'語り',phonic:'音の',metry:'測定',nation:'国',biology:'生物学',probe:'調べる'};
const S={i:[0,1,0],mode:'quiz',q:0,solved:0,done:false,hints:true};
const cv={};
function stopDrums(){for(const i in cv)cv[i].settle()}
function drumSnap(position,speed,quiet){
 const v=Number.isFinite(speed)?speed:0;
 const travel=quiet?0:Math.max(-4,Math.min(4,v*130));
 return Math.round(position+travel);
}
const g=id=>document.getElementById(id);const selected=()=>P.map((x,i)=>x[S.i[i]]);
const title=['接頭辞','語根','接尾辞'];
const display=x=>x||'なし';
function ring(i,delta){cv[i].bump(delta)}
for(let i=0;i<3;i++){
 const el=document.createElement('section');el.className='wheel';el.innerHTML='<h2>'+title[i]+'</h2><div class="controls"><button class="spin prev"></button><div class="zone" tabindex="0" role="spinbutton" aria-label="'+title[i]+'"><strong></strong><span></span></div><button class="spin next"></button></div>';
 g('wheels').append(el);const zone=el.querySelector('.zone'),prev=el.querySelector('.prev'),next=el.querySelector('.next');
 cv[i]={zone,prev,next,name:zone.querySelector('strong'),desc:zone.querySelector('span')};
 prev.onclick=()=>ring(i,-1);next.onclick=()=>ring(i,1);
 {
  zone.classList.add('drum-zone');
  zone.innerHTML='<div class="drum-mark" aria-hidden="true"></div><div class="drum-rail" aria-hidden="true"></div>';
  const rail=zone.querySelector('.drum-rail'),helper=document.createElement('div');helper.className='drum-helper';helper.setAttribute('aria-hidden','true');el.append(helper);
  const rows=Array.from({length:7},()=>{const e=document.createElement('div');e.className='drum-row';rail.append(e);return e});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let pos=S.i[i],aim=pos,raf=0,pid=null,y=0,stamp=0,speed=0,wheelCarry=0;
  function paint(){
   const base=Math.floor(pos),f=pos-base;
   for(let j=-3;j<=3;j++){
    const x=j-f,k=Math.min(3.5,Math.abs(x)),t=rows[j+3];t.textContent=display(P[i][E.wrap(base+j,P[i].length)]);
    t.style.opacity=String(Math.max(.13,1-k*.28));
    t.style.transform='translateY('+ (31*x*(1-.053*k)) +'px) rotateX('+ x*-19 +'deg) scale('+ (1-.07*k) +')';
   }
   const k=E.wrap(Math.round(pos),P[i].length);
   if(k!==S.i[i]){S.i[i]=k;render()}
  }
  function anim(target){
   cancelAnimationFrame(raf);aim=target;
   if(reduce.matches){pos=target;raf=0;paint();return}
   const from=pos,ms=Math.min(620,230+Math.abs(target-from)*82),start=performance.now();
   const tick=now=>{
    const x=Math.max(0,Math.min(1,(now-start)/ms));
    pos=from+(target-from)*(1-Math.pow(1-x,3));paint();raf=x<1?requestAnimationFrame(tick):0;
   };
   raf=requestAnimationFrame(tick);
  }
  cv[i].settle=()=>{cancelAnimationFrame(raf);raf=0;pid=null;pos=aim=S.i[i];paint()};
  cv[i].bump=delta=>anim(Math.round(raf?aim:pos)+delta);cv[i].drumHelper=helper;
  paint();
  zone.addEventListener('pointerdown',e=>{if(e.button!==0||pid!==null)return;cancelAnimationFrame(raf);raf=0;pid=e.pointerId;y=e.clientY;stamp=performance.now();speed=0;zone.setPointerCapture(pid)});
  zone.addEventListener('pointermove',e=>{
   if(e.pointerId!==pid)return;
   const now=performance.now(),dt=Math.max(5,now-stamp),delta=(y-e.clientY)/31;
   speed=(dt>90?0:speed*.35)+delta/dt*.65;pos+=delta;y=e.clientY;stamp=now;paint();
  });
  function release(e,coast){
   if(e.pointerId!==pid)return;
   const v=coast&&performance.now()-stamp<95?speed:0;
   pid=null;anim(drumSnap(pos,v,reduce.matches));
  }
  zone.addEventListener('pointerup',e=>release(e,true));
  zone.addEventListener('pointercancel',e=>release(e,false));
  zone.addEventListener('lostpointercapture',e=>release(e,false));
  zone.addEventListener('wheel',e=>{e.preventDefault();wheelCarry+=e.deltaY*(e.deltaMode===1?16:1);const k=Math.trunc(wheelCarry/42);if(k){wheelCarry-=k*42;cv[i].bump(Math.max(-3,Math.min(3,k)))}},{passive:false});
  zone.addEventListener('keydown',e=>{const a={ArrowUp:-1,ArrowDown:1,PageUp:-3,PageDown:3};if(Object.hasOwn(a,e.key)){e.preventDefault();cv[i].bump(a[e.key])}});
 }
}

const right={direct:'100% 0%,100% 33%,100% 44%,93% 46%,91% 50%,93% 54%,100% 56%,100% 100%',variant:'100% 0%,100% 35%,89% 50%,100% 65%,100% 100%'};
const left={direct:'0 100%,0 56%,7% 54%,9% 50%,7% 46%,0 44%,0 0',variant:'0 100%,0 65%,11% 50%,0 35%,0 0'};
function render(){
 const p=selected();
 for(let i=0;i<3;i++){const d=cv[i],ls=P[i],j=S.i[i];const desc=p[i]?(D.roots[p[i]]||extras[p[i]]||'語のパーツ'):'付けない';if(d.drumHelper)d.drumHelper.textContent=desc;else {d.name.textContent=display(p[i]);d.desc.textContent=desc}d.zone.setAttribute('aria-valuemin','1');d.zone.setAttribute('aria-valuemax',String(ls.length));d.zone.setAttribute('aria-valuenow',String(j+1));d.zone.setAttribute('aria-valuetext',display(p[i]));d.prev.textContent='▴ '+display(ls[E.wrap(j-1,ls.length)]);d.next.textContent='▾ '+display(ls[E.wrap(j+1,ls.length)]);d.prev.setAttribute('aria-label',title[i]+'の前: '+display(ls[E.wrap(j-1,ls.length)]));d.next.setAttribute('aria-label',title[i]+'の次: '+display(ls[E.wrap(j+1,ls.length)]))}
 let es=[E.edge(0,p[0],p[1]),E.edge(1,p[1],p[2])],v=E.check(p);
 if(v.kind==='variant'){if(v.raw.slice(0,p[0].length)!==v.word.slice(0,p[0].length)&&p[0])es[0]='variant';else if(p[2])es[1]='variant'}
 g('pieces').replaceChildren(...p.map((v,i)=>{const e=document.createElement('span');e.className='piece'+(!v?' none':'');e.textContent=v;const l=S.hints?es[i-1]:null,r=S.hints?es[i]:null;
 const rt=right[r]||'100% 0%,100% 100%',lt=left[l]||'0 100%,0 0';
 if((l==='direct'||l==='variant')||(r==='direct'||r==='variant'))e.style.setProperty('--shape','polygon(0 0, '+rt+', '+lt+')');
 if(S.hints&&l==='none')e.style.marginLeft='3px';return e}));
 g('rule').textContent=S.hints?(v.kind==='variant'?'つづりのヒント：'+v.rule:es.map((k,i)=>k==='direct'?(i?'右':'左')+'：つながる候補あり':k==='variant'?(i?'右':'左')+'：つづり変化の候補あり':'').filter(Boolean).join(' ／ ')||'パーツを回して、つなぎ目を探そう。'):'形ヒントはオフ。意味だけで挑戦できます。';
 g('clue-label').textContent=S.mode==='quiz'?'意味から単語を作る':'自由に組む';
 g('clue-text').textContent=S.mode==='quiz'?Q[S.q][1]:'好きなパーツを回して、辞書にある単語を見つけよう。';
 g('counter').textContent=S.mode==='quiz'?(S.q+1)+' / '+Q.length+' ・ '+S.solved+'問クリア':custom.length+'個の自作語根';
 g('next').hidden=S.mode!=='quiz';g('quiz').setAttribute('aria-pressed',S.mode==='quiz');g('free').setAttribute('aria-pressed',S.mode==='free');
}
function feedback(text,kind=''){g('result').textContent=text;g('result').className='feedback '+kind}
function reset(){S.done=false;S.i=[0,(S.q+1)%P[1].length,0];stopDrums();feedback('中央を上下にスワイプ、または上下の候補をタップ。');render()}
g('quiz').onclick=()=>{if(S.mode!=='quiz'){S.mode='quiz';reset()}};
g('free').onclick=()=>{if(S.mode!=='free'){S.mode='free';reset()}};
g('next').onclick=()=>{S.q=(S.q+1)%Q.length;if(S.q===0)S.solved=0;reset()};
g('hint').onclick=()=>{S.hints=!S.hints;g('hint').textContent=S.hints?'形ヒントを隠す':'形ヒントを表示';render()};
g('check').onclick=async()=>{stopDrums();const p=selected(),mode=S.mode,question=S.q;let r=E.check(p);if(r.kind==='none'&&!full){feedback('前の判定機の辞書を読み込み中…');await ensureFull();if(mode!==S.mode||question!==S.q||p.some((x,i)=>selected()[i]!==x))return;r=E.check(p)}if(r.kind==='none')return feedback(full?'この組み合わせは辞書で確認できませんでした。':'辞書を読み込めませんでした。もう一度判定を押すと再確認します。','warn');
 const meaning=D.words[r.word]?.[0];const detail=(meaning?'：'+meaning:'')+(r.kind==='variant'?'（'+r.rule+'）':'');
 if(S.mode==='quiz'&&r.word!==Q[S.q][0])return feedback(r.word+detail+' は辞書にありますが、このお題の意味とは別です。','warn');
 if(S.mode==='quiz'&&!S.done){S.done=true;S.solved++}
 feedback((S.mode==='quiz'?'正解！ ':'辞書で確認：')+r.word+detail,'good');render()};
function saveRoots(items){
 try{localStorage.setItem(STORE,JSON.stringify(items));return true}catch{return false}
}
function listRoots(){
 const list=g('custom-list');
 list.replaceChildren(...custom.map(q=>{
  const li=document.createElement('li'), label=document.createElement('span'), del=document.createElement('button');
  label.textContent=q.root+(q.meaning?' · '+q.meaning:'');del.textContent='削除';del.setAttribute('aria-label',q.root+' を削除');
  del.onclick=()=>{
   const next=custom.filter(x=>x.root!==q.root);
   if(!saveRoots(next)){g('root-note').textContent='このブラウザに保存できません。';return}
   const was=selected()[1]; custom=next;P[1].splice(P[1].indexOf(q.root),1);delete D.roots[q.root];
   S.i[1]=was===q.root?Math.min(S.i[1],P[1].length-1):P[1].indexOf(was);
   listRoots();stopDrums();render();g('root-note').textContent=q.root+' を削除しました。';
  };
  li.append(label,del);return li;
 }));
}
g('root-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const entry=acceptRoot(g('new-root').value,g('root-meaning').value),note=g('root-note');
 if(!entry){note.textContent='語根は英字1〜24文字で入力してください。';return}
 if(P[1].includes(entry.root)){note.textContent='その語根はすでにあります。';return}
 if(custom.length>=100){note.textContent='自作の語根は100個までです。';return}
 const next=[...custom,entry];
 if(!saveRoots(next)){note.textContent='このブラウザに保存できません。';return}
 custom=next;P[1].push(entry.root);D.roots[entry.root]=entry.meaning||'自作の語根';
 S.mode='free';S.i[1]=P[1].length-1;stopDrums();listRoots();render();
 g('root-form').reset();note.textContent=entry.root+' を語根ドラムに追加しました。';
 feedback('好きな接頭辞・接尾辞と組み合わせて辞書で判定できます。');
 if(await ensureFull())render();
});
listRoots();
if(custom.length)ensureFull().then(ok=>{if(ok)render()});
render();
