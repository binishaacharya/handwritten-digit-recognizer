export default function({parentElement,data}) {
  const q=s=>parentElement.querySelector(s), canvas=q("canvas"), pad=q("#pad");
  if(canvas.dataset.ready)return;
  canvas.dataset.ready="true";
  const [A,B,a,b]=data, c=canvas.getContext("2d");
  c.scale(2,2);
  const ink=document.createElement("canvas"), tiny=document.createElement("canvas");
  ink.width=ink.height=300; tiny.width=tiny.height=16;
  const pen=ink.getContext("2d"), grid=tiny.getContext("2d",{willReadFrequently:true});
  const zero=n=>Array(n).fill(0);
  let h=zero(128), scores=zero(10), current=zero(10), best=-1, paths=[], active=false;
  let reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches, clock=0;
  const node=i=>[511+i%8*19,86+Math.floor(i/8)*20];
  const output=i=>[839,82+36*i];
  const affine=(x,w,bias)=>bias.map((v,j)=>x.reduce((sum,n,i)=>sum+n*w[i][j],v));
  function infer(){
    const pts=paths.flat(), xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x=Math.max(0,Math.min(...xs)-13),y=Math.max(0,Math.min(...ys)-13);
    const w=Math.min(300,Math.max(...xs)+13)-x, t=Math.min(300,Math.max(...ys)+13)-y;
    const s=Math.min(14/w,14/t);
    grid.clearRect(0,0,16,16);grid.imageSmoothingQuality="high";
    grid.drawImage(ink,x,y,w,t,Math.floor((16-Math.round(w*s))/2),Math.floor((16-Math.round(t*s))/2),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(t*s)));
    const input=Array.from(grid.getImageData(0,0,16,16).data.filter((_,i)=>i%4===3),v=>v/255);
    h=affine(input,A,a).map(v=>Math.max(0,v));
    const logits=affine(h,B,b), max=Math.max(...logits);
    best=logits.indexOf(max);
    const exp=logits.map(v=>Math.exp(v-max)), total=exp.reduce((s,v)=>s+v);
    scores=exp.map(v=>v/total);
    q("span").textContent="Reading your digit…";
    revealed=false;
    render();
  }
  function reveal(){
    revealed=true;
    q("b").textContent=best;
    q("span").textContent="Predicted digit   ·   "+(scores[best]*100).toFixed(1)+"% confidence";
  }
  function move(e){
    if(!active)return;
    const r=pad.getBoundingClientRect(), clamp=v=>Math.max(0,Math.min(300,v));
    const p=[clamp((e.clientX-r.left)*300/r.width),clamp((e.clientY-r.top)*300/r.height)];
    const line=paths.at(-1), prev=line.at(-1)||p;
    pen.strokeStyle="white";pen.lineWidth=26;pen.lineCap="round";
    pen.beginPath();pen.moveTo(...prev);pen.lineTo(p[0]+.01,p[1]);pen.stroke();
    line.push(p);render();
  }
  pad.onpointerdown=e=>{
    if(!e.isPrimary)return;
    reset();pad.setPointerCapture(e.pointerId);paths.push([]);active=true;move(e);
  };
  pad.onpointermove=e=>{if(e.isPrimary)move(e)};
  pad.onlostpointercapture=()=>{if(active){active=false;q("#predict").disabled=false;q("span").textContent="Press Predict to reveal the digit"}};
  q("#predict").onclick=()=>{
    if(active||!paths.length)return;
    started=performance.now();clock=reducedMotion?2:0;infer();
    q("#predict").disabled=true;
    if(!reducedMotion)animation=requestAnimationFrame(frame);
  };
  function reset(){
    cancelAnimationFrame(animation);
    q("#predict").disabled=true;
    best=-1;h=zero(128);current=zero(10);scores=zero(10);
    q("b").textContent="";q("span").textContent="Draw on the left to begin";
  }
  q("#clear").onclick=()=>{
    reset();
    active=false;paths=[];pen.clearRect(0,0,300,300);best=-1;h=zero(128);current=zero(10);scores=zero(10);
    q("b").textContent="";q("span").textContent="Draw on the left to begin";render();
  };
  const cyan="#56efff",white="#ebffff";
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function text(str,x,y,size,color,align="center"){
    c.font="600 "+size+"px system-ui";c.fillStyle=color;c.textAlign=align;c.textBaseline="middle";c.fillText(str,x,y);
  }
  let started=0, revealed=false;
  function ease(value){
    const t=Math.min(1,Math.max(0,value));
    return t*t*(3-2*t);
  }
  function wave([x,y],[u,v],i,power){
    const delay=(i*0.618%1)*.14;
    const age=clock-(i<128?0:.98)-delay;
    if(age<=0)return;
    const progress=ease(age/(i<128?.84:.88));
    const fade=ease(age/.27);
    const phase=clock*1.65+i*.33, amp=22+14*Math.sin(i*.68);
    const color=i%4===0?white:cyan;
    c.strokeStyle=color;c.lineWidth=.91+power*1.15;
    c.globalAlpha=fade*(.125+.38*power);c.beginPath();
    function point(t){
      const arc=Math.sin(Math.PI*t);
      return [x+(u-x)*t,y+(v-y)*t*t*(3-2*t)+arc*amp*Math.sin(5*t-phase)];
    }
    for(let j=0;j<36*progress;j++)c.lineTo(...point(j/36));
    c.lineTo(...point(progress));
    c.stroke();
    const f=(clock*.45+i*.618)%1;
    c.globalAlpha=fade*(.22+.78*power);dot(...point(f*progress),.8+power*1.5,white);
    c.globalAlpha=1;
  }
  function render(){
    c.clearRect(0,0,1100,450);
    text("Writing pad",180,37,19,white);
    text("Hidden layer  ·  128",578,37,18,white);
    text("Output  ·  10",932,37,18,white);
    c.beginPath();c.roundRect(30,72,300,300,18);c.fillStyle="#04101d";c.fill();
    c.strokeStyle="#236078";c.lineWidth=1;c.stroke();
    for(let i=0;i<28;i++)for(let j=0;j<28;j++)dot(45+10*i,87+10*j,1.25,"#19364b");
    if(!paths.length)text("Draw here",180,222,21,"#7595a9");
    if(best>=0 && clock>=2 && !revealed)reveal();
    const pts=paths.flat(), peak=Math.max(.001,...h);
    const order=h.map((_,i)=>i).sort((i,j)=>h[j]-h[i]);
    if(best>=0){
    c.globalCompositeOperation="lighter";
    for(let k=0;k<128;k++){
      const i=best<0?(k*37)%128:order[k],p=pts[Math.floor(pts.length*k/128)];
      const from=p?[30+p[0],72+p[1]]:[330,222+55*Math.sin(k*.7)];
      wave(from,node(i),k,p?(best<0?.35:h[i]/peak):.06);
    }
    for(let j=0;j<10;j++){
      const ranked=best<0?order:order.slice().sort((l,r)=>h[r]*B[r][j]-h[l]*B[l][j]);
      for(let k=0;k<(best===j?46:14);k++){
        const i=best<0?(j*13+k*29)%128:ranked[k];
        wave(node(i),output(j),j*47+k+128,.05+scores[j]*.86);
      }
    }
    c.globalCompositeOperation="source-over";
    }
    c.save();
    if(best>=0){
      c.shadowColor="#00eaff";
      c.shadowBlur=38*ease(clock/.42);
      c.drawImage(ink,30,72);
      c.shadowBlur=16*ease(clock/.42);
    }
    c.drawImage(ink,30,72);
    c.restore();
    for(let i=0;i<128;i++){
      const z=h[i]/peak*ease((clock-.74-(i%8)*.018)/.32);
      if(z>.4){c.shadowBlur=18;c.shadowColor=cyan}
      dot(...node(i),3.7+z*2.5,z>.65?white:z>.2?cyan:"#28485e");c.shadowBlur=0;
    }
    for(let j=0;j<10;j++){
      const [x,y]=output(j),win=best===j && clock>=2;
      current[j]=scores[j]*ease((clock-1.78)/.22);
      if(win){c.shadowBlur=24;c.shadowColor=cyan}
      dot(x,y,win?15:13,win?cyan:"#1d3549");c.shadowBlur=0;
      text(j,x,y,15,win?"#031521":white);
      c.fillStyle="#173043";c.fillRect(868,y-3,128,6);
      c.fillStyle=win?cyan:"#86aabb";c.fillRect(868,y-3,128*current[j],6);
      text(best<0||clock<1.78?"—":(current[j]*100).toFixed(1)+"%",1072,y,14,win?cyan:white,"right");
    }
  }
  let animation;
  function frame(now){
    if(!canvas.isConnected||reducedMotion||best<0)return;
    clock=Math.max(0,(now-started)/1000);render();
    animation=requestAnimationFrame(frame);
  }
  render();
}
