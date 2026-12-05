// Locally generated ambient noise; no recording, network request or microphone.
export function focusGain(volume){return Math.max(0,Math.min(100,Number(volume)||0))/100*0.12}
export function createFocusSound({AudioContextClass=globalThis.AudioContext||globalThis.webkitAudioContext, onStatus=()=>{}}={}){
 let active=null,version=0,volume=25;
 function stop(){
  version++;
  const current=active;active=null;
  if(current){try{current.source?.stop()}catch{};try{Promise.resolve(current.ctx.close()).catch(()=>{})}catch{}}
 }
 function setVolume(value){volume=value;if(active)active.gain.gain.setTargetAtTime(focusGain(volume),active.ctx.currentTime,.04)}
 async function start(kind){
  stop();if(kind==='off')return false;
  if(!['rain','deep','white'].includes(kind)||!AudioContextClass){onStatus('Focus sound is unavailable in this browser.');return false}
  const token=version;let ctx;
  try{
   ctx=new AudioContextClass();
   const gain=ctx.createGain(),source=ctx.createBufferSource();
   active={ctx,gain,source};
   const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*3),ctx.sampleRate);
   const data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   source.buffer=buffer;source.loop=true;
   let tail=source;
   const filter=(type,frequency)=>{const node=ctx.createBiquadFilter();node.type=type;node.frequency.value=frequency;node.Q.value=.5;tail.connect(node);tail=node};
   if(kind==='rain'){filter('highpass',500);filter('lowpass',3500)}
   if(kind==='deep'){filter('highpass',45);filter('lowpass',260)}
   if(kind==='white')filter('lowpass',6500);
   tail.connect(gain);gain.connect(ctx.destination);gain.gain.value=focusGain(volume);
   source.start();
   await ctx.resume();
   if(token!==version)return false;
   if(ctx.state!=='running')throw Error('Audio blocked');
   onStatus('Focus sound playing.');return true;
  }catch{
   if(token===version){stop();if(ctx&&ctx.state!=='closed'){try{await ctx.close()}catch{}}onStatus('Sound could not start. The timer still works.')}
   return false;
  }
 }
 return {start,stop,setVolume};
}
