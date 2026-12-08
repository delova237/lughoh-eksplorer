import { useEffect, useMemo, useRef, useState } from 'react'
import './newgames.css'
type P={level:number;onWin:(score:number)=>void;unlocked?:number}
const strip=(s:string)=>s.replace(/[\u064B-\u065F\u0670]/g,'')
const rnd=(seed:number)=>()=>{seed|=0;seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
const shuf=<T,>(a:T[],seed:number):T[]=>{const r=rnd(seed),b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const fx=(good:boolean)=>{try{const C=window.AudioContext||(window as any).webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=good?780:180;g.gain.setValueAtTime(.06,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.18);o.start();o.stop(c.currentTime+.19);o.onended=()=>{void c.close()}}catch{}}
const say=(t:string)=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}

type Obj=[string,string,string,string]
const ZONES:{name:string;emoji:string;lvl:string;bg:string;decor:string[];items:Obj[]}[]=[
{name:'Rumah',emoji:'🏠',lvl:'EASY',bg:'#d8f3dc,#b7e4c7',decor:['🌷','🪴','🌼','🌿','🪑','🌻'],items:[['بَابٌ','bābun','Pintu','🚪'],['نَافِذَةٌ','nāfidzatun','Jendela','🪟'],['سَرِيرٌ','sarīrun','Tempat tidur','🛏️'],['مِفْتَاحٌ','miftāhun','Kunci','🔑'],['مِصْبَاحٌ','mishbāhun','Lampu','💡']]},
{name:'Sekolah',emoji:'🏫',lvl:'EASY',bg:'#d0ebff,#a5d8ff',decor:['🌳','⚽','🚲','🌼','🌿','🪧'],items:[['كِتَابٌ','kitābun','Buku','📖'],['قَلَمٌ','qalamun','Pulpen','🖊️'],['سَبُّورَةٌ','sabbūratun','Papan tulis','📋'],['حَقِيبَةٌ','haqībatun','Tas','🎒'],['مَكْتَبَةٌ','maktabatun','Perpustakaan','📚']]},
{name:'Pasar',emoji:'🏪',lvl:'MEDIUM',bg:'#fff3bf,#ffe08a',decor:['🧺','🛒','🌽','🥕','🌿','🎈'],items:[['تُفَّاحَةٌ','tuffāhatun','Apel','🍎'],['خُبْزٌ','khubzun','Roti','🍞'],['سَمَكٌ','samakun','Ikan','🐟'],['لَبَنٌ','labanun','Susu','🥛'],['مَوْزَةٌ','mawzatun','Pisang','🍌'],['بَيْضَةٌ','baydhatun','Telur','🥚']]},
{name:'Rumah Sakit',emoji:'🏥',lvl:'MEDIUM',bg:'#ffe3ec,#fcc2d7',decor:['🌷','➕','🪴','🌸','🌿','🛋️'],items:[['طَبِيبٌ','thabībun','Dokter','🧑‍⚕️'],['مُمَرِّضَةٌ','mumarridhatun','Perawat','💉'],['دَوَاءٌ','dawā’un','Obat','💊'],['إِسْعَافٌ','is‘āfun','Ambulans','🚑'],['مَرِيضٌ','marīdhun','Orang sakit','🤒'],['مُسْتَشْفًى','mustasyfan','Rumah sakit','🏥']]},
{name:'Masjid & Taman',emoji:'🕌',lvl:'HARD',bg:'#e5dbff,#d0bfff',decor:['🌴','🌺','🌿','🪻','🌳','🍃'],items:[['مَسْجِدٌ','masjidun','Masjid','🕌'],['شَجَرَةٌ','syajaratun','Pohon','🌳'],['زَهْرَةٌ','zahratun','Bunga','🌸'],['طَائِرٌ','thā’irun','Burung','🐦'],['مَاءٌ','mā’un','Air','💧'],['كُرَةٌ','kuratun','Bola','⚽']]}]

export function LapanganGame({level,onWin,unlocked=1}:P){
 const z=ZONES[Math.max(0,Math.min(4,level-1))]
 const pos=useMemo(()=>{const r=rnd(level*977);return z.items.map((_,i)=>({x:12+((i%3)*30)+r()*14,y:20+Math.floor(i/3)*38+r()*16}))},[level])
 const decor=useMemo(()=>{const r=rnd(level*31);return z.decor.map(d=>({d,x:4+r()*90,y:6+r()*86}))},[level])
 const [pl,setPl]=useState({x:50,y:88}),[got,setGot]=useState<number[]>([]),[card,setCard]=useState<number|null>(null),[done,setDone]=useState(false)
 const keys=useRef<Record<string,boolean>>({}),joy=useRef({x:0,y:0}),pRef=useRef(pl),gotRef=useRef(got),cardRef=useRef(card)
 const [knob,setKnob]=useState({x:0,y:0});pRef.current=pl;gotRef.current=got;cardRef.current=card
 const near=(i:number,d:number)=>Math.hypot(pRef.current.x-pos[i].x,(pRef.current.y-pos[i].y)*.62)<d
 const collect=(i:number)=>{if(gotRef.current.includes(i))return;const n=[...gotRef.current,i];setGot(n);setCard(i);fx(true);say(strip(z.items[i][0]))}
 const action=()=>{const i=z.items.findIndex((_,k)=>!gotRef.current.includes(k)&&near(k,13));if(i>=0)collect(i)}
 useEffect(()=>{const dn=(e:KeyboardEvent)=>{if(e.key.startsWith('Arrow')){e.preventDefault();keys.current[e.key]=true}else if(e.key===' '||e.key==='Enter'){e.preventDefault();action()}};const up=(e:KeyboardEvent)=>{keys.current[e.key]=false}
  window.addEventListener('keydown',dn);window.addEventListener('keyup',up);let last=performance.now(),raf=0
  const loop=(t:number)=>{const dt=Math.min(40,t-last)/16;last=t;if(cardRef.current===null){const k=keys.current;let dx=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0)+joy.current.x,dy=(k.ArrowDown?1:0)-(k.ArrowUp?1:0)+joy.current.y;const m=Math.hypot(dx,dy);if(m>.05){if(m>1){dx/=m;dy/=m}const p=pRef.current,nx=Math.max(3,Math.min(97,p.x+dx*.42*dt)),ny=Math.max(8,Math.min(94,p.y+dy*.6*dt));pRef.current={x:nx,y:ny};setPl({x:nx,y:ny});const i=z.items.findIndex((_,j)=>!gotRef.current.includes(j)&&near(j,5.5));if(i>=0)collect(i)}}raf=requestAnimationFrame(loop)}
  raf=requestAnimationFrame(loop);return()=>{window.removeEventListener('keydown',dn);window.removeEventListener('keyup',up);cancelAnimationFrame(raf)}},[level])
 const moveJoy=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-r.left-R,dy=e.clientY-r.top-R;const m=Math.hypot(dx,dy),c=Math.min(m,R*.6);if(m>0){dx=dx/m*c;dy=dy/m*c}setKnob({x:dx,y:dy});joy.current={x:dx/(R*.6),y:dy/(R*.6)}}
 const endJoy=()=>{joy.current={x:0,y:0};setKnob({x:0,y:0})}
 const closeCard=()=>{setCard(null);if(gotRef.current.length===z.items.length)setDone(true)}
 const [c1,c2]=z.bg.split(',')
 if(done)return <div className="ng-wrap"><div className="ng-summary"><h2>🎉 Bilik {z.name} selesai!</h2><p className="ng-big">{z.items.length}/{z.items.length} mufradat terkumpul</p><div className="ng-sumlist">{z.items.map(o=><div key={o[0]}><span>{o[3]}</span><b dir="rtl">{o[0]}</b><small>{o[2]}</small></div>)}</div><p className="ng-big">+20 XP • bilik berikutnya terbuka 🔓</p><button className="ng-btn" onClick={()=>onWin(z.items.length*100)}>Lanjut ➜</button></div></div>
 const ci=card!==null?z.items[card]:null
 return <div className="ng-wrap"><div className="ng-top"><div className="ng-zones">{ZONES.map((q,i)=><span key={q.name} className={i===level-1?'on':''}>{i+1>Math.max(unlocked,level)?'🔒':q.emoji} {q.name}</span>)}</div><div className="ng-prog">{z.emoji} {z.name} • <b>{got.length}/{z.items.length} mufradat</b></div></div>
  <div className="ng-arena" style={{background:`radial-gradient(circle at 30% 20%,${c1},${c2})`}}><div className="ng-banner">{z.emoji} {z.name} <small>{z.lvl}</small></div><div className="ng-path"/>
   {decor.map((d,i)=><i key={i} className="ng-decor" style={{left:`${d.x}%`,top:`${d.y}%`}}>{d.d}</i>)}
   {z.items.map((o,i)=><button key={i} className={`ng-obj ${got.includes(i)?'got':''}`} style={{left:`${pos[i].x}%`,top:`${pos[i].y}%`}} onClick={()=>near(i,13)&&collect(i)} aria-label={o[2]}>{got.includes(i)?'✅':o[3]}</button>)}
   <div className="ng-hero" style={{left:`${pl.x}%`,top:`${pl.y}%`}}>🧒</div></div>
  <div className="ng-controls"><div className="ng-joy" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);moveJoy(e)}} onPointerMove={e=>{if(e.buttons)moveJoy(e)}} onPointerUp={endJoy} onPointerCancel={endJoy}><div className="ng-knob" style={{transform:`translate(${knob.x}px,${knob.y}px)`}}/></div><p>⌨️ Tombol panah untuk berjalan • Spasi/Enter atau tombol aksi untuk mengambil benda terdekat</p><button className="ng-btn" onClick={action}>✋ AKSI</button></div>
  {ci&&<div className="ng-overlay"><div className="ng-card"><div className="ng-cardemoji">{ci[3]}</div><div className="ng-ar" dir="rtl">{ci[0]}</div><div className="ng-rd">{ci[1]} = <b>{ci[2]}</b></div><div className="ng-ex" dir="rtl">{strip(ci[0]).endsWith('ة')?'هٰذِهِ':'هٰذَا'} {ci[0].replace(/[ٌٍَ]$/,'')}.</div><small>Contoh: Ini {ci[2].toLowerCase()}.</small><button className="ng-btn" onClick={()=>say(strip(ci[0]))}>🔊 Dengar</button><button className="ng-btn ok" onClick={closeCard}>Lanjut ({got.length}/{z.items.length})</button></div></div>}</div>}

const ROOMS=[{n:'Perpustakaan',bg:'#f6e7c8,#e0c28a',o:['📚','🕰️','🪟','🖼️'],pos:[[10,38],[30,12],[52,30],[34,58]]},{n:'Dapur',bg:'#e3f2fd,#bbdefb',o:['🍳','🧊','🍎','🥣'],pos:[[12,50],[34,16],[54,50],[30,64]]},{n:'Ruang Kelas',bg:'#e8f5e9,#c8e6c9',o:['📋','🎒','🌐','🔔'],pos:[[10,20],[34,60],[50,22],[22,48]]},{n:'Kamar Tidur',bg:'#f3e5f5,#e1bee7',o:['🛏️','🧸','🪞','⏰'],pos:[[10,56],[44,60],[30,16],[54,28]]},{n:'Laboratorium',bg:'#e0f7fa,#b2ebf2',o:['🔬','🧪','🌡️','💡'],pos:[[12,24],[32,56],[52,30],[22,66]]}]
const POOL:[string,string][]=[['كِتَابٌ','Buku'],['قَلَمٌ','Pulpen'],['مَدْرَسَةٌ','Sekolah'],['مُعَلِّمٌ','Guru'],['بَيْتٌ','Rumah'],['مَسْجِدٌ','Masjid'],['بَابٌ','Pintu'],['نَافِذَةٌ','Jendela'],['حَدِيقَةٌ','Taman'],['سَيَّارَةٌ','Mobil'],['كَبِيرٌ','Besar'],['صَغِيرٌ','Kecil'],['جَمِيلٌ','Indah'],['قَرِيبٌ','Dekat'],['بَعِيدٌ','Jauh'],['أَمَامَ','Di depan'],['خَلْفَ','Di belakang'],['فَوْقَ','Di atas'],['تَحْتَ','Di bawah'],['طَبِيبٌ','Dokter']]
const GRAM:[string,string][]=[['فَاعِلٌ','Pelaku pekerjaan'],['مَفْعُولٌ بِهِ','Objek pekerjaan'],['مُبْتَدَأٌ','Pokok pembicaraan'],['خَبَرٌ','Informasi tentang mubtada'],['نَعْتٌ','Kata sifat'],['فِعْلٌ مَاضٍ','Kata kerja lampau'],['مَجْرُورٌ','I’rab jar']]
export function EscapeGame({level,onWin}:P){
 const room=ROOMS[(level-1)%5],total=240-Math.floor((level-1)/5)*30
 const [run,setRun]=useState(0)
 const qs=useMemo(()=>{const pool=level>10?[...POOL,...GRAM]:POOL,pick=shuf(pool,level*13+run*0).slice(0,4),digs=shuf([1,2,3,4,5,6,7,8,9],level*7).slice(0,4);return pick.map((p,i)=>{const rev=i%2===1,wrong=shuf(pool.filter(x=>x[0]!==p[0]),level*5+i).slice(0,3),opts=shuf([p,...wrong],level+i*3);return{q:rev?p[1]:p[0],rev,ans:p,opts,digit:digs[i]}})},[level,run])
 const [open,setOpen]=useState<number|null>(null),[solved,setSolved]=useState<number[]>([]),[time,setTime]=useState(total),[hints,setHints]=useState(3),[elim,setElim]=useState<string[]>([]),[nudge,setNudge]=useState<number|null>(null),[input,setInput]=useState(''),[msg,setMsg]=useState('Periksa 4 benda di ruangan untuk mendapat kode pintu!'),[shake,setShake]=useState(false),[won,setWon]=useState(false)
 useEffect(()=>{if(won||time<=0)return;const t=setTimeout(()=>setTime(v=>v-1),1000);return()=>clearTimeout(t)},[time,won])
 const retry=()=>{setRun(r=>r+1);setOpen(null);setSolved([]);setTime(total);setHints(3);setElim([]);setInput('');setWon(false);setMsg('Coba lagi!')}
 const hint=()=>{if(hints<=0)return;setHints(h=>h-1);setTime(t=>Math.max(1,t-15));if(open!==null){const q=qs[open],w=q.opts.find(o=>o[0]!==q.ans[0]&&!elim.includes(o[0]));if(w)setElim(e=>[...e,w[0]])}else{const n=qs.findIndex((_,i)=>!solved.includes(i));setNudge(n);setMsg(`Petunjuk: periksa benda bernomor ${n+1}! (−15 detik)`);setTimeout(()=>setNudge(null),2500)}}
 const answer=(o:[string,string])=>{const q=qs[open!];if(o[0]===q.ans[0]){fx(true);setSolved(s=>[...s,open!]);setMsg(`Benar! Digit petunjuk ${open!+1} = ${q.digit}`);setOpen(null);setElim([])}else{fx(false);setTime(t=>Math.max(1,t-5));setMsg('Kurang tepat, waktu −5 detik.')}}
 const code=qs.map(q=>q.digit).join(''),ready=solved.length===4
 const press=(d:string)=>{const n=(input+d).slice(0,4);setInput(n);if(n.length===4){if(n===code&&ready){fx(true);setWon(true);setMsg('🔓 Pintu terbuka!');setTimeout(()=>onWin(100+time),1200)}else{fx(false);setShake(true);setInput('');setMsg(ready?'Kode salah, cek urutan digit 1-4.':'Kumpulkan dulu semua digit petunjuk!');setTimeout(()=>setShake(false),400)}}}
 const [c1,c2]=room.bg.split(',')
 if(time<=0&&!won)return <div className="ng-wrap"><div className="ng-summary"><h2>⏰ Waktu habis!</h2><p className="ng-big">Pintu masih terkunci.</p><button className="ng-btn" onClick={retry}>🔁 Coba lagi</button></div></div>
 return <div className="ng-wrap"><div className="ng-top"><div className="ng-prog">🗝️ {room.n}</div><div className={`ng-timer ${time<30?'low':''}`}>⏱ {Math.floor(time/60)}:{String(time%60).padStart(2,'0')}</div><button className="ng-btn" onClick={hint} disabled={hints<=0}>💡 Hint ({hints})</button></div>
  <div className="ng-room" style={{background:`linear-gradient(${c1},${c2} 70%)`}}><div className="ng-floor"/>
   {qs.map((_,i)=><button key={i} className={`ng-clue ${solved.includes(i)?'got':''} ${nudge===i?'nudge':''}`} style={{left:`${room.pos[i][0]}%`,top:`${room.pos[i][1]}%`}} onClick={()=>!solved.includes(i)&&(setOpen(i),setElim([]))}>{solved.includes(i)?'✅':room.o[i]}<em>{i+1}</em></button>)}
   <div className={`ng-door ${won?'open':''} ${shake?'shake':''}`}><div className="ng-codebar">{qs.map((q,i)=><b key={i}>{solved.includes(i)?q.digit:'?'}</b>)}</div><div className="ng-pad">{[1,2,3,4,5,6,7,8,9].map(d=><button key={d} onClick={()=>press(String(d))}>{d}</button>)}<button onClick={()=>setInput('')}>⌫</button></div><div className="ng-input">{input.padEnd(4,'•').split('').join(' ')}</div></div></div>
  <p className="ng-msg">{msg}</p>
  {open!==null&&<div className="ng-overlay"><div className="ng-card"><small>PETUNJUK {open+1} • {qs[open].rev?'Pilih kata Arab untuk arti ini:':'Apa arti kata ini?'}</small><div className={qs[open].rev?'ng-rd':'ng-ar'} dir={qs[open].rev?'ltr':'rtl'}>{qs[open].q}</div><div className="ng-opts">{qs[open].opts.map(o=><button key={o[0]} disabled={elim.includes(o[0])} dir={qs[open].rev?'rtl':'ltr'} className={qs[open].rev?'ar':''} onClick={()=>answer(o)}>{qs[open].rev?o[0]:o[1]}</button>)}</div><button className="ng-btn" onClick={()=>setOpen(null)}>Tutup</button></div></div>}</div>}
