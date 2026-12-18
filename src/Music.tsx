import { useEffect, useRef, useState } from 'react'
const NOTES=[262,294,330,392,440,523,588]
export function MusicControl(){
 const [vol,setVol]=useState(()=>{try{return Number(localStorage.getItem('lg-vol')??45)}catch{return 45}})
 const [on,setOn]=useState(()=>{try{return localStorage.getItem('lg-music')!=='off'}catch{return true}})
 const [started,setStarted]=useState(false)
 const ctx=useRef<AudioContext|null>(null),gain=useRef<GainNode|null>(null),timer=useRef(0),idx=useRef(2)
 const level=on?vol/100*.14:0
 const start=()=>{if(ctx.current)return;try{const C=window.AudioContext||(window as any).webkitAudioContext,c=new C(),g=c.createGain();g.gain.value=level;g.connect(c.destination);ctx.current=c;gain.current=g
  const tick=()=>{const t=c.currentTime,o=c.createOscillator(),e=c.createGain();idx.current=Math.max(0,Math.min(NOTES.length-1,idx.current+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));o.type='triangle';o.frequency.value=NOTES[idx.current];e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.8,t+.05);e.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(e);e.connect(g);o.start(t);o.stop(t+1)}
  tick();timer.current=window.setInterval(tick,520);setStarted(true)}catch{}}
 useEffect(()=>{if(gain.current)gain.current.gain.value=level;try{localStorage.setItem('lg-vol',String(vol));localStorage.setItem('lg-music',on?'on':'off')}catch{}},[vol,on])
 useEffect(()=>{const first=()=>{if(on)start()};window.addEventListener('pointerdown',first,{once:true});return()=>{window.removeEventListener('pointerdown',first);}},[])
 useEffect(()=>()=>{clearInterval(timer.current);void ctx.current?.close();ctx.current=null},[])
 const toggle=()=>{const n=!on;setOn(n);if(n)start()}
 return <div className="lg-music" role="group" aria-label="Musik latar"><button onClick={toggle} aria-label={on?'Matikan musik':'Nyalakan musik'}>{on&&vol>0?'🔊':'🔇'}</button><span className="lg-music-title">Musik Petualangan {on&&started?'🎵':''}</span><input type="range" min={0} max={100} value={vol} onChange={e=>setVol(Number(e.target.value))} aria-label="Volume musik"/><b>{on?vol:0}%</b></div>}
