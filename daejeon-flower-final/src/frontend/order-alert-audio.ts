// Autoplay may stay suspended until the next user gesture.
export const ORDER_ALERT_REPEAT_MS=2500;
export const ORDER_ALERT_MAX_GAIN=.85;
// Use the normal login gesture before the async admin session mounts.
// No sound is played here and credentials are never read.
let prepared:AudioContext|null=null;
export async function unlockOrderAlertAudio(): Promise<void> {
 const Audio=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
 if(!Audio)throw Error('이 브라우저는 알림음을 지원하지 않습니다.');
 if(!prepared||prepared.state==='closed'){
  const ctx=new Audio();
  prepared=ctx;
  // Discard unused contexts if login fails or the account has no alert panel.
  setTimeout(()=>{if(prepared===ctx){prepared=null;void ctx.close().catch(()=>{})}},30000);
 }
 const ctx=prepared;
 if(ctx.state!=='running')await ctx.resume();
}
export function orderAlertAudio(){
 let context:AudioContext|null=null,gain:GainNode|null=null,volume=1;
 const tones:OscillatorNode[]=[];
 const stop=()=>{for(const o of tones.splice(0)){try{o.stop()}catch{}}};
 return {
  running(){return context?.state==="running"},
  async start(){
   const Audio=(window as any).AudioContext||(window as any).webkitAudioContext;
   if(!Audio)throw Error('이 브라우저는 알림음을 지원하지 않습니다.');
   if(context?.state==="closed"){context=null;gain=null}
   if(!context&&prepared){context=prepared;prepared=null}
   context??=new Audio();
   if(!gain){gain=context!.createGain();gain.connect(context!.destination)}
   const current=context!;
   if(current.state!=='running'){
    let timer:ReturnType<typeof setTimeout>|undefined;
    await Promise.race([current.resume(),new Promise<void>(resolve=>{timer=setTimeout(resolve,1200)})]).finally(()=>clearTimeout(timer));
   }
   if(context!==current) return;
   if(context!.state!=='running')throw Error('브라우저에서 화면 알림음 재생을 제한하고 있어요.');
   gain.gain.value=volume*ORDER_ALERT_MAX_GAIN;
  },
  volume(value:number){volume=Math.min(1,Math.max(0,value));if(gain)gain.gain.value=volume*ORDER_ALERT_MAX_GAIN},
  play(){
   if(!context||context.state!=='running'||!gain)throw Error('화면 알림음이 중단되어 자동으로 복구 중입니다.');
   // A repeated sound test replaces the prior chime instead of stacking loud tones.
   stop();
   for(const [i,f]of [784,988,1175].entries()){
    const o=context.createOscillator(),envelope=context.createGain(),at=context.currentTime+i*.22;
    o.type='sine';o.frequency.value=f;
    envelope.gain.setValueAtTime(0,at);
    envelope.gain.linearRampToValueAtTime(.65,at+.025);
    envelope.gain.exponentialRampToValueAtTime(.001,at+.38);
    o.connect(envelope);envelope.connect(gain);tones.push(o);
    o.onended=()=>{o.disconnect();envelope.disconnect();const n=tones.indexOf(o);if(n>=0)tones.splice(n,1)};
    o.start(at);o.stop(at+.4);
   }
  },
  stop,
  close(){stop();context?.close().catch(()=>{});context=null;gain=null}
 };
}
