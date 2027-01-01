let ctx,bus,wind,score
export function soundOn(){
 if(ctx){ctx.resume();return}
 score=new Audio('./score.mp3');score.loop=true;score.volume=.11;score.play().catch(()=>{})
 ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)
 wind=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 let a=wind.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 for(let [freq,level] of [[260,.23],[4900,.012]]){
 let n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 n.buffer=wind;n.loop=true;f.frequency.value=freq;g.gain.value=level
 n.connect(f).connect(g).connect(bus);n.start()
 }
}
export function mix(volume,paused,alert){
 if(!bus)return
 bus.gain.value=paused?0:volume/100
 score.volume+=(bus.gain.value*(alert?.74:.38)-score.volume)*.09
 score.playbackRate=alert?1.08:1
}
export function fx(freq,time,gain=.35,pan=0,noise=true){
 if(!bus)return
 const src=noise?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter(),p=ctx.createStereoPanner()
 if(noise)src.buffer=wind
 else src.frequency.value=freq
 p.pan.value=Math.max(-1,Math.min(1,pan));f.frequency.value=freq*1.4
 g.gain.value=gain;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+time)
 src.connect(f).connect(g).connect(p).connect(bus);src.start();src.stop(ctx.currentTime+time)
}