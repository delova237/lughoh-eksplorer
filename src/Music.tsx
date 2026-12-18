import { useEffect, useRef, useState } from 'react'
// Musik adventure ceria ±132 BPM: bass, arpeggio, kick & hi-hat lembut (C–G–Am–F)
const CH=[{r:130.81,m:0},{r:196,m:0},{r:220,m:1},{r:174.61,m:0}]
const ARP=[0,1,2,3,2,1,2,3],MEL=[7,-1,9,-1,12,-1,9,7]
export function MusicControl(){
 const [vol,setVol]=useState(()=>{try{return Number(localStorage.getItem('lg-vol')??45)}catch{return 45}})
 const [on,setOn]=useState(()=>{try{return localStorage.getItem('lg-music')!=='off'}catch{return true}})
 const ctx=useRef<AudioContext|null>(null),master=useRef<GainNode|null>(null),timer=useRef(0),next=useRef(0),step=useRef(0)
 const level=on?Math.pow(vol/100,1.5)*.22:0
 const tone=(c:AudioContext,out:AudioNode,f:number,t:number,d:number,g:number,type:OscillatorType)=>{const o=c.createOscillator(),e=c.createGain();o.type=type;o.frequency.value=f;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.012);e.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(e);e.connect(out);o.start(t);o.stop(t+d+.02)}
 const noise=(c:AudioContext,out:AudioNode,t:number,d:number,g:number,hp:number)=>{const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter(),e=c.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(e);e.connect(out);s.start(t)}
 const play=(c:AudioContext,out:AudioNode,s:number,t:number,len:number)=>{const bar=Math.floor(s/8)%4,i=s%8,ch=CH[bar],semis=ch.m?[0,3,7,12]:[0,4,7,12],fq=(n:number,o=2)=>ch.r*o*Math.pow(2,n/12)
  if(i%2===0)tone(c,out,ch.r*(i===4?1.5:1),t,len*1.6,.5,'triangle')
  tone(c,out,fq(semis[ARP[i]%4]),t,len*.9,.16,'sine');if(MEL[i]>=0)tone(c,out,fq(MEL[i]+(ch.m&&MEL[i]===9?0:0),4),t,len*1.5,.1,'triangle')
  if(i===0||i===4){const o=c.createOscillator(),e=c.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);e.gain.setValueAtTime(.7,t);e.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(e);e.connect(out);o.start(t);o.stop(t+.18)}
  if(i===2||i===6)noise(c,out,t,.09,.18,1800);if(i%2===1)noise(c,out,t,.04,.07,6000)}
 const start=()=>{if(ctx.current)return;try{const C=window.AudioContext||(window as any).webkitAudioContext,c=new C(),m=c.createGain(),lp=c.createBiquadFilter(),comp=c.createDynamicsCompressor();m.gain.value=level;lp.type='lowpass';lp.frequency.value=3800;m.connect(lp);lp.connect(comp);comp.connect(c.destination);ctx.current=c;master.current=m
  const len=60/132/2;next.current=c.currentTime+.1;step.current=0
  timer.current=window.setInterval(()=>{while(next.current<c.currentTime+.25){play(c,m,step.current,next.current,len);next.current+=len;step.current=(step.current+1)%32}},40)}catch{}}
 useEffect(()=>{if(master.current)master.current.gain.value=level;try{localStorage.setItem('lg-vol',String(vol));localStorage.setItem('lg-music',on?'on':'off')}catch{}},[vol,on])
 useEffect(()=>{const first=()=>{if(on)start()};window.addEventListener('pointerdown',first,{once:true});return()=>window.removeEventListener('pointerdown',first)},[])
 useEffect(()=>()=>{clearInterval(timer.current);void ctx.current?.close();ctx.current=null;master.current=null},[])
 const toggle=()=>{const n=!on;setOn(n);if(n)start()}
 return <div className="lg-music" role="group" aria-label="Musik latar"><button onClick={toggle} aria-label={on?'Matikan musik':'Nyalakan musik'} title={on?'Mute':'Play'}>{on&&vol>0?'🔊':'🔇'}</button><input type="range" min={0} max={100} value={vol} onChange={e=>setVol(Number(e.target.value))} aria-label="Volume musik"/><b>{on?vol:0}%</b></div>}
