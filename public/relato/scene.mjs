import {frame} from './timeline.mjs';

export function draw(c,script,t) {
  const {index,time,glow,rise,turn,sky,light}=frame(script,t);
  const cue=script.cues[index];
  const box=(x,y,w,h,color,r=0)=>{
    c.fillStyle=color; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
  };
  const dot=(x,y,r,color)=>{
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  };
  const line=(color,width,...pts)=>{
    c.strokeStyle=color; c.lineWidth=width; c.beginPath();
    for (const [x,y] of pts) c.lineTo(x,y);
    c.stroke();
  };
  c.save();
  c.scale(c.canvas.width/1280,c.canvas.height/720);
  c.lineCap='round'; c.lineJoin='round';
  const gradient=c.createLinearGradient(0,0,0,640);
  gradient.addColorStop(0,'#080e29'); gradient.addColorStop(.7,'#365583'); gradient.addColorStop(1,'#cc817d');
  box(0,0,1280,720,gradient);
  for(let i=0;i<155;i++){
    c.globalAlpha=.6+.34*Math.sin(time*1.2+i);
    dot((i*379)%1280,(i*i*31+sky*140)%530,1+i%3*.48,'#fff5ce');
  }
  c.globalAlpha=1;
  c.shadowColor='#ffe8a8'; c.shadowBlur=34;
  dot(952,182,55,'#ffebbb'); c.shadowBlur=0;
  for(let j=0;j<3;j++){
    for(let i=0;i<28;i++){
      const x=i*54-20, y=350+70*j+Math.sin(31*i+j)*48+sky*50;
      box(x,y,56,400,['#314465','#1c3050','#101b34'][j]);
      for(let n=0;n<7;n++) if((n+i+j)%3)
        box(x+10+20*(n%2),y+14+24*Math.floor(n/2),6,10,'#ffc89188');
    }
  }
  box(0,0,1280,720,'rgba(255,166,101,'+light*.52+')');
  c.save();
  c.globalAlpha=1-sky;
  // A window cut into the wall, with an open view of the city.
  const wall='#16223c';
  box(0,0,788,720,wall); box(1140,0,140,720,wall);
  box(784,0,358,80,wall); box(784,414,358,320,wall);
  box(773,410,382,15,'#587294',4); box(862,80,9,332,wall);
  box(788,275,352,9,wall);
  box(0,528,1280,192,'#0a1329');
  box(214,361,35,194,'#855967',12);
  box(233,460,660,58,'#493950',9);
  for(const x of [251,845]) box(x,510,24,43,'#493950');
  box(240,434,656,40,'#92a7c6',18);
  box(262,408,155,35,'#c4d2df',24);
  box(1000,482,133,70,'#433249',8);
  box(1056,436,8,48,'#c29272'); box(1022,429,77,25,'#f6bf87',9);
  c.restore();

  function human(color,ghost) {
    c.save();
    c.translate(550+ghost*sky*105,399-ghost*(rise*172-turn*68+sky*27+rise*5*Math.sin(time*1.6)));
    c.rotate(ghost*(turn*1.14-sky*.14));
    if(ghost){c.shadowColor='#5df5ee'; c.shadowBlur=25;}
    const breath=3*Math.sin(time*1.75);
    dot(-211,-16,32,color);
    line(color,23,[-193,-13],[-150,-5]);
    line(color,57,[-151,-4+breath],[-12,5]);
    line(color,34,[-22,4],[87,-5-ghost*turn*46],[220,14+ghost*turn*28]);
    line(color,25,[217,15+ghost*turn*28],[224,-10+ghost*turn*28]);
    line(color,18,[-150,-10+breath],[-74,-21+ghost*turn*57],[7,-13+ghost*turn*94]);
    c.save();
    c.translate(-211,-16);
    if(ghost) c.rotate(turn*1.39);
    dot(3,-23,4,ghost?'#214059':'#7489a6');
    c.restore();
    c.restore();
  }
  c.globalAlpha=1-sky;
  human('#0a1125',0);
  c.globalAlpha=glow*.88;
  if(glow) human('#94fff2',1);
  c.globalAlpha=1;
  box(0,578,1280,142,'#080f21');
  c.fillStyle='#85e9d9'; c.font='bold 17px Arial';
  c.fillText('VISLUMBRE     /     '+String(index+1).padStart(2,'0')+'     '+cue.label.toUpperCase(),55,612);
  c.fillStyle='#fffaf0'; c.font='27px Georgia';
  let row='', y=652;
  for(const word of cue.text.split(' ')){
    if(c.measureText(row+word).width>1160){ c.fillText(row,55,y); row=''; y+=35; }
    row+=word+' ';
  }
  c.fillText(row,55,y);
  box(0,716,1280*time/script.duration,4,'#84ead6');
  c.restore();
  return index;
}
