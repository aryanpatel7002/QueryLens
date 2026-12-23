const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');let motion=true,clock=0,prev=0;
function drawWave(t){
 c.clearRect(0,0,1050,260);
 for(let j=0;j<49;j++){let p=j/48;c.beginPath();for(let x=0;x<=1060;x+=5){let z=x/1050,y=120+83*Math.sin(z*8+p*2+t*.75)*Math.sin(z*3.5-.7)+65*Math.sin(z*6.1-t*.36+p*3)+p*74-30;
 c.lineTo(x,y)}
 c.strokeStyle='rgba('+Math.round(116+p*115)+','+Math.round(150+p*97)+',255,'+(.23+.5*p)+')';c.lineWidth=1.2;c.stroke()}
 let fade=c.createLinearGradient(0,0,450,0);fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');c.globalCompositeOperation='destination-out';c.fillStyle=fade;c.fillRect(0,0,450,260);c.globalCompositeOperation='source-over'
}
function animate(now){if(!motion)return;if(now-prev>=40){clock+=Math.min(80,now-prev)/1000;prev=now;drawWave(clock)}requestAnimationFrame(animate)}
function toggle(){ $('pause').textContent=motion?'Ⅱ':'▶';$('pause').setAttribute('aria-label',motion?'Pause animation':'Play animation');if(motion)requestAnimationFrame(animate)}
$('pause').onclick=()=>{motion=!motion;toggle()};drawWave(0);toggle()


