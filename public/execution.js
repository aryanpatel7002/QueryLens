function traceCanvas(ctx,W,step,p,d,stages){
 const s=stages[step],small=W<560,H=361;
 ctx.fillStyle='#11142a';ctx.fillRect(0,0,W,H);
 const text=(v,x,y,color='#edf1ff',size=14,bold=false,max=W)=>{
 ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif';ctx.fillStyle=color;
 let z=String(v);if(z.length>100)z=z.slice(0,99)+'…';if(ctx.measureText(z).width>max){while(z&&ctx.measureText(z+'…').width>max)z=z.slice(0,-1);z+='…'}ctx.fillText(z,x,y)};
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
 const rowCount=s.after.length,prev=s.before.length;
 text('STEP '+(step+1)+' / '+stages.length,16,23,'#acaeff',12,true);
 text(prev+' → '+rowCount+' rows',W-124,23,'#77ebc9',14,true);
 text(s.label,16,51,'#fff',small?15:18,true,W-32);
 for(let k=0;k<stages.length;k++)rect(16+k*(W-28)/stages.length,64,(W-28)/stages.length-4,3,k<=step?'#8989ff':'#303654');
 const cols=s.cols.slice(0,small?2:5);
 if(s.key!=null&&!cols.includes(s.key))cols[cols.length-1]=s.key;
 const gap=(W-47)/cols.length;
 text('#',14,89,'#929dc1',12);
 cols.forEach((id,k)=>text(d.cols[id],45+gap*k,89,id===s.key?'#ffce8b':'#aeb9d9',12,true,gap-6));
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const move=smooth((p-.27)/.5), order=new Map(s.after.slice(0,8).map((r,i)=>[r,i])),source=new Map(s.before.slice(0,8).map((r,i)=>[r,i]));
 ctx.save();ctx.beginPath();ctx.rect(0,95,W,234);ctx.clip();
 for(let r of new Set([...source.keys(),...order.keys()])){
 let a=source.get(r),b=order.get(r),exit=b===undefined,drop=exit&&!s.keep.has(r),enter=a===undefined;
 let x=exit?move*W*.27:0, y=98+29*((a??8)*(1-move)+(b??8)*move);
 ctx.globalAlpha=exit?1-move:enter?move:step===0?smooth(p*4-(b||0)*.14):1;
 rect(x+9,y,W-18,26,drop?'#52273b':(b??a)%2?'#1a203a':'#202642');
 rect(x+9,y,3,26,drop?'#ff8b99':'#72e1c5');
 text((s.ids.get(r)+1),x+16,y+18,'#99a6c9',11,false,26);
 cols.forEach((id,k)=>text(r[id]||'—',x+45+gap*k,y+18,drop?'#ffafba':id===s.key?'#ffd097':'#f0f3ff',small?12:14,id===s.key,gap-8));
 }
 ctx.restore();text(s.note,15,348,'#aab8e4',small?11:13,false,W-30)
}
let seq=[],stepNo=0,progress=0,running=false,req=0,then=0;
const pane=$('trace'),surface=$('screen');
function endTrace(){
 cancelAnimationFrame(req);running=false;pane.hidden=true;seq=[];highlight()
}
function mark(){
 let s=seq[stepNo],pre=$('paint');if(!s||last!==sql.value)return;
 let a=last.slice(0,s.from),b=last.slice(s.from,s.to);
 pre.replaceChildren(a,el('mark',b),last.slice(s.to)+'\n');
 sql.scrollTop=Math.max(0,(a.split('\n').length-2)*26);
 sql.scrollLeft=Math.max(0,a.split('\n').pop().length*9-30);sync()
}
function renderStep(){
 const w=Math.max(290,Math.min(950,surface.clientWidth||760)),scale=2;
 if(surface.width!==w*scale){surface.width=w*scale;surface.height=722}
 let ctx=surface.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0);
 traceCanvas(ctx,w,stepNo,progress,db,seq);
}
function buttons(){
 $('playtrace').textContent=running?'Pause':stepNo===seq.length-1&&progress>=1?'Replay':'Play';
 $('before').disabled=stepNo===0;$('after').disabled=stepNo===seq.length-1;
}
function stage(n,p=0){
 stepNo=n;progress=p;mark();renderStep();buttons();
 const s=seq[n];$('spoken').textContent=s.label+' · '+s.after.length+' rows. '+s.note
}
function advance(now){
 if(!running)return;
 if(!then)then=now;progress+=Math.min(100,now-then)/2050;then=now;
 if(progress>=1){
 if(stepNo+1<seq.length)stage(stepNo+1);
 else{progress=1;renderStep();running=false;buttons();highlight();return}
 }else renderStep();
 req=requestAnimationFrame(advance)
}
function playTrace(){
 cancelAnimationFrame(req);running=true;then=0;
 if(stepNo===seq.length-1&&progress>=1)stage(0);
 buttons();req=requestAnimationFrame(advance)
}
function openTrace(){
 seq=active.steps;pane.hidden=false;stage(0);playTrace();
 if(pane.getBoundingClientRect().bottom>innerHeight)document.querySelector('.editor').scrollIntoView({behavior:'smooth',block:'start'})
}
$('playtrace').onclick=()=>{if(running){running=false;cancelAnimationFrame(req);buttons()}else playTrace()};
function jump(i){cancelAnimationFrame(req);running=false;stage(i,1)}
$('before').onclick=()=>jump(stepNo-1);$('after').onclick=()=>jump(stepNo+1);
$('skip').onclick=()=>{endTrace();document.querySelector('.output').scrollIntoView({block:'nearest'})};
window.addEventListener('resize',()=>{if(seq.length)renderStep()});
sql.onfocus=()=>{if(seq.length)endTrace()};

$('sample').onclick();

