export function rotate(src,angle){
 const c=document.createElement('canvas'),x=c.getContext('2d'); const a=angle*Math.PI/180;
 c.width=angle%180?src.height:src.width;c.height=angle%180?src.width:src.height;
 x.translate(c.width/2,c.height/2);x.rotate(a);x.drawImage(src,-src.width/2,-src.height/2);return c;
}
function color(r,g,b){
 const m=Math.max(r,g,b),n=Math.min(r,g,b);
 if(m<38||m-n<28||(m-n)/m<.24)return 0;
 if(b>r*1.22&&b>g*1.08)return 1;
 if(r>g*1.45&&r>b*1.32)return 2;
 if(g>r*1.2&&g>b*1.12)return 3;
 return 0;
}
function components(canvas){
 const c=document.createElement('canvas');c.width=480;c.height=Math.round(canvas.height*480/canvas.width);
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(canvas,0,0,c.width,c.height);
 const {data}=ctx.getImageData(0,0,c.width,c.height),w=c.width,h=c.height;
 const colors=new Uint8Array(w*h);for(let i=0;i<colors.length;i++)colors[i]=color(data[i*4],data[i*4+1],data[i*4+2]);
 const found=[];const queue=new Int32Array(w*h);
 for(let i=0;i<colors.length;i++){
  const k=colors[i];if(!k)continue;let tail=1,head=0;queue[0]=i;colors[i]=0;
  let l=w,r=0,t=h,b=0;
  while(head<tail){let j=queue[head++],x=j%w,y=Math.floor(j/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   for(const p of [x>0?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(p>=0&&p<colors.length&&colors[p]===k){colors[p]=0;queue[tail++]=p;}
  }
  const ww=r-l+1,hh=b-t+1;
  if(ww>=w*.09&&ww/hh>2.2&&tail>ww*hh*.34&&hh>=4)found.push({k,x:l,y:t,w:ww,h:hh,area:tail});
 }
 const s=canvas.width/w;return found.map(a=>({...a,x:a.x*s,y:a.y*s,w:a.w*s,h:a.h*s}));
}
export function locate(src){
 let best=null;
 for(const angle of [0,90,180,270]){
  const canvas=rotate(src,angle),all=components(canvas);
  for(const a of all.filter(x=>x.k===1))for(const b of all.filter(x=>x.k===2))for(const c of all.filter(x=>x.k===3)){
   if(!(a.x<b.x&&b.x<c.x))continue;
   let dy=Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y);
   let widths=(a.w+b.w+c.w)/3;
   if(dy>widths*.42)continue;
   let score=(a.w+b.w+c.w)/canvas.width-dy/widths*.3;
   if(!best||score>best.score)best={angle,canvas,headers:[a,b,c],score};
  }
 }
 return best;
}
export function cropWord(canvas,box,variant=0){
 const c=document.createElement('canvas'),x=c.getContext('2d');
 const a=box.x+box.w*.10,w=box.w*.80;
 const y=box.y+box.h+box.h*(variant===0?(box.k===2?3.4:2.2):1.9),h=box.h*(variant===0?3.4:5.5);
 c.width=650;c.height=Math.round(650*h/w);x.fillStyle='white';x.fillRect(0,0,c.width,c.height);x.drawImage(canvas,a,y,w,h,0,0,c.width,c.height);
 // Remove low-contrast background and colored icons; retain dark central glyphs.
 const p=x.getImageData(0,0,c.width,c.height);
 for(let i=0;i<p.data.length;i+=4){const [r,g,b]=p.data.subarray(i,i+3);const v=(r+g+b)/3;const gray=Math.max(r,g,b)-Math.min(r,g,b)<65;const q=gray&&v<130?0:255;p.data[i]=p.data[i+1]=p.data[i+2]=q;}
 x.putImageData(p,0,0);
 // Select the largest text line, discarding small explanatory text and margins.
 const counts=[];for(let yy=0;yy<c.height;yy++){let count=0;for(let xx=0;xx<c.width;xx++)if(p.data[(yy*c.width+xx)*4]===0)count++;counts.push(count);}
 let bands=[],start=-1,last=-1,total=0;
 for(let yy=0;yy<c.height;yy++)if(counts[yy]>Math.max(3,c.width*.008)){if(start<0||yy-last>(box.k===2?14:Math.max(14,c.width*.05))){if(start>=0)bands.push({start,last,total});start=yy;total=0;}last=yy;total+=counts[yy];}
 if(start>=0)bands.push({start,last,total});
 bands=bands.filter(b=>b.last-b.start>c.width*.035).sort((a,b)=>(b.last-b.start)*Math.sqrt(b.total)-(a.last-a.start)*Math.sqrt(a.total));
 if(!bands.length)return c;
 const B=bands[0];let left=c.width,right=0;
 for(let yy=B.start;yy<=B.last;yy++)for(let xx=0;xx<c.width;xx++)if(p.data[(yy*c.width+xx)*4]===0){left=Math.min(left,xx);right=Math.max(right,xx);}
 const out=document.createElement('canvas'),height=B.last-B.start+1,scale=85/height;
 out.width=Math.round((right-left+1)*scale)+40;out.height=125;const ox=out.getContext('2d');ox.fillStyle='white';ox.fillRect(0,0,out.width,out.height);ox.drawImage(c,left,B.start,right-left+1,height,20,20,out.width-40,85);
 return out;
}
export async function readCards(src,worker,onProgress=()=>{}){
 const hit=locate(src);if(!hit)return {angle:null,cards:[],error:'青・赤・緑の帯を1組検出できません。3枚の帯をすべて写してください。'};
 const cards=[];
 await worker.setParameters({tessedit_pageseg_mode:'8',tessedit_char_whitelist:'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-'});
 for(const [i,b] of hit.headers.entries()){
  onProgress(i+1);await worker.setParameters({tessedit_pageseg_mode:'8'});let crop=cropWord(hit.canvas,b);
  let {data}=await worker.recognize(crop);
  let raw=data.text.trim(),value=raw.toLowerCase().replace(/[^a-z]/g,'');
  if(!value||data.confidence<60){await worker.setParameters({tessedit_pageseg_mode:'7'});for(const v of [0,1]){const alt=cropWord(hit.canvas,b,v);const r=await worker.recognize(alt);if(r.data.confidence>data.confidence||!value){data=r.data;crop=alt;raw=data.text.trim();value=raw.toLowerCase().replace(/[^a-z]/g,'');}}}
  cards.push({type:['prefix','root','suffix'][i],value,raw,confidence:Math.round(data.confidence),crop});
 }
 return {...hit,cards};
}
