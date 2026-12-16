export default function({parentElement, setStateValue}) {
  const pad = parentElement.querySelector("canvas");
  if (pad.dataset.ready) return;
  pad.dataset.ready = "yes";
  const ctx = pad.getContext("2d");
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#fff";
  let last;
  function position(e) {
    const r = pad.getBoundingClientRect();
    return [(e.clientX-r.left)*112/r.width, (e.clientY-r.top)*112/r.height];
  }
  function draw(e) {
    if (!last) return;
    ctx.beginPath();
    ctx.moveTo(...last);
    last = position(e);
    ctx.lineTo(...last);
    ctx.stroke();
  }
  pad.onpointerdown = e => {
    pad.setPointerCapture(e.pointerId);
    last = position(e);
    last[0] -= .01;
    draw(e);
  };
  pad.onpointermove = draw;
  pad.onlostpointercapture = () => {
    last = null;
    const rgba = ctx.getImageData(0,0,112,112).data;
    setStateValue("pixels", Array.from(rgba.filter((_,i)=>i%4===3)));
  };
  parentElement.querySelector("button").onclick = () => {
    ctx.clearRect(0,0,112,112);
    setStateValue("pixels", []);
  };
}
