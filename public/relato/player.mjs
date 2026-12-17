import {validate} from './timeline.mjs';
import {draw} from './scene.mjs';

const $=s=>document.querySelector(s);
const status=msg=>$('#status').textContent=msg;
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const canvas=$('canvas'), ctx=canvas.getContext('2d');
const voice=$('#voice'), seek=$('#seek'), play=$('#play'), file=$('#file');
const speech=window.speechSynthesis;
const canRecord=window.MediaRecorder?.isTypeSupported('video/webm') && canvas.captureStream && window.AudioContext;

async function init(){
  const script=validate(await (await fetch('./guion.json')).json());
  $('#title').textContent=script.title;
  seek.max=script.duration;
  let t=0, start=0, running=false, last=-1, raf=0, audio=null, recording=null;
  let context, source, destination;
  const buttons=script.cues.map((cue,i)=>{
    const b=document.createElement('button');
    b.textContent=String(i+1).padStart(2,'0')+' · '+cue.label;
    b.onclick=()=>jump(cue.at);
    $('nav').append(b);
    return b;
  });
  const duration=()=>audio?.duration || script.duration;
  function paint(){
    const i=draw(ctx,script,t);
    seek.value=t;
    $('time').textContent=clock(t/script.duration*duration())+' / '+clock(duration());
    if(i===last) return;
    last=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
    if(running && !audio && voice.checked && speech && t<script.duration){
      speech.cancel();
      const u=new SpeechSynthesisUtterance(script.cues[i].text);
      u.lang='es-AR';
      u.voice=speech.getVoices().find(v=>v.lang.toLowerCase()==='es-ar') ||
        speech.getVoices().find(v=>v.lang.startsWith('es')) || null;
      u.onerror=e=>{
        if(!['interrupted','canceled'].includes(e.error)) status('Voz no disponible. Podés seguir con subtítulos o cargar un audio.');
      };
      speech.speak(u);
    }
  }
  function stop(){
    cancelAnimationFrame(raf);
    running=false;
    play.textContent='▶ Reproducir';
    audio?.pause();
    speech?.cancel();
  }
  function tick(){
    if(!running) return;
    t=audio ? audio.currentTime/audio.duration*script.duration :
      Math.min(script.duration,(performance.now()-start)/1000);
    paint();
    if(t>=script.duration || audio?.ended){
      stop();
      if(recording?.state==='recording') recording.stop();
    } else raf=requestAnimationFrame(tick);
  }
  function jump(pos){
    t=pos;
    speech?.cancel();
    last=-1;
    if(audio) audio.currentTime=t/script.duration*audio.duration;
    start=performance.now()-t*1000;
    paint();
  }
  async function begin(){
    if(t>=script.duration) jump(0);
    start=performance.now()-t*1000;
    last=-1;
    running=true;
    play.textContent='Ⅱ Pausar';
    try{
      if(context) await context.resume();
      if(audio) await audio.play();
      cancelAnimationFrame(raf);
      tick();
    }catch(e){
      if(e.name==='AbortError' && !running) return;
      stop();
      if(recording) abortExport();
      status('No se pudo reproducir el audio. Revisá el formato.');
    }
  }
  play.onclick=()=>running?stop():begin();
  $('#reset').onclick=()=>{stop();jump(0);};
  seek.oninput=()=>jump(Number(seek.value));
  voice.onchange=()=>jump(t);
  function resetAudio(){
    stop();
    source?.disconnect();
    source=null;
    if(audio) URL.revokeObjectURL(audio.src);
    audio=null;
    play.disabled=false;
    voice.disabled=!speech;
    voice.checked=!!speech;
    $('#export').disabled=true;
    jump(0);
    status('Voz aproximada por fragmento. Al retomar, la voz repite el fragmento actual.');
  }
  $('#clear').onclick=()=>{file.value=''; resetAudio();};
  file.onchange=()=>{
    const f=file.files[0];
    if(!f) return;
    resetAudio();
    const clip=new Audio(URL.createObjectURL(f));
    audio=clip;
    voice.checked=false;
    voice.disabled=true;
    play.disabled=true;
    status('Leyendo audio…');
    clip.onloadedmetadata=()=>{
      if(audio!==clip) return;
      if(!Number.isFinite(clip.duration) || clip.duration<=0) return clip.onerror();
      play.disabled=false;
      $('#export').disabled=!canRecord;
      jump(0);
      status(f.name+(canRecord?' · Listo para reproducir o exportar.':' · Exportación WebM no compatible con este navegador.'));
    };
    clip.onerror=()=>{
      if(audio!==clip) return;
      if(recording) abortExport();
      resetAudio();
      status('El archivo no contiene audio reproducible.');
    };
  };
  function lock(on){
    for(const el of document.querySelectorAll('button,input')) el.disabled=on;
    voice.disabled=!!audio || !speech;
    $('#export').disabled=!audio || !canRecord;
    $('#export').textContent=on?'Cancelar exportación':'Exportar WebM';
  }
  function abortExport(){
    if(!recording) return;
    const rec=recording;
    recording=null;
    stop();
    if(rec.state!=='inactive') rec.stop();
    lock(false);
    status('Exportación cancelada.');
  }
  $('#export').onclick=async()=>{
    if(recording) return abortExport();
    stop();
    jump(0);
    let stream;
    try{
      context ??= new AudioContext();
      destination ??= context.createMediaStreamDestination();
      if(!source){
        source=context.createMediaElementSource(audio);
        source.connect(context.destination);
        source.connect(destination);
      }
      stream=canvas.captureStream(30);
      stream.addTrack(destination.stream.getAudioTracks()[0].clone());
      const rec=new MediaRecorder(stream,{mimeType:'video/webm'});
      const chunks=[];
      rec.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
      rec.onerror=()=>{if(recording===rec) abortExport();};
      rec.onstop=()=>{
        stream.getTracks().forEach(tr=>tr.stop());
        if(recording!==rec) return;
        recording=null;
        lock(false);
        if(!chunks.length) return status('La grabación quedó vacía.');
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));
        link.download='vislumbre.webm';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
        status('Exportación terminada. Revisá la descarga.');
      };
      recording=rec;
      lock(true);
      rec.start(1000);
      status('Exportando en tiempo real. Mantené visible la pestaña.');
      await begin();
    }catch{
      stream?.getTracks().forEach(tr=>tr.stop());
      abortExport();
      status('No se pudo iniciar la exportación en este navegador.');
    }
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && recording) abortExport();
  });
  window.addEventListener('pagehide',()=>{stop();abortExport();});
  resetAudio();
}
init().catch(e=>status(e.message));
