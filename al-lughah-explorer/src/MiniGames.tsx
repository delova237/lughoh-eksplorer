import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Clock3, RotateCcw, Star, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { getQuestions, type Question } from './data'
import { GameSessionContext, MAX_LIVES, useGameSession, useGameTimers } from './GameSession'
import { SnakeArtwork } from './SnakeArtwork'
import { MusicControl } from './Music'
import { GameArt } from './GameArt'
import './mgtheme.css'

export type GameProgress = {
  unlockedLevel: number
  completedLevels: number[]
  bestScore: number
}
export const MINI_GAME_IDS = ['snakes','match','sentence-builder','world','memory','hunt'] as const
export const createGameProgress = ():GameProgress => ({unlockedLevel:1,completedLevels:[],bestScore:0})
export function normalizeGameProgress(saved:Record<string,GameProgress> | undefined):Record<string,GameProgress>{
 const source=saved||{}, next:Record<string,GameProgress>={}
 for(const id of MINI_GAME_IDS){
  const progress=source[id]||(id==='sentence-builder'?source.blast:undefined)
  if(progress)next[id]=progress
 }
 return next
}
type Props = { mascot:ReactNode; gameProgress:Record<string,GameProgress>; onProgressChange:(id:string,next:GameProgress,reward:number)=>void }
type GameProps = { level:number; onWin:(score:number)=>void; onExit:()=>void; onEnterFullscreen?:()=>void; snakeRoster?:BoardPlayer[]; onSnakeRoster?:(players:BoardPlayer[])=>void }
type Pair = {ar:string;id:string;kind?:string}
type MiniGameId=typeof MINI_GAME_IDS[number]
type GameMeta = {id:MiniGameId;name:string;tag:string;emoji:string;desc:string;color:string;genre:string}

const games:GameMeta[] = [
 {id:'snakes',name:'Ular Tangga Arab',tag:'BOARD ADVENTURE',emoji:'🐍',desc:'Satu papan pastel 10×10 berisi 100 petak. Jawab kuis, lempar dadu 3D, naiki tangga, dan hindari ular.',color:'mint',genre:'Board game'},
 {id:'match',name:'Word Match',tag:'PAIR THE WORDS',emoji:'🧩',desc:'Cocokkan mufradat dan arti. Jawaban salah mengurangi satu nyawa; jawaban benar menambah poin.',color:'lavender',genre:'Puzzle'},
 {id:'sentence-builder',name:'Sentence Builder',tag:'BUILD A SENTENCE',emoji:'🧱',desc:'Susun balok kata Arab berharakat dari kanan ke kiri menjadi kalimat yang tepat.',color:'yellow',genre:'Sentence puzzle'},
 {id:'world',name:'Tebak Gambar',tag:'PICTURE GUESS',emoji:'🖼️',desc:'Gabungkan petunjuk gambar dan tebak kalimat Arab berharakat yang tepat.',color:'green',genre:'Picture quiz'},
 {id:'memory',name:'Memory Cards',tag:'MEMORY MATCH',emoji:'🃏',desc:'Buka kartu dengan flip 3D. Cocokkan mufradat dan pasangan kaidah dengan timer serta batas langkah.',color:'lavender',genre:'Memory puzzle'},
 {id:'hunt',name:'Word Hunt',tag:'WORD SEARCH',emoji:'🔎',desc:'Baca kalimat petunjuk, lalu tarik garis pada kotak huruf untuk membentuk mufradat.',color:'mint',genre:'Word search'},
]

const vocabPairs:Pair[] = [
 {ar:'كِتَابٌ',id:'Buku'},{ar:'قَلَمٌ',id:'Pulpen'},{ar:'مَدْرَسَةٌ',id:'Sekolah'},{ar:'مُعَلِّمٌ',id:'Guru'},
 {ar:'طَالِبٌ',id:'Murid laki-laki'},{ar:'طَالِبَةٌ',id:'Murid perempuan'},{ar:'بَيْتٌ',id:'Rumah'},{ar:'مَسْجِدٌ',id:'Masjid'},
 {ar:'مَكْتَبَةٌ',id:'Perpustakaan'},{ar:'مُدِيرٌ',id:'Kepala sekolah'},{ar:'طَبِيبٌ',id:'Dokter'},{ar:'مُهَنْدِسٌ',id:'Insinyur'},
 {ar:'سَيَّارَةٌ',id:'Mobil'},{ar:'نَافِذَةٌ',id:'Jendela'},{ar:'بَابٌ',id:'Pintu'},{ar:'حَدِيقَةٌ',id:'Taman'},
 {ar:'صَبَاحًا',id:'Pada pagi hari'},{ar:'مَسَاءً',id:'Pada sore hari'},{ar:'أَمَامَ',id:'Di depan'},{ar:'خَلْفَ',id:'Di belakang'},
 {ar:'فَوْقَ',id:'Di atas'},{ar:'تَحْتَ',id:'Di bawah'},{ar:'جَمِيلٌ',id:'Indah'},{ar:'كَبِيرٌ',id:'Besar'},
 {ar:'صَغِيرٌ',id:'Kecil'},{ar:'جَدِيدٌ',id:'Baru'},{ar:'قَرِيبٌ',id:'Dekat'},{ar:'بَعِيدٌ',id:'Jauh'},
 {ar:'طُلَّابٌ',id:'Jamak dari طَالِبٌ'},{ar:'مُعَلِّمُونَ',id:'Jamak dari مُعَلِّمٌ'},
 {ar:'مُعَلِّمَةٌ',id:'Muannats dari مُعَلِّمٌ'},{ar:'طَالِبَتَانِ',id:'Mutsanna muannats dari طَالِبَةٌ'},
 {ar:'مُبْتَدَأٌ',id:'Pokok pembicaraan'},{ar:'خَبَرٌ',id:'Informasi tentang mubtada'},
 {ar:'فَاعِلٌ',id:'Pelaku pekerjaan'},{ar:'مَفْعُولٌ بِهِ',id:'Objek pekerjaan'},
 {ar:'مَرْفُوعٌ',id:'Keadaan i’rab rafa’'},{ar:'مَنْصُوبٌ',id:'Keadaan i’rab nashab'},
 {ar:'مَجْرُورٌ',id:'Keadaan i’rab jar'},{ar:'مَجْزُومٌ',id:'Keadaan i’rab jazm'},
 {ar:'نَعْتٌ',id:'Kata sifat'},{ar:'مَنْعُوتٌ',id:'Kata yang disifati'},
 {ar:'مُضَافٌ',id:'Isim pertama dalam idhafah'},{ar:'مُضَافٌ إِلَيْهِ',id:'Isim kedua dalam idhafah'},
 {ar:'عَطْفٌ',id:'Penghubung unsur'},{ar:'تَوْكِيدٌ',id:'Penegasan unsur'},
 {ar:'بَدَلٌ',id:'Pengganti atau penjelas'},{ar:'ظَرْفُ زَمَانٍ',id:'Keterangan waktu'},
 {ar:'ظَرْفُ مَكَانٍ',id:'Keterangan tempat'},{ar:'فِعْلٌ مَاضٍ',id:'Kata kerja lampau'},
 {ar:'فِعْلٌ مُضَارِعٌ',id:'Kata kerja sedang/akan'},{ar:'فِعْلُ أَمْرٍ',id:'Kata kerja perintah'}
]
const grammarPairs:Pair[] = [
 {ar:'كَانَ وَأَخَوَاتُهَا',id:'Isim Kana marfu’, khabar manshub'},{ar:'إِنَّ وَأَخَوَاتُهَا',id:'Isim Inna manshub, khabar marfu’'},
 {ar:'النَّعْتُ',id:'Mengikuti man’ut dalam empat kesesuaian'},{ar:'الْمَنْعُوتُ',id:'Kata yang diterangkan sifatnya'},
 {ar:'الْفَاعِلُ',id:'Marfu’ sebagai pelaku'},{ar:'الْمَفْعُولُ بِهِ',id:'Manshub sebagai objek'},
 {ar:'الْمُضَافُ إِلَيْهِ',id:'Majrur dalam susunan idhafah'},{ar:'التَّوَابِعُ',id:'Na’t, athaf, taukid, dan badal'}
]
const shuffle = <T,>(items:T[]):T[] => { const a=[...items]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]} return a }
// Every educational level uses a stable seed. Re-entering a level or returning to the home screen
// therefore restores the same questions, answer order, card pairs, and puzzle layout.
const seedHash=(seed:string)=>{let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const seededRandom=(seed:string)=>{let a=seedHash(seed);return ()=>{a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
const seededShuffle=<T,>(items:T[],seed:string):T[]=>{const a=[...items],random=seededRandom(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const levelGroup = (level:number) => Math.min(8,Math.ceil(level*8/20))
const questionFor = (level:number,salt:number):Question => {const chapter=levelGroup(level);const qs=getQuestions(chapter);return qs[(level*5+salt*7+chapter)%qs.length]}
const speakArabic=(text:string)=>{try{if(!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='ar-SA';utter.rate=.82;window.speechSynthesis.speak(utter)}catch{}}
const limitQuestion=(question:Question,count:number,seed='question'):Question=>{const distractors=seededShuffle(question.options.map((_,i)=>i).filter(i=>i!==question.answer),`${seed}-distractors`).slice(0,count-1);const ids=seededShuffle([question.answer,...distractors],`${seed}-order`);return {...question,options:ids.map(i=>question.options[i]),answer:ids.indexOf(question.answer),optionAnalysis:ids.map(i=>question.optionAnalysis[i])}}
const playFx = (kind:'good'|'bad'|'click'|'dice'='click') => {try{const Ctx=window.AudioContext||(window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!Ctx)return;const ctx=new Ctx();const osc=ctx.createOscillator();const gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);const base=kind==='good'?660:kind==='bad'?170:kind==='dice'?300:440;osc.frequency.setValueAtTime(base,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(kind==='good'?990:kind==='bad'?110:kind==='dice'?520:560,ctx.currentTime+.13);gain.gain.setValueAtTime(.07,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16);osc.start();osc.stop(ctx.currentTime+.17);osc.onended=()=>{void ctx.close()}}catch{}}

function QuickQuiz({question,onAnswer,hint,seconds=0,caption='PILIH JAWABAN YANG TEPAT',variant='default'}:{question:Question;onAnswer:(answer:number)=>void;hint?:string;seconds?:number;caption?:string;variant?:'default'|'platform'}){
 const [remaining,setRemaining]=useState(seconds)
 const [locked,setLocked]=useState(false)
 const [selected,setSelected]=useState<number|null>(null)
 const [wrong,setWrong]=useState<number|null>(null)
 const sent=useRef(false)
 useEffect(()=>{setRemaining(seconds);setLocked(false);setSelected(null);setWrong(null);sent.current=false},[question.id,question.prompt,seconds])
 useEffect(()=>{if(!seconds||locked)return;if(remaining<=0){if(!sent.current){sent.current=true;setLocked(true);onAnswer(-1)}return}const timer=window.setTimeout(()=>setRemaining(v=>v-1),1000);return()=>window.clearTimeout(timer)},[remaining,seconds,locked])
 const answer=(idx:number)=>{if(locked||sent.current)return;setLocked(true);setSelected(idx);if(idx===question.answer){sent.current=true;playFx('good');onAnswer(idx)}else{setWrong(idx);playFx('bad');onAnswer(idx);window.setTimeout(()=>{setLocked(false);setSelected(null);setWrong(null)},650)}}
 return <div className={`mg-quiz-card ${variant==='platform'?'platform-quiz':''}`}>
  <div className="mg-quiz-head"><span>{caption}</span>{seconds>0&&<b className={remaining<=4?'urgent':''}><Clock3 size={13}/>{remaining}s</b>}</div>
  <p>{question.prompt}</p><div className="mg-quiz-arabic" dir="rtl">{question.arabic}</div>
  <div className="mg-quiz-options">{question.options.map((option,i)=><button key={i} disabled={locked} className={`${selected===i?'selected':''} ${wrong===i?'wrong':''} ${selected===i&&i===question.answer?'correct':''}`} onClick={()=>answer(i)}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div>
  {hint&&<div className="mg-hint">💡 Petunjuk: {hint}</div>}
 </div>
}

function LevelResult({level,score,reward,onNext,onRetry,onLevels,total=20,unit='LEVEL',finishedText}:{level:number;score:number;reward:number;onNext:()=>void;onRetry:()=>void;onLevels:()=>void;total?:number;unit?:string;finishedText?:string}){
 return <div className="mg-result-screen"><div className="mg-result-medal">🏆</div><span className="mg-kicker">{unit} {level} SELESAI</span><h3>{unit==='PAPAN'?'Papan utama berhasil diselesaikan!':'Checkpoint berhasil dilewati!'}</h3><p>Hebat! Kamu menyelesaikan tantangan ini. {reward>0?'+20 XP berhasil ditambahkan.':'Tantangan ini pernah diselesaikan; XP tidak ditambahkan ulang.'}</p><div className="mg-result-score"><span>SKOR</span><b>{score}</b></div><div className="mg-result-actions">{level<total?<button className="mg-primary" onClick={onNext}>Berikutnya <ArrowRight size={15}/></button>:<div className="mg-all-done">{finishedText||`🌟 Semua ${total} ${unit.toLowerCase()} selesai!`}</div>}<button className="mg-secondary" onClick={onRetry}><RotateCcw size={14}/> Ulangi</button><button className="mg-secondary" onClick={onLevels}>{unit==='PAPAN'?'Kembali ke permainan':'Pilih level'}</button></div></div>
}

export default function MiniGames({mascot,gameProgress,onProgressChange}:Props){
 const [selectedGame,setSelectedGame]=useState<MiniGameId|null>(null)
 const [playingLevel,setPlayingLevel]=useState<number|null>(null)
 const [result,setResult]=useState<{level:number;score:number;reward:number}|null>(null)
 const winGuard=useRef(false)
 const [lives,setLives]=useState(MAX_LIVES)
 const livesRef=useRef(MAX_LIVES)
 const [attempt,setAttempt]=useState(0)
 const [hit,setHit]=useState(0)
 const rosterRef=useRef<BoardPlayer[]>([])
 const resetAttempt=()=>{livesRef.current=MAX_LIVES;setLives(MAX_LIVES);setHit(0);setAttempt(v=>v+1);winGuard.current=false}
 const loseLife=()=>{if(livesRef.current<=0||winGuard.current)return livesRef.current;const next=livesRef.current-1;livesRef.current=next;setLives(next);setHit(v=>v+1);playFx('bad');return next}
 const modalRef=useRef<HTMLElement|null>(null)
 const [fullscreenFallback,setFullscreenFallback]=useState(false)
 const [isFullscreen,setIsFullscreen]=useState(false)
 const selected=games.find(g=>g.id===selectedGame)
 useEffect(()=>{if(!selected)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[selected])
 useEffect(()=>{const content=modalRef.current?.querySelector('.mg-modal-content') as HTMLDivElement|null;if(content)content.scrollTop=0},[selectedGame,playingLevel,result])
 const rawSaved=selectedGame?(gameProgress[selectedGame]||createGameProgress()):createGameProgress()
 const selectedMax=selectedGame==='snakes'?1:20
 const saved:GameProgress={...rawSaved,unlockedLevel:Math.max(1,Math.min(selectedMax,rawSaved.unlockedLevel)),completedLevels:rawSaved.completedLevels.filter(n=>n<=selectedMax)}
 const enterGameFullscreen=()=>{
  const el=modalRef.current as (HTMLElement & {webkitRequestFullscreen?:()=>Promise<void>|void})|null
  if(!el)return
  if(document.fullscreenElement===el)return
  setFullscreenFallback(true)
  try{
   const request=el.requestFullscreen?.bind(el)||el.webkitRequestFullscreen?.bind(el)
   const result=request?.()
   if(result&&typeof (result as Promise<void>).then==='function')(result as Promise<void>).then(()=>setFullscreenFallback(false)).catch(()=>setFullscreenFallback(true))
  }catch{setFullscreenFallback(true)}
 }
 const leaveGameFullscreen=()=>{setFullscreenFallback(false);if(document.fullscreenElement){void document.exitFullscreen().catch(()=>{})}}
 const toggleGameFullscreen=()=>{if(document.fullscreenElement||fullscreenFallback)leaveGameFullscreen();else enterGameFullscreen()}
 useEffect(()=>{const update=()=>{const active=!!document.fullscreenElement;setIsFullscreen(active);if(active)setFullscreenFallback(false)};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&fullscreenFallback)setFullscreenFallback(false)};document.addEventListener('fullscreenchange',update);window.addEventListener('keydown',escape);return()=>{document.removeEventListener('fullscreenchange',update);window.removeEventListener('keydown',escape)}},[fullscreenFallback])
 const openGame=(id:MiniGameId)=>{rosterRef.current=[];resetAttempt();setSelectedGame(id);setPlayingLevel(id==='snakes'?1:null);setResult(null);winGuard.current=false}
 const startLevel=(level:number)=>{resetAttempt();enterGameFullscreen();setPlayingLevel(level);setResult(null);winGuard.current=false}
 const finishLevel=(score:number)=>{
  if(!selectedGame||playingLevel===null||winGuard.current||livesRef.current===0)return
  winGuard.current=true
  const current=gameProgress[selectedGame]||createGameProgress()
  const maxLevel=selectedGame==='snakes'?1:20
  const completedLevels=Array.from(new Set([...current.completedLevels,playingLevel])).filter(n=>n<=maxLevel).sort((a,b)=>a-b)
  const next:GameProgress={unlockedLevel:Math.max(1,Math.min(maxLevel,Math.max(current.unlockedLevel,playingLevel+1))),completedLevels,bestScore:Math.max(current.bestScore,score)}
  const reward=current.completedLevels.includes(playingLevel)?0:20
  onProgressChange(selectedGame,next,reward)
  setResult({level:playingLevel,score,reward})
 }
 const retry=()=>{if(playingLevel!==null)startLevel(playingLevel)}
 const nextLevel=()=>{const maxLevel=selectedGame==='snakes'?1:20;if(playingLevel!==null&&playingLevel<maxLevel)startLevel(playingLevel+1)}
 const backToLevels=()=>{leaveGameFullscreen();resetAttempt();setResult(null);winGuard.current=false;if(selectedGame!=='snakes')setPlayingLevel(null)}
 const close=()=>{leaveGameFullscreen();setSelectedGame(null);setPlayingLevel(null);setResult(null);winGuard.current=false}
 const renderGame=(id:MiniGameId,level:number)=>{
  const props:GameProps={level,onWin:finishLevel,onExit:close,onEnterFullscreen:enterGameFullscreen,snakeRoster:rosterRef.current,onSnakeRoster:players=>{rosterRef.current=players}}
  switch(id){
   case 'snakes':return <SnakesAdventureGame {...props}/>
   case 'match':return <WordMatchPairsGame {...props}/>
   case 'sentence-builder':return <SentenceBuilderGame {...props}/>
   case 'world':return <PictureSentenceGame {...props}/>
   case 'memory':return <MemoryPairsGame {...props}/>
   case 'hunt':return <WordHuntGridGame {...props}/>
   default:return null
  }
 }
 return <><div className="minigames-page"><MusicControl/>
  <div className="mg-hub-hero"><div><span className="mg-hub-kicker">🎮 PLAY • LEARN • LEVEL UP</span><h1>Mini Games <span>Adventure!</span></h1><p>Bersama Nouri si kunang-kunang, mainkan enam permainan belajar bahasa Arab dengan tantangan dan progres yang tersimpan.</p><div className="mg-hub-count"><b>6</b> permainan <span>•</span> <b>5</b> nyawa per sesi <span>•</span> <b>+20 XP</b> setiap tantangan selesai</div></div><div className="mg-hub-mascot">{mascot}<span>Nouri siap bermain!</span></div></div>
  <div className="mg-hub-section"><div><span className="mg-kicker">PILIH PETUALANGAN</span><h2>Game zone</h2><p>Progres setiap permainan tersimpan secara terpisah.</p></div><div className="mg-level-legend"><span className="legend-dot easy"/> Easy <span className="legend-dot normal"/> Medium <span className="legend-dot hard"/> Hard <span className="legend-dot expert"/> Expert</div></div>
  <div className="mg-games-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">{games.map((g,i)=>{const p0=gameProgress[g.id]||createGameProgress(),max=g.id==='snakes'?1:20,p={...p0,unlockedLevel:Math.max(1,Math.min(max,p0.unlockedLevel)),completedLevels:p0.completedLevels.filter(n=>n<=max)},percent=Math.round(p.completedLevels.length/max*100);return <button key={g.id} className={`mg-game-card ${g.color}`} onClick={()=>openGame(g.id)}><div className="mg-card-top"><span className="mg-game-emoji mg-game-art"><GameArt id={g.id} size={92}/></span><span className="mg-game-index">{String(i+1).padStart(2,'0')}</span></div><small>{g.tag}</small><h3>{g.name}</h3><p>{g.desc}</p><div className="mg-card-progress"><div><b>{g.id==='snakes'?'Papan utama':`Level ${p.unlockedLevel}/20`}</b><span>{p.completedLevels.length}/{max} {g.id==='snakes'?'papan':'selesai'} · Rekor {p.bestScore}</span></div><div className="mg-card-track"><i style={{width:`${percent}%`}}/></div></div><span className="mg-play-link">{g.id==='snakes'?'Mainkan papan':'Pilih level'} <ArrowRight size={14}/></span></button>})}</div>
 </div>{selected&&createPortal(<div className="mg-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section ref={modalRef} data-game={selected.id} className={`mg-modal ${selected.id==='sentence-builder'&&playingLevel!==null?'mg-sentence-modal':''} ${fullscreenFallback?'fullscreen-fallback':''}`} role="dialog" aria-modal="true" aria-label={selected.name}>
   <header className="mg-modal-head"><div><span className="mg-kicker">{selected.tag} • {selected.genre.toUpperCase()}</span><h2><GameArt id={selected.id} size={44}/><span>{selected.name}</span></h2></div>{playingLevel!==null&&<div key={hit} className={`mg-global-lives ${hit?'mg-life-hit':''}`} role="status" aria-live="polite" aria-label={`Nyawa ${lives} dari ${MAX_LIVES}`}><span className="mg-life-label">NYAWA</span><span className="mg-life-hearts">{Array.from({length:MAX_LIVES},(_,i)=><span key={i} className={i<lives?'full':'empty'} aria-hidden="true">{i<lives?'♥':'♡'}</span>)}</span>{hit>0&&<span className="mg-life-loss" aria-hidden="true">−1</span>}</div>}<button onClick={close} aria-label="Tutup permainan"><X size={18}/></button></header>
   <div className="mg-modal-content">
    {playingLevel===null?<LevelPicker game={selected} progress={saved} onSelect={startLevel}/>:result?<LevelResult level={result.level} score={result.score} reward={result.reward} total={selected.id==='snakes'?1:20} unit={selected.id==='snakes'?'PAPAN':'LEVEL'} finishedText={selected.id==='snakes'?'🏆 Papan utama selesai!':undefined} onNext={nextLevel} onRetry={retry} onLevels={backToLevels}/>:lives===0?<div className="mg-global-gameover" role="alertdialog" aria-modal="true" aria-labelledby="mg-gameover-title"><div className="mg-gameover-card"><span className="mg-gameover-heart" aria-hidden="true">💔</span><h3 id="mg-gameover-title">Game Over</h3><p>Kelima nyawa habis. Mulai kembali tantangan ini dengan 5 nyawa baru!</p><button autoFocus className="mg-primary" onClick={retry}><RotateCcw size={16}/> Ulang dari Awal</button><button className="mg-secondary" onClick={close}>Kembali ke Mini Games</button></div></div>:<GameSessionContext.Provider value={{lives,maxLives:MAX_LIVES,loseLife,restart:retry}}><div key={`${selected.id}-${playingLevel}-${attempt}`} className="mg-session-stage">{renderGame(selected.id,playingLevel)}</div></GameSessionContext.Provider>}
   </div>
   <footer className="mg-modal-foot"><button className="mg-secondary" onClick={()=>{if(selected.id==='snakes')close();else if(playingLevel!==null||result)backToLevels();else close()}}><ArrowLeft size={15}/>{selected.id==='snakes'?'Semua permainan':playingLevel!==null||result?'Daftar level':'Semua permainan'}</button>{playingLevel!==null&&<><span className="mg-footer-level">{selected.id==='snakes'?'PAPAN UTAMA':`LEVEL ${playingLevel} / 20`}</span><button className="mg-fullscreen-button" onClick={toggleGameFullscreen} aria-label={isFullscreen||fullscreenFallback?'Keluar layar penuh':'Masuk layar penuh'}>{isFullscreen||fullscreenFallback?'⤢ Keluar layar penuh':'⛶ Layar penuh'}</button></>}<button className="mg-secondary" onClick={close}>Tutup <X size={14}/></button></footer>
  </section></div>,document.body)}
 </>
}

function LevelPicker({game,progress,onSelect}:{game:GameMeta;progress:GameProgress;onSelect:(level:number)=>void}){
 const completed=new Set(progress.completedLevels)
 return <div className="mg-level-picker"><div className="mg-level-intro"><div className="mg-level-big-icon">{game.emoji}</div><div><span className="mg-kicker">20 LEVEL • 4 TINGKAT KESULITAN</span><h3>Pilih level petualanganmu</h3><p>Level terbuka satu per satu. Selesaikan level aktif untuk membuka tantangan berikutnya.</p></div></div><div className="mg-level-progress"><div><b>{progress.completedLevels.length} / 20 level selesai</b><strong>Level terbuka: {progress.unlockedLevel}</strong></div><div className="mg-card-track"><i style={{width:`${progress.completedLevels.length/20*100}%`}}/></div></div><div className="mg-level-groups">{[{name:'EASY',range:'1–5',cls:'easy',start:1,end:5},{name:'NORMAL',range:'6–10',cls:'normal',start:6,end:10},{name:'HARD',range:'11–15',cls:'hard',start:11,end:15},{name:'EXPERT',range:'16–20',cls:'expert',start:16,end:20}].map(group=><section className={`mg-level-group ${group.cls}`} key={group.name}><header><b>{group.name}</b><span>LEVEL {group.range}</span></header><div className="mg-level-grid">{Array.from({length:5},(_,i)=>group.start+i).map(n=>{const done=completed.has(n),locked=n>progress.unlockedLevel;return <button key={n} disabled={locked} className={`${done?'completed':''} ${locked?'locked':''}`} onClick={()=>onSelect(n)}>{locked?'🔒':done?'✓':n}</button>})}</div></section>)}</div><div className="mg-level-rules"><span>🟢 1–5 Easy</span><span>🔵 6–10 Normal</span><span>🟣 11–15 Hard</span><span>🟠 16–20 Expert</span><span>🏆 +20 XP untuk setiap level yang pertama kali diselesaikan</span></div></div>
}

type SnakeActionCard={tile:number;kind:'turbo'|'swap'|'magnet'|'shield'|'mine'|'trap';title:string;prompt:string;word:string;options:string[];correct:number;fallback?:number}
function SnakesGame({level,onWin}:GameProps){
 const size=level<=10?8:10,finish=size*size
 const ladders:Record<number,number>=size===8?(level<=5?{5:16,29:42}:{5:16,13:25,29:42,38:55}):{7:23,18:36,31:54,49:77,68:91}
 const snakes:Record<number,number>=size===8?(level<=5?{34:18,59:40}:{22:9,34:18,48:31,59:40}):{27:11,44:21,63:38,82:57,96:72}
 const actionCards:SnakeActionCard[]=size===8?[
  {tile:8,kind:'turbo',title:'TURBO BOOST',prompt:'Buka boost dengan memilih arti kata',word:'مَدْرَسَةٌ',options:['Sekolah','Rumah','Masjid'],correct:0},
  {tile:20,kind:'swap',title:'TUKAR POSISI',prompt:'Pilih arti kata untuk menukar posisi',word:'مُعَلِّمٌ',options:['Murid','Guru','Dokter'],correct:1},
  {tile:45,kind:'magnet',title:'MAGNET',prompt:'Kenali jenis kata untuk menarik lawan',word:'كِتَابٌ',options:['فِعْلٌ','حَرْفٌ','اِسْمٌ'],correct:2},
  {tile:54,kind:'mine',title:'PASANG RANJAU',prompt:'Aktifkan ranjau dengan memilih arti kata',word:'بَابٌ',options:['Pintu','Buku','Taman'],correct:0},
 ]:[
  {tile:10,kind:'turbo',title:'TURBO BOOST',prompt:'Buka boost dengan memilih arti kata',word:'مَكْتَبَةٌ',options:['Perpustakaan','Jendela','Taman'],correct:0},
  {tile:35,kind:'swap',title:'TUKAR POSISI',prompt:'Pilih arti kata untuk menukar posisi',word:'طَالِبٌ',options:['Guru','Murid laki-laki','Dokter'],correct:1},
  {tile:73,kind:'magnet',title:'MAGNET',prompt:'Kenali jenis kata untuk menarik lawan',word:'فِعْلٌ',options:['Kata benda','Kata kerja','Kata tugas'],correct:1},
  {tile:88,kind:'mine',title:'PASANG RANJAU',prompt:'Aktifkan ranjau dengan memilih arti kata',word:'مَسْجِدٌ',options:['Sekolah','Masjid','Rumah'],correct:1},
 ]
 const actionTiles=actionCards.filter(a=>!ladders[a.tile]&&!snakes[a.tile])
 const trapCells=(size===8?(level<=5?[14,31,52]:[14,31,52,60]):[15,39,61,85]).filter(n=>!ladders[n]&&!snakes[n]&&!actionTiles.some(a=>a.tile===n))
 const [mode,setMode]=useState<'solo'|'duo'|null>(null)
 const [positions,setPositions]=useState([0,0])
 const positionsRef=useRef([0,0])
 const [turn,setTurn]=useState(0)
 const [dice,setDice]=useState(0)
 const [rolling,setRolling]=useState(false)
 const [action,setAction]=useState<SnakeActionCard|null>(null)
 const [actionTime,setActionTime]=useState(5)
 const [effectCell,setEffectCell]=useState<number|null>(null)
 const [mines,setMines]=useState<number[]>([])
 const [message,setMessage]=useState('Pilih mode. Bot akan memakai ranjau dan power-up untuk menghambatmu!')
 const [winner,setWinner]=useState<number|null>(null)
 const actionResolved=useRef(false)
 const actionTimer=useRef<ReturnType<typeof setInterval>|null>(null)
 const skipNextRef=useRef([false,false])
 const board=Array.from({length:size},(_,row)=>{const fromBottom=size-1-row;return Array.from({length:size},(_,col)=>fromBottom%2===0?fromBottom*size+col+1:fromBottom*size+(size-col))}).flat()
 const updatePositions=(next:number[])=>{positionsRef.current=next;setPositions(next)}
 const moveToken=(player:number,target:number,done:()=>void)=>{
  let cursor=positionsRef.current[player]
  if(target<=cursor){done();return}
  const step=()=>{cursor=Math.min(target,cursor+1);const next=[...positionsRef.current];next[player]=cursor;updatePositions(next);setEffectCell(cursor);if(cursor<target)window.setTimeout(step,Math.max(55,105-level*2));else done()}
  step()
 }
 function runBotTurn(){
  if(mode!=='solo'||winner!==null)return
  const playerAhead=positionsRef.current[0]
  if(playerAhead>2&&Math.random()<.34){const mineAt=Math.min(finish-1,playerAhead+2+Math.floor(Math.random()*3));if(!ladders[mineAt]&&!snakes[mineAt]&&!trapCells.includes(mineAt)){setMines(old=>Array.from(new Set([...old,mineAt])));setMessage('🤖 Bot nakal memasang ranjau di jalurmu!') }}
  const n=1+Math.floor(Math.random()*6);setDice(n);setRolling(true);setMessage(`🤖 Bot melempar dadu ${n}...`)
  const start=positionsRef.current[1],raw=start+n,target=raw>finish?start:raw
  if(target===start){setRolling(false);completeTurn(1);return}
  moveToken(1,target,()=>{setRolling(false);landAt(1,target,true)})
 }
 function completeTurn(player:number){
  if(winner!==null)return
  const nextPlayer=player===0?1:0
  if(skipNextRef.current[nextPlayer]){
   skipNextRef.current[nextPlayer]=false
   if(mode==='duo'){setTurn(player);setMessage(`💥 Pemain ${nextPlayer+1} kehilangan giliran! Kamu mendapat giliran tambahan.`);return}
   if(nextPlayer===1){setTurn(0);setMessage('🤖 Bot kehilangan giliran karena ranjau. Giliranmu lagi!');return}
   setTurn(1);setMessage('💥 Giliranmu dicuri jebakan! Bot mengambil langkah berikutnya.');window.setTimeout(runBotTurn,650);return
  }
  setTurn(nextPlayer)
  if(mode==='solo'&&nextPlayer===1){setMessage('🤖 Bot sedang menyiapkan langkah nakal...');window.setTimeout(runBotTurn,650)}
  else setMessage(mode==='duo'?`Giliran Pemain ${nextPlayer+1}. Lempar dadu!`:'Bot selesai. Giliranmu lagi!')
 }
 function win(player:number){setRolling(false);setAction(null);if(player===0){setMessage('FINISH! Kamu menang melawan bot!');onWin(150+level*14)}else{setWinner(1);setMessage('Bot mencapai garis finis lebih dulu. Coba strategi lain!')}}
 function trapPenalty(player:number,square:number,reason:string){
  const next=[...positionsRef.current]
  if(Math.random()<.58){const destination=Math.floor(Math.random()*Math.max(1,square));next[player]=destination;updatePositions(next);setMessage(`${reason} Meledak! Bidak terlempar ke petak acak ${destination}.`);setEffectCell(next[player])}
  else{skipNextRef.current[player]=true;setMessage(`${reason} Giliran berikutnya dicuri jebakan!`)}
  playFx('bad');completeTurn(player)
 }
 function landAt(player:number,square:number,isBot=false){
  if(square>=finish){win(player);return}
  if(ladders[square]){const destination=ladders[square];setEffectCell(square);setMessage(`🪜 Tangga! Bidak naik dari ${square} ke ${destination}.`);window.setTimeout(()=>{const next=[...positionsRef.current];next[player]=destination;updatePositions(next);setEffectCell(destination);if(destination>=finish)win(player);else completeTurn(player)},620);return}
  if(snakes[square]){const destination=snakes[square];if(!isBot){actionResolved.current=false;setAction({tile:square,kind:'shield',title:'TANGKIS ULAR',prompt:'Tap token bahasa Arab untuk mengaktifkan perisai',word:'كِتَابٌ',options:['فِعْلٌ','حَرْفٌ','اِسْمٌ'],correct:2,fallback:destination});setActionTime(5);setMessage('Kepala ular! Pilih kunci Arab dalam 5 detik untuk menangkisnya.');return}setEffectCell(square);setMessage(`🐍 Ular menggeliat! Bidak bot meluncur ke petak ${destination}.`);window.setTimeout(()=>{const next=[...positionsRef.current];next[player]=destination;updatePositions(next);setEffectCell(destination);completeTurn(player)},820);return}
  const mineHit=mines.includes(square),trapHit=trapCells.includes(square)
  if(mineHit||trapHit){if(mineHit)setMines(old=>old.filter(n=>n!==square));if(isBot){trapPenalty(player,square,mineHit?'Ranjau bot meledak.':'Bot menginjak jebakan.');return}actionResolved.current=false;setAction({tile:square,kind:'trap',title:mineHit?'RANJAU AKTIF':'PETAK JEBAKAN',prompt:'Pilih arti kata dengan cepat untuk menjinakkan jebakan',word:mineHit?'لَغْمٌ':'مَخْرَجٌ',options:mineHit?['Ranjau','Pintu','Buku']:['Jalan keluar','Sekolah','Guru'],correct:0,fallback:square});setActionTime(5);setMessage('⚠️ Jebakan aktif! Tap satu dari tiga kunci Arab dalam 5 detik.');return}
  const special=actionTiles.find(a=>a.tile===square)
  if(special){
   if(isBot){const next=[...positionsRef.current],rival=0;if(special.kind==='turbo')next[player]=Math.min(finish,square+2);if(special.kind==='swap'){const temp=next[0];next[0]=next[1];next[1]=temp}if(special.kind==='magnet')next[rival]=Math.max(0,next[rival]-4);if(special.kind==='mine'){const target=Math.min(finish-1,next[rival]+3);setMines(old=>Array.from(new Set([...old,target])));setMessage('🤖 Bot menanam ranjau di depanmu!')}else setMessage(`🤖 Bot mengaktifkan ${special.title.toLowerCase()}!`);updatePositions(next);if(next[player]>=finish)win(player);else completeTurn(player);return}
   actionResolved.current=false;setAction(special);setActionTime(5);setMessage(`Petak ${special.title}: tap kunci Arab sebelum waktu habis!`);return
  }
  setMessage(`Petak ${square}. Bersiap untuk lemparan berikutnya.`);completeTurn(player)
 }
 const roll=()=>{
  if(!mode||rolling||action||winner!==null||turn!==0&&mode==='solo')return
  const player=turn,n=1+Math.floor(Math.random()*6);setDice(n);setRolling(true);playFx('dice')
  const start=positionsRef.current[player],raw=start+n,target=raw>finish?start:raw
  window.setTimeout(()=>{if(target===start){setRolling(false);setMessage('Butuh angka yang pas untuk mencapai FINISH.');completeTurn(player);return}moveToken(player,target,()=>{setRolling(false);landAt(player,target)})},280)
 }
 function resolveAction(index:number){
  if(!action||actionResolved.current)return
  actionResolved.current=true
  const currentPlayer=turn,next=[...positionsRef.current],correct=index===action.correct
  if(action.kind==='trap'&&!correct){setAction(null);trapPenalty(currentPlayer,action.tile,`Kunci salah atau terlambat di petak ${action.tile}.`);return}
  if(correct){
   if(action.kind==='turbo'){next[currentPlayer]=Math.min(finish,next[currentPlayer]+3);setMessage('🚀 Turbo aktif! Maju 3 petak ekstra!');playFx('good')}
   if(action.kind==='swap'){const temp=next[0];next[0]=next[1];next[1]=temp;setMessage('🔁 Posisi kedua bidak berhasil ditukar!');playFx('good')}
   if(action.kind==='magnet'){const rival=currentPlayer===0?1:0;next[rival]=Math.max(0,next[rival]-4);setMessage('🧲 Magnet menarik bidak lawan mundur 4 petak!');playFx('good')}
   if(action.kind==='shield'){setMessage('🛡️ Perisai aktif! Ular berhasil ditangkis.');playFx('good')}
   if(action.kind==='mine'){const rival=currentPlayer===0?1:0;const mineAt=Math.min(finish-1,Math.max(2,next[rival]+3));setMines(old=>Array.from(new Set([...old,mineAt])));setMessage(`💣 Ranjau terpasang di petak ${mineAt}! Awas, lawan!`);playFx('good')}
   if(action.kind==='trap'){setMessage('🛡️ Jebakan berhasil dijinakkan!');playFx('good')}
  }else if(action.kind==='shield'){next[currentPlayer]=action.fallback??Math.max(0,next[currentPlayer]-3);setMessage('🐍 Perisai gagal! Ular menggeliat dan menurunkan bidak.');playFx('bad')}else{setMessage('Kunci tidak cocok. Boost terlewat; giliran tetap berjalan.');playFx('bad')}
  updatePositions(next);setAction(null)
  if(next[currentPlayer]>=finish)win(currentPlayer)
  else if(action.kind==='turbo'&&next[currentPlayer]!==action.tile&&(ladders[next[currentPlayer]]||snakes[next[currentPlayer]]||trapCells.includes(next[currentPlayer])||mines.includes(next[currentPlayer])||actionTiles.some(tile=>tile.tile===next[currentPlayer])))landAt(currentPlayer,next[currentPlayer])
  else completeTurn(currentPlayer)
 }
 const reset=()=>{if(actionTimer.current)clearInterval(actionTimer.current);updatePositions([0,0]);setTurn(0);setDice(0);setRolling(false);setAction(null);setActionTime(5);setEffectCell(null);setWinner(null);setMines([]);skipNextRef.current=[false,false];setMessage('Lempar dadu, manfaatkan power-up, dan awasi ranjau dari bot!')}
 useEffect(()=>{if(!action)return;setActionTime(5);actionTimer.current=window.setInterval(()=>setActionTime(t=>{if(t<=1){if(actionTimer.current)clearInterval(actionTimer.current);window.setTimeout(()=>resolveAction(-1),0);return 0}return t-1}),1000);return()=>{if(actionTimer.current)clearInterval(actionTimer.current)}},[action?.tile,action?.kind])
 const activePlayerName=mode==='solo'?(turn===0?'Kamu':'Bot AI'):`Pemain ${turn+1}`
 return <div className="mg-game-stage">
  <GameStageHeading level={level} subtitle={`${size} × ${size} board chaos • dadu hidup • ular, jebakan, ranjau, dan bot agresif • +20 XP saat menang`}/>
  {!mode?<div className="mg-mode-select"><h3>Pilih mode permainan</h3><button onClick={()=>{setMode('solo');setMessage('Kamu melawan Bot AI yang bisa memasang ranjau. Lempar dadu!')}}><span>🧑‍🚀</span><b>1 Pemain vs Bot Nakal</b><small>Bot memakai ranjau, magnet, dan jebakan</small></button><button onClick={()=>{setMode('duo');setMessage('Pemain 1 memulai. Lempar dadu!')}}><span>👫</span><b>2 Pemain</b><small>Main bergantian di satu perangkat</small></button></div>:winner===1?<FailurePanel title="Bot menang kali ini!" detail="Bot lebih dulu mencapai finish. Coba lagi dan gunakan tukar posisi, magnet, serta ranjau." onRetry={reset}/>:<>
   <div className="mg-snakes-layout"><div className="mg-snakes-board" style={{gridTemplateColumns:`repeat(${size},minmax(0,1fr))`}}>{board.map(n=>{const p1=positions[0]===n||(positions[0]===0&&n===1),p2=mode!==null&&(positions[1]===n||(positions[1]===0&&n===1)),card=actionTiles.find(a=>a.tile===n),mine=mines.includes(n),trap=trapCells.includes(n);return <div key={n} className={`mg-snake-cell ${ladders[n]?'ladder-cell':''} ${snakes[n]?'snake-cell-danger':''} ${trap?'trap-cell':''} ${mine?'mine-cell':''} ${card?.kind==='turbo'?'turbo-cell':''} ${card?.kind==='swap'?'swap-cell':''} ${card?.kind==='magnet'?'magnet-cell':''} ${card?.kind==='mine'?'mine-kit-cell':''} ${n===finish?'finish-cell':''} ${effectCell===n?'effect-active':''}`}><small>{n}</small>{ladders[n]&&<span>🪜</span>}{snakes[n]&&<span className="snake-wiggle">🐍</span>}{trap&&<span className="snake-special-icon">🪤</span>}{mine&&<span className="snake-special-icon mine-icon">💣</span>}{card&&<span className="snake-special-icon">{card.kind==='turbo'?'⚡':card.kind==='swap'?'🔁':card.kind==='mine'?'💣':'🧲'}</span>}{p1&&<b className="snake-player p1">🔵</b>}{p2&&<b className="snake-player p2">🤖</b>}{n===finish&&<strong>🏁</strong>}</div>})}</div>
    <aside className="mg-game-side"><div className="mg-score-strip"><div><small>FINISH</small><b>{finish}</b></div><div><small>GILIRAN</small><b>{activePlayerName}</b></div><div className={`mg-dice-face ${rolling?'rolling':''}`}>{dice||'🎲'}</div></div><div className="mg-player-progress"><div><span>🔵 {mode==='solo'?'Kamu':'Pemain 1'}</span><b>{positions[0]}/{finish}</b></div><i><em style={{width:`${positions[0]/finish*100}%`}}/></i><div><span>🤖 {mode==='solo'?'Bot AI':'Pemain 2'}</span><b>{positions[1]}/{finish}</b></div><i><em className="purple-fill" style={{width:`${positions[1]/finish*100}%`}}/></i></div><p className="mg-game-instruction">{message}</p>
     {action?<div className="mg-snake-action-card chaos-action-card"><div className="mg-snake-action-top"><b>{action.kind==='turbo'?'⚡':action.kind==='swap'?'🔁':action.kind==='shield'?'🛡️':action.kind==='trap'?'🪤':action.kind==='mine'?'💣':'🧲'} {action.title}</b><strong>{actionTime}s</strong></div><p>{action.prompt}</p><div className="mg-snake-action-word arabic" dir="rtl">{action.word}</div><div className="mg-snake-action-options">{action.options.map((option,i)=><button key={option} onClick={()=>resolveAction(i)}>{option}</button>)}</div><small>Tap cepat! Jika salah atau waktu habis, efek petak tetap aktif.</small></div>:<button className="mg-primary mg-roll-button" disabled={rolling||winner!==null||turn===1&&mode==='solo'} onClick={roll}>🎲 {rolling?'Bidak bergerak...':'Lempar dadu'}</button>}
     <div className="mg-mini-rules"><span>⚡ Turbo = +3 langkah</span><span>🔁 Tukar = posisi bertukar</span><span>🧲 Magnet = lawan −4</span><span>💣 Ranjau = jebakan tersembunyi</span><span>🪜 Tangga naik • 🐍 Ular turun</span></div><button className="mg-text-button" onClick={reset}>Mulai ulang</button>
    </aside></div>
  </>}
 </div>
}

function WordMatchGame({level,onWin}:GameProps){
 const pairCount=Math.min(10,4+Math.floor((level-1)/2))
 const source=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs
 const fixedPairs=useMemo(()=>seededShuffle(source,`word-match-${level}`).slice(0,pairCount),[level])
 const fixedRightOrder=useMemo(()=>seededShuffle(Array.from({length:pairCount},(_,i)=>i),`word-match-order-${level}`),[level])
 const [pairs,setPairs]=useState<Pair[]>(()=>fixedPairs)
 const [rightOrder,setRightOrder]=useState<number[]>(()=>fixedRightOrder)
 const [left,setLeft]=useState<number|null>(null)
 const [matched,setMatched]=useState<number[]>([])
 const [combo,setCombo]=useState(0)
 const [score,setScore]=useState(0)
 const [moves,setMoves]=useState(0)
 const [time,setTime]=useState(Math.max(25,65-level*2))
 const [freeze,setFreeze]=useState(0)
 const [powerups,setPowerups]=useState({freeze:1,shuffle:1})
 const [toast,setToast]=useState('Pilih kata Arab, lalu cari pasangan artinya. Bisa klik atau tarik kartu ke pasangannya.')
 const [shake,setShake]=useState<number|null>(null)
 const [wrongPair,setWrongPair]=useState<number|null>(null)
 const [wrongLeft,setWrongLeft]=useState<number|null>(null)
 const [pop,setPop]=useState<number|null>(null)
 useEffect(()=>{if(time<=0||matched.length===pairs.length)return;const t=window.setTimeout(()=>{if(freeze>0)setFreeze(v=>Math.max(0,v-1));else setTime(v=>v-1)},1000);return()=>window.clearTimeout(t)},[time,freeze,matched.length,pairs.length])
 const chooseRight=(idx:number)=>{if(left===null||matched.includes(idx))return;setMoves(v=>v+1);if(left===idx){const next=[...matched,idx];setMatched(next);setCombo(v=>v+1);const gained=10*Math.min(5,combo+1);setScore(v=>v+gained);setPop(idx);setToast(`POP! ${pairs[idx].ar} = ${pairs[idx].id} · chain ×${Math.min(5,combo+1)} (+${gained})`);playFx('good');speakArabic(pairs[idx].ar);setLeft(null);window.setTimeout(()=>setPop(v=>v===idx?null:v),420);if(next.length===pairs.length)onWin(score+gained+level*5)}else{setCombo(0);setShake(idx);setWrongPair(idx);setWrongLeft(left);setToast('Belum cocok! Kartu salah ditandai merah. Tidak ada poin; lanjut coba pasangan lain.');playFx('bad');window.setTimeout(()=>{setShake(null);setWrongPair(null);setWrongLeft(null)},650);setLeft(null)}}
 const chooseLeft=(idx:number)=>{if(matched.includes(idx))return;setLeft(idx);setToast(`Cari arti atau pasangan untuk ${pairs[idx].ar}.`)}
 const useFreeze=()=>{if(!powerups.freeze||freeze>0)return;setPowerups(v=>({...v,freeze:v.freeze-1}));setFreeze(5);setToast('⏸️ Waktu dibekukan selama 5 detik. Gunakan untuk menyusun chain!');playFx('click')}
 const useShuffle=()=>{if(!powerups.shuffle)return;setPowerups(v=>({...v,shuffle:v.shuffle-1}));setRightOrder(shuffle(rightOrder.filter(i=>!matched.includes(i))));setToast('🔀 Kartu arti diacak ulang. Pasangan yang sudah cocok tetap terkunci.');playFx('click')}
 const expired=time<=0&&matched.length<pairs.length
 const retry=()=>{const nextPairs=shuffle(source).slice(0,pairCount);setPairs(nextPairs);setRightOrder(shuffle(Array.from({length:pairCount},(_,i)=>i)));setMatched([]);setLeft(null);setWrongPair(null);setWrongLeft(null);setShake(null);setCombo(0);setScore(0);setMoves(0);setTime(Math.max(25,65-level*2));setFreeze(0);setPowerups({freeze:1,shuffle:1});setToast('Papan baru siap. Bangun chain secepat mungkin!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan • chain combo • freeze time dan shuffle power-up`}/>
  {expired?<FailurePanel title="Waktu habis!" detail={`Kamu menemukan ${matched.length} dari ${pairs.length} pasangan. Coba lagi dengan power-up.`} onRetry={retry}/>:<>
   <div className="mg-match-stats"><StatChip label="WAKTU" value={`${time}s${freeze>0?' · FREEZE':''}`} icon="⏱️"/><StatChip label="CHAIN" value={`×${Math.min(5,combo)}`} icon="🔥"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="LANGKAH" value={String(moves)} icon="👆"/></div>
   <div className="mg-match-powerups"><button disabled={!powerups.freeze||freeze>0} onClick={useFreeze}>❄️ Freeze 5s {powerups.freeze?'· 1':'· habis'}</button><button disabled={!powerups.shuffle} onClick={useShuffle}>🔀 Shuffle {powerups.shuffle?'· 1':'· habis'}</button></div>
   <div className="mg-match-arena"><div className="mg-match-side"><h4>مُفْرَدَاتٌ</h4>{pairs.map((p,i)=><button key={i} draggable={!matched.includes(i)} className={`mg-pair-card arabic ${left===i?'selected':''} ${matched.includes(i)?'matched':''} ${wrongLeft===i?'wrong':''} ${pop===i?'pop':''}`} disabled={matched.includes(i)} onClick={()=>chooseLeft(i)} onDragStart={e=>{setLeft(i);e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'}}>{p.ar}</button>)}</div><div className="mg-match-connector">{pairs.map((p,i)=><span key={i} className={matched.includes(i)?'connected':''}>{matched.includes(i)?'✦':'↔'}</span>)}</div><div className="mg-match-side"><h4>ARTI / PASANGAN</h4>{rightOrder.map(i=><button key={i} className={`mg-pair-card ${left===i?'selected':''} ${matched.includes(i)?'matched':''} ${shake===i?'shake':''} ${wrongPair===i?'wrong':''} ${pop===i?'pop':''}`} disabled={matched.includes(i)} onClick={()=>chooseRight(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();chooseRight(i)}}>{pairs[i].id}</button>)}</div></div>
   <div className="mg-toast">{toast}</div><div className="mg-game-bottomline"><span>Pasangan ditemukan <b>{matched.length}/{pairs.length}</b></span><span>{Math.round(matched.length/pairs.length*100)}%</span></div><div className="mg-card-track"><i style={{width:`${matched.length/pairs.length*100}%`}}/></div>
  </>}
 </div>
}

type PictureItem={emoji:string;word:string;meaning:string;scene:string}
const pictureBank:PictureItem[]=[
 {emoji:'📘',word:'كِتَابٌ',meaning:'Buku',scene:'Benda di ruang belajar'}, {emoji:'✏️',word:'قَلَمٌ',meaning:'Pulpen',scene:'Alat untuk menulis'},
 {emoji:'🏫',word:'مَدْرَسَةٌ',meaning:'Sekolah',scene:'Tempat belajar'}, {emoji:'🧑‍🏫',word:'مُعَلِّمٌ',meaning:'Guru',scene:'Orang yang mengajar'},
 {emoji:'🧑‍🎓',word:'طَالِبٌ',meaning:'Murid',scene:'Orang yang belajar'}, {emoji:'🏠',word:'بَيْتٌ',meaning:'Rumah',scene:'Tempat tinggal'},
 {emoji:'🕌',word:'مَسْجِدٌ',meaning:'Masjid',scene:'Tempat salat berjamaah'}, {emoji:'🚗',word:'سَيَّارَةٌ',meaning:'Mobil',scene:'Kendaraan roda empat'},
 {emoji:'🌳',word:'شَجَرَةٌ',meaning:'Pohon',scene:'Tumbuhan berkayu'}, {emoji:'💧',word:'مَاءٌ',meaning:'Air',scene:'Cairan untuk diminum'},
 {emoji:'🚪',word:'بَابٌ',meaning:'Pintu',scene:'Bagian untuk masuk ruangan'}, {emoji:'🪟',word:'نَافِذَةٌ',meaning:'Jendela',scene:'Tempat cahaya masuk'},
 {emoji:'🌷',word:'حَدِيقَةٌ',meaning:'Taman',scene:'Tempat dengan tanaman'}, {emoji:'📚',word:'مَكْتَبَةٌ',meaning:'Perpustakaan',scene:'Tempat membaca dan meminjam buku'},
 {emoji:'🪑',word:'كُرْسِيٌّ',meaning:'Kursi',scene:'Tempat untuk duduk'}, {emoji:'🎒',word:'حَقِيبَةٌ',meaning:'Tas',scene:'Tempat menyimpan perlengkapan'},
 {emoji:'🛏️',word:'سَرِيرٌ',meaning:'Tempat tidur',scene:'Perabot untuk tidur'}, {emoji:'🍎',word:'تُفَّاحَةٌ',meaning:'Apel',scene:'Buah berwarna merah atau hijau'},
 {emoji:'🍞',word:'خُبْزٌ',meaning:'Roti',scene:'Makanan dari tepung'}, {emoji:'🐈',word:'قِطَّةٌ',meaning:'Kucing',scene:'Hewan peliharaan'}
]
function PictureGuessGame({level,onWin}:GameProps){
 const total=Math.min(7,4+Math.floor((level-1)/5))
 const questions=useMemo(()=>shuffle(pictureBank).slice(0,total),[level])
 const [round,setRound]=useState(0)
 const [score,setScore]=useState(0)
 const [selected,setSelected]=useState<string|null>(null)
 const [wrong,setWrong]=useState<string|null>(null)
 const [locked,setLocked]=useState(false)
 const [toast,setToast]=useState('Amati gambar, lalu pilih kosakata Arab yang sesuai.')
 const question=questions[round]
 const options=useMemo(()=>shuffle([question,...shuffle(pictureBank.filter(item=>item.word!==question.word)).slice(0,3)]),[question])
 const choose=(word:string)=>{
  if(locked)return
  if(word===question.word){const gained=100+level*8,nextScore=score+gained;setScore(nextScore);setSelected(word);setLocked(true);setToast(`Tepat! ${question.word} berarti ${question.meaning}. +${gained} poin.`);playFx('good');speakArabic(question.word);window.setTimeout(()=>{if(round+1>=total)onWin(nextScore+level*20);else{setRound(v=>v+1);setSelected(null);setWrong(null);setLocked(false);setToast('Gambar berikutnya! Tebak kosakata Arabnya.')}},850)}
  else{setWrong(word);setToast('Belum tepat. Jawaban salah ditandai merah; coba pilihan lainnya.');playFx('bad');window.setTimeout(()=>setWrong(null),650)}
 }
 const retry=()=>{setRound(0);setScore(0);setSelected(null);setWrong(null);setLocked(false);setToast('Papan gambar baru siap. Amati lalu tebak!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${total} gambar per level • tebak kosakata Arab • jawaban benar menambah poin`}/>
  <div className="mg-picture-stats"><StatChip label="GAMBAR" value={`${round+1}/${total}`} icon="🖼️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PROGRES" value={`${Math.round(round/total*100)}%`} icon="🎯"/></div>
  <div className="mg-picture-quiz"><div className="mg-picture-scene"><span>{question.emoji}</span><small>{question.scene}</small></div><div className="mg-picture-prompt"><span>TEBAK BAHASA ARABNYA</span><b>Apa nama gambar ini dalam bahasa Arab?</b><small>Pilih satu balok jawaban yang tepat.</small></div><div className="mg-picture-options">{options.map((option,i)=><button key={option.word} className={`${selected===option.word?'correct':''} ${wrong===option.word?'wrong':''}`} onClick={()=>choose(option.word)} disabled={locked}><small>{String.fromCharCode(65+i)}</small><b dir="rtl">{option.word}</b></button>)}</div><p className="mg-picture-toast">{toast}</p></div>
 </div>
}

function MemoryGame({level,onWin}:GameProps){
 const pairCount=Math.min(10,4+Math.floor((level-1)/2))
 const makeCards=()=>{const pool=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs;const chosen=shuffle(pool).slice(0,pairCount);return shuffle(chosen.flatMap((p,i)=>[{id:i*2,pair:i,label:p.ar,kind:'arabic'},{id:i*2+1,pair:i,label:p.id,kind:'meaning'}]))}
 const [cards,setCards]=useState(makeCards)
 const [flipped,setFlipped]=useState<number[]>([])
 const [matched,setMatched]=useState<number[]>([])
 const [moves,setMoves]=useState(0)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [time,setTime]=useState(Math.max(35,100-level*3))
 const [hint,setHint]=useState('Flip dua kartu dan cari pasangan Arab dengan artinya.')
 const [locked,setLocked]=useState(false)
 const [peekActive,setPeekActive]=useState(false)
 const [peekUsed,setPeekUsed]=useState(false)
 const peekTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const mismatchTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>{if(time<=0||matched.length===pairCount)return;const t=window.setTimeout(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,matched.length,pairCount])
 useEffect(()=>()=>{if(peekTimer.current)clearTimeout(peekTimer.current);if(mismatchTimer.current)clearTimeout(mismatchTimer.current)},[])
 const flip=(id:number)=>{
  if(locked||peekActive||flipped.includes(id)||matched.includes(cards.find(c=>c.id===id)?.pair??-1)||time<=0)return
  const next=[...flipped,id];setFlipped(next)
  if(next.length===2){setLocked(true);setMoves(v=>v+1);const a=cards.find(c=>c.id===next[0])!,b=cards.find(c=>c.id===next[1])!
   if(a.pair===b.pair){const done=[...matched,a.pair],streak=combo+1,gained=10*Math.min(6,streak);setMatched(done);setFlipped([]);setLocked(false);setCombo(streak);setScore(v=>v+gained);setHint(`✨ MATCH +${gained} • STREAK ×${streak}`);playFx('good');speakArabic(a.kind==='arabic'?a.label:b.label);if(done.length===pairCount)onWin(score+gained+Math.max(0,time)*2)}
   else{setCombo(0);setHint('Belum cocok! Coba ingat posisi kartu.');playFx('bad');mismatchTimer.current=window.setTimeout(()=>{setFlipped([]);setLocked(false)},480)}
  }
 }
 const peek=()=>{if(peekUsed||peekActive||time<=0)return;setPeekUsed(true);setPeekActive(true);setHint('👀 Peek aktif — hafalkan semua kartu!');playFx('click');peekTimer.current=window.setTimeout(()=>{setPeekActive(false);setHint('Lanjutkan mencocokkan kartu!')},1000)}
 const expired=time<=0&&matched.length<pairCount
 const retry=()=>{if(peekTimer.current)clearTimeout(peekTimer.current);if(mismatchTimer.current)clearTimeout(mismatchTimer.current);setCards(makeCards());setFlipped([]);setMatched([]);setMoves(0);setScore(0);setCombo(0);setTime(Math.max(35,100-level*3));setHint('Mulai lagi!');setLocked(false);setPeekActive(false);setPeekUsed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan • flip cepat • streak multiplier • selesaikan sebelum timer habis`}/>
  {expired?<FailurePanel title="Waktu habis!" detail={`Kamu menemukan ${matched.length} dari ${pairCount} pasangan dan mengumpulkan ${score} skor. Coba gunakan Peek pada saat yang tepat.`} onRetry={retry}/>:<>
   <div className="mg-memory-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🃏"/><StatChip label="STREAK" value={`×${combo}`} icon="🔥"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/></div>
   <div className="mg-memory-toolbar"><span>{moves} langkah</span><button onClick={peek} disabled={peekUsed||peekActive}>{peekActive?'👀 Mengintip...':peekUsed?'Peek terpakai':'👀 Peek 1 detik'}</button></div>
   <div className="mg-memory-grid-level" style={{gridTemplateColumns:`repeat(${pairCount<=5?4:pairCount<=8?4:5},minmax(0,1fr))`}}>{cards.map(card=>{const show=peekActive||flipped.includes(card.id)||matched.includes(card.pair);return <button key={card.id} className={`mg-memory-card-3d ${show?'flipped':''} ${matched.includes(card.pair)?'paired':''} ${peekActive?'peek-show':''}`} onClick={()=>flip(card.id)} disabled={matched.includes(card.pair)||locked||peekActive}><span className="memory-card-inner"><span className="memory-card-back">✦</span><span className={`memory-card-front ${card.kind==='arabic'?'arabic':''}`} dir={card.kind==='arabic'?'rtl':'ltr'}>{show?card.label:'?'}</span></span></button>})}</div>
   <div className="mg-toast">{hint}</div><div className="mg-card-track"><i style={{width:`${matched.length/pairCount*100}%`}}/></div>
  </>}
 </div>
}


type HuntWord={word:string;clue:string;meaning:string;sentence:string;path?:string[]}
const huntBank:HuntWord[]=[
 {word:'كِتَابٌ',clue:'Benda untuk membaca pelajaran',meaning:'Buku',sentence:'أَقْرَأُ ______ فِي الْفَصْلِ'}, {word:'قَلَمٌ',clue:'Alat untuk menulis',meaning:'Pulpen',sentence:'أَكْتُبُ الدَّرْسَ بِـ ______'},
 {word:'مَدْرَسَةٌ',clue:'Tempat murid belajar',meaning:'Sekolah',sentence:'أَذْهَبُ إِلَى ______ صَبَاحًا'}, {word:'مَسْجِدٌ',clue:'Tempat untuk salat berjamaah',meaning:'Masjid',sentence:'أُصَلِّي فِي ______'},
 {word:'بَيْتٌ',clue:'Tempat tinggal keluarga',meaning:'Rumah',sentence:'أَرْجِعُ إِلَى ______ بَعْدَ الدِّرَاسَةِ'}, {word:'مُعَلِّمٌ',clue:'Orang yang mengajar',meaning:'Guru',sentence:'يَشْرَحُ ______ الدَّرْسَ'},
 {word:'طَالِبٌ',clue:'Orang yang belajar',meaning:'Murid laki-laki',sentence:'يَقْرَأُ ______ الْكِتَابَ'}, {word:'سَيَّارَةٌ',clue:'Kendaraan beroda empat',meaning:'Mobil',sentence:'تَقِفُ ______ أَمَامَ الْبَيْتِ'},
 {word:'شَجَرَةٌ',clue:'Tumbuhan berkayu',meaning:'Pohon',sentence:'تَنْمُو ______ فِي الْحَدِيقَةِ'}, {word:'مَاءٌ',clue:'Minuman yang bening',meaning:'Air',sentence:'أَشْرَبُ ______ كُلَّ يَوْمٍ'},
 {word:'كَبِيرٌ',clue:'Lawan kata kecil',meaning:'Besar',sentence:'الْبَيْتُ ______ وَجَمِيلٌ'}, {word:'جَمِيلٌ',clue:'Memiliki keindahan',meaning:'Indah',sentence:'الْبُسْتَانُ ______ جِدًّا'},
 {word:'يَكْتُبُ',clue:'Kegiatan menulis',meaning:'Ia sedang menulis',sentence:'الطَّالِبُ ______ وَاجِبَهُ'}, {word:'يَقْرَأُ',clue:'Kegiatan membaca',meaning:'Ia sedang membaca',sentence:'أَحْمَدُ ______ قِصَّةً'},
 {word:'فِي',clue:'Kata depan bermakna di/dalam',meaning:'Di dalam',sentence:'الْكِتَابُ ______ الْحَقِيبَةِ'}, {word:'مِنْ',clue:'Kata depan bermakna asal',meaning:'Dari',sentence:'أَرْجِعُ ______ الْمَدْرَسَةِ'},
 {word:'طُلَّابٌ',clue:'Bentuk jamak dari طَالِبٌ',meaning:'Para murid',sentence:'______ فِي الْفَصْلِ'}, {word:'مُعَلِّمَةٌ',clue:'Bentuk muannats dari مُعَلِّمٌ',meaning:'Guru perempuan',sentence:'______ اللُّغَةَ الْعَرَبِيَّةَ'},
 {word:'فَصْلٌ',clue:'Ruangan untuk belajar',meaning:'Kelas',sentence:'الطُّلَّابُ يَجْلِسُونَ فِي ______'}, {word:'حَدِيقَةٌ',clue:'Tempat dengan banyak tanaman',meaning:'Taman',sentence:'نَلْعَبُ فِي ______ بَعْدَ الدَّرْسِ'}
]
const arabicLetters=Array.from('ابتثجحخدذرزسشصضطظعغفقكلمنهوي')
const stripHarakat=(s:string)=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')
function makeWordSearch(level:number){
 const easy=level<=5,size=easy?5:15+Math.floor((level-1)/10)
 const pool=easy?huntBank.filter(w=>Array.from(stripHarakat(w.word)).length<=5).slice(0,12):level<=10?huntBank.slice(3,15):level<=15?huntBank.slice(6,18):huntBank.slice(10)
 const eligible=pool.filter(w=>Array.from(stripHarakat(w.word)).length<=size)
 const dirs:[number,number][]=easy?[[0,1],[1,0]]:[[0,1],[1,0],[1,1],[0,-1],[-1,1]]
 const build=(attempt:number)=>{
  const chosen=seededShuffle(eligible,`word-hunt-five-${level}-${attempt}`).slice(0,easy?3:5)
  const grid:string[][]=Array.from({length:size},()=>Array(size).fill(''));const placed:HuntWord[]=[]
  for(const target of chosen){const chars=Array.from(stripHarakat(target.word)),cand:{r:number;c:number;dr:number;dc:number}[]=[]
   for(const [dr,dc] of dirs)for(let r=0;r<size;r++)for(let c=0;c<size;c++){const er=r+dr*(chars.length-1),ec=c+dc*(chars.length-1);if(er>=0&&er<size&&ec>=0&&ec<size)cand.push({r,c,dr,dc})}
   const spot=seededShuffle(cand,`wh-${level}-${attempt}-${target.word}`).find(({r,c,dr,dc})=>chars.every((ch,i)=>!grid[r+dr*i][c+dc*i]||grid[r+dr*i][c+dc*i]===ch))
   if(!spot)return null
   chars.forEach((ch,i)=>{grid[spot.r+spot.dr*i][spot.c+spot.dc*i]=ch});placed.push({...target,path:chars.map((_,i)=>`${spot.r+spot.dr*i}-${spot.c+spot.dc*i}`)})}
  return placed.length===(easy?3:5)?{grid,placed}:null}
 let res=null as ReturnType<typeof build>;for(let a=0;a<40&&!res;a++)res=build(a)
 if(!res){const grid:string[][]=Array.from({length:size},()=>Array(size).fill('')),placed:HuntWord[]=[];eligible.slice(0,easy?3:5).forEach((t,row)=>{const chars=Array.from(stripHarakat(t.word));chars.forEach((ch,i)=>{grid[row][i]=ch});placed.push({...t,path:chars.map((_,i)=>`${row}-${i}`)})});res={grid,placed}}
 const {grid,placed}=res,fill=seededRandom(`word-hunt-fill-fixed-${level}`)
 for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!grid[r][c])grid[r][c]=arabicLetters[Math.floor(fill()*arabicLetters.length)]
 return {grid,targets:placed}
}

function WordHuntGame({level,onWin}:GameProps){
 const puzzle=useMemo(()=>makeWordSearch(level),[level])
 const [start,setStart]=useState<[number,number]|null>(null)
 const [found,setFound]=useState<string[]>([])
 const [highlighted,setHighlighted]=useState<string[]>([])
 const [hinted,setHinted]=useState<string[]>([])
 const [time,setTime]=useState(Math.max(45,120-level*3))
 const [score,setScore]=useState(0)
 const [powerups,setPowerups]=useState({hint:1,time:1})
 const [toast,setToast]=useState('Sapu huruf dengan drag dari awal sampai akhir kata, atau klik huruf awal lalu huruf akhir.')
 const [floating,setFloating]=useState('')
 const pointerStart=useRef<[number,number]|null>(null)
 const skipClick=useRef(false)
 useEffect(()=>{if(time<=0||found.length===puzzle.targets.length)return;const t=window.setTimeout(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,found.length,puzzle.targets.length])
 useEffect(()=>{if(!hinted.length)return;const t=window.setTimeout(()=>setHinted([]),1600);return()=>window.clearTimeout(t)},[hinted])
 const completeSelection=(from:[number,number],to:[number,number])=>{
  if(found.length===puzzle.targets.length)return
  const [sr,sc]=from,[r,c]=to,dr=r-sr,dc=c-sc,steps=Math.max(Math.abs(dr),Math.abs(dc))
  if(steps===0){setStart(null);return}
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){setToast('Garis harus lurus: mendatar, tegak, atau diagonal.');setStart(null);return}
  const rr=dr/steps,cc=dc/steps,word=Array.from({length:steps+1},(_,i)=>puzzle.grid[sr+rr*i][sc+cc*i]).join(''),normalized=stripHarakat(word)
  const selectedPath=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`);const match=puzzle.targets.find(t=>!found.includes(t.word)&&(stripHarakat(t.word)===normalized||Array.from(stripHarakat(t.word)).reverse().join('')===normalized)&&t.path&&(t.path.join('|')===selectedPath.join('|')||[...t.path].reverse().join('|')===selectedPath.join('|')))
  if(match){const next=[...found,match.word],path=selectedPath,gained=100+comboBonus(level);setHighlighted(v=>Array.from(new Set([...v,...path])));setFound(next);setScore(v=>v+gained);setFloating(`+${gained} · ${match.meaning}`);setToast(`✨ ${match.word} ditemukan! ${match.meaning} · +${gained} skor.`);playFx('good');if(next.length===puzzle.targets.length)onWin(score+gained+next.length*10);window.setTimeout(()=>setFloating(''),900)}else{setToast('Belum cocok. Coba sapu kata lain sesuai petunjuk.');playFx('bad')}
  setStart(null)
 }
 const choose=(r:number,c:number)=>{if(!start){setStart([r,c]);setToast('Sekarang pilih huruf terakhir pada garis lurus yang sama.');return}completeSelection(start,[r,c])}
 const onPointerDown=(e:ReactPointerEvent<HTMLDivElement>)=>{const target=(e.target as HTMLElement).closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;e.currentTarget.setPointerCapture(e.pointerId);pointerStart.current=[Number(target.dataset.row),Number(target.dataset.col)]}
 const onPointerUp=(e:ReactPointerEvent<HTMLDivElement>)=>{const from=pointerStart.current;pointerStart.current=null;if(!from)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;const to:[number,number]=[Number(target.dataset.row),Number(target.dataset.col)];if(from[0]!==to[0]||from[1]!==to[1]){skipClick.current=true;completeSelection(from,to);window.setTimeout(()=>{skipClick.current=false},0)}}
 const useHint=()=>{if(!powerups.hint)return;const target=puzzle.targets.find(t=>!found.includes(t.word));if(!target?.path)return;setPowerups(v=>({...v,hint:v.hint-1}));setHinted(target.path);setToast(`💡 Cahaya petunjuk menunjukkan lokasi kata: ${target.meaning}.`);playFx('click')}
 const addTime=()=>{if(!powerups.time)return;setPowerups(v=>({...v,time:v.time-1}));setTime(v=>v+10);setToast('+10 detik bonus!');playFx('good')}
 const expired=time<=0&&found.length<puzzle.targets.length
 const retry=()=>{setFound([]);setHighlighted([]);setHinted([]);setStart(null);setTime(Math.max(45,120-level*3));setScore(0);setPowerups({hint:1,time:1});setToast('Papan baru siap. Sapu kata-kata tersembunyi!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Papan huruf Arab ${puzzle.grid.length} × ${puzzle.grid.length} • swipe/drag • hint cahaya dan bonus waktu`}/>
  {expired?<FailurePanel title="Waktu pencarian habis" detail={`Kamu menemukan ${found.length}/${puzzle.targets.length} kata. Gunakan hint dan bonus waktu pada percobaan berikutnya.`} onRetry={retry}/>:<>
   <div className="mg-hunt-stats"><StatChip label="KATA DITEMUKAN" value={`${found.length}/${puzzle.targets.length}`} icon="🔎"/><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/></div>
   <div className="mg-hunt-powerups"><button disabled={!powerups.hint||found.length===puzzle.targets.length} onClick={useHint}>💡 Hint cahaya {powerups.hint?'· 1':'· habis'}</button><button disabled={!powerups.time} onClick={addTime}>⏳ +10 detik {powerups.time?'· 1':'· habis'}</button></div>
   <div className="mg-hunt-layout"><div dir="rtl" className={`mg-word-grid ${level<=5?'easy-grid':''}`} style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{pointerStart.current=null}}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} data-hunt-cell="true" data-row={r} data-col={c} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${hinted.includes(`${r}-${c}`)?'hint-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={()=>{if(skipClick.current){skipClick.current=false;return}choose(r,c)}}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">DAFTAR PETUNJUK</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p><span className="mg-hunt-plain" dir="rtl">{level<=5?stripHarakat(t.word)+' = '+t.meaning:''}</span><b>{t.clue}</b><small className="mg-hunt-sentence" dir="rtl">{t.sentence}</small><small>{found.includes(t.word)?t.word:'Tarik huruf untuk membentuk mufradat'}</small></p></div>)}</div><div className="mg-hint-box">Lengkapi kalimat Arab yang rumpang: pahami petunjuk artinya, lalu tarik garis pada kotak huruf untuk membentuk mufradat yang tepat. Kata bisa mendatar, tegak, atau diagonal.</div></aside></div>
   {floating&&<div className="mg-floating-reward">{floating}</div>}
  </>}
 </div>
}
function comboBonus(level:number){return Math.min(50,level*2)}

type SentenceSpec={tokens:string[];roles:string[];meaning:string;note:string}
const sentenceBank:SentenceSpec[]=[
 {tokens:['يَذْهَبُ','الطَّالِبُ','إِلَى','الْمَدْرَسَةِ'],roles:['Fi’il mudhari’','Fa’il','Harf jar','Isim majrur'],meaning:'Murid pergi ke sekolah.',note:'Kalimat terdiri atas fi’il, fa’il, harf jar, dan isim majrur.'},
 {tokens:['أَكْتُبُ','الدَّرْسَ','فِي','الدَّفْتَرِ'],roles:['Fi’il mudhari’','Maf’ul bih','Harf jar','Isim majrur'],meaning:'Aku menulis pelajaran di buku tulis.',note:'Perhatikan objek الدَّرْسَ dan frasa jar-majrur فِي الدَّفْتَرِ.'},
 {tokens:['تَقْرَأُ','فَاطِمَةُ','الْكِتَابَ'],roles:['Fi’il mudhari’','Fa’il','Maf’ul bih'],meaning:'Fatimah membaca buku.',note:'Fi’il mudhari’ diikuti fa’il dan maf’ul bih.'},
 {tokens:['الْمُعَلِّمُ','يَشْرَحُ','الدَّرْسَ'],roles:['Mubtada','Khabar berupa jumlah fi’liyyah','Maf’ul bih'],meaning:'Guru itu menjelaskan pelajaran.',note:'Khabar berupa jumlah fi’liyyah yang diawali يَشْرَحُ.'},
 {tokens:['فِي','الْفَصْلِ','طُلَّابٌ','كَثِيرُونَ'],roles:['Harf jar','Isim majrur','Mubtada muakhkhar','Na’t'],meaning:'Di kelas terdapat banyak murid.',note:'Frasa jar-majrur mendahului mubtada; na’t كَثِيرُونَ mengikuti طُلَّابٌ.'},
 {tokens:['كَتَبَ','أَحْمَدُ','الدَّرْسَ'],roles:['Fi’il madhi','Fa’il','Maf’ul bih'],meaning:'Ahmad telah menulis pelajaran.',note:'Jumlah fi’liyyah: fi’il diikuti fa’il marfu’ dan maf’ul bih manshub.'},
 {tokens:['يَقْرَأُ','الطَّالِبُ','الْكِتَابَ'],roles:['Fi’il mudhari’','Fa’il','Maf’ul bih'],meaning:'Murid membaca buku.',note:'يَقْرَأُ adalah fi’il mudhari’, الطَّالِبُ fa’il, dan الْكِتَابَ maf’ul bih.'},
 {tokens:['تَذْهَبُ','فَاطِمَةُ','إِلَى','الْمَدْرَسَةِ'],roles:['Fi’il mudhari’','Fa’il','Harf jar','Isim majrur'],meaning:'Fatimah pergi ke sekolah.',note:'إِلَى adalah huruf jar dan الْمَدْرَسَةِ menjadi isim majrur.'},
 {tokens:['شَرِبَ','الْوَلَدُ','الْمَاءَ'],roles:['Fi’il madhi','Fa’il','Maf’ul bih'],meaning:'Anak laki-laki itu telah minum air.',note:'الْوَلَدُ adalah pelaku, sedangkan الْمَاءَ adalah objek.'},
 {tokens:['يَفْتَحُ','الْمُعَلِّمُ','الْبَابَ'],roles:['Fi’il mudhari’','Fa’il','Maf’ul bih'],meaning:'Guru membuka pintu.',note:'Fi’il mudhari’ يَفْتَحُ diikuti fa’il dan maf’ul bih.'},
 {tokens:['كَانَ','الطَّالِبُ','مُجْتَهِدًا'],roles:['Fi’il nāsikh','Isim Kana','Khabar Kana'],meaning:'Murid itu dahulu rajin.',note:'Isim Kana tetap marfu’, sedangkan khabar Kana menjadi manshub.'},
 {tokens:['إِنَّ','الْمُعَلِّمَ','حَاضِرٌ'],roles:['Harf nāsikh','Isim Inna','Khabar Inna'],meaning:'Sesungguhnya guru itu hadir.',note:'Isim Inna manshub, sedangkan khabar Inna tetap marfu’.'},
 {tokens:['يَدْرُسُ','الطَّالِبُ','صَبَاحًا','فِي','الْمَكْتَبَةِ'],roles:['Fi’il mudhari’','Fa’il','Zharaf zaman','Harf jar','Isim majrur'],meaning:'Murid belajar pada pagi hari di perpustakaan.',note:'صَبَاحًا adalah zharaf zaman, sedangkan فِي الْمَكْتَبَةِ menunjukkan tempat.'},
 {tokens:['جَلَسَتْ','الْبِنْتُ','أَمَامَ','الْبَيْتِ'],roles:['Fi’il madhi','Fa’il','Zharaf makan','Mudhaf ilaih'],meaning:'Anak perempuan itu duduk di depan rumah.',note:'أَمَامَ adalah zharaf makan dan الْبَيْتِ menjadi mudhaf ilaih.'},
 {tokens:['جَاءَ','الطَّالِبُ','الْمُجْتَهِدُ'],roles:['Fi’il madhi','Fa’il / Man’ut','Na’t'],meaning:'Murid yang rajin itu datang.',note:'الْمُجْتَهِدُ adalah na’t yang mengikuti الطَّالِبُ.'},
 {tokens:['كِتَابُ','الطَّالِبِ','جَدِيدٌ'],roles:['Mudhaf','Mudhaf ilaih','Khabar'],meaning:'Buku murid itu baru.',note:'كِتَابُ الطَّالِبِ adalah susunan idhafah; الطَّالِبِ majrur.'},
 {tokens:['قَرَأَ','الطَّالِبُ','الْمُجْتَهِدُ','كِتَابَ','الْمُعَلِّمِ'],roles:['Fi’il madhi','Fa’il / Man’ut','Na’t','Maf’ul / Mudhaf','Mudhaf ilaih'],meaning:'Murid yang rajin itu membaca buku guru.',note:'Kalimat memuat jumlah fi’liyyah, na’t-man’ut, dan idhafah.'},
 {tokens:['إِنَّ','الطَّالِبَ','الْمُجْتَهِدَ','فِي','الْمَدْرَسَةِ'],roles:['Harf nāsikh','Isim Inna','Na’t','Harf jar','Khabar شبه جملة'],meaning:'Sesungguhnya murid yang rajin itu berada di sekolah.',note:'Isim Inna manshub; na’t mengikuti isim Inna; frasa jar-majrur menjadi khabar.'},
 {tokens:['جَاءَ','الْمُعَلِّمُ','وَ','الطَّالِبُ','نَفْسُهُ'],roles:['Fi’il madhi','Fa’il','Harf athaf','Ma’thuf','Taukid'],meaning:'Guru dan murid itu sendiri telah datang.',note:'وَ adalah huruf athaf; نَفْسُهُ merupakan taukid ma’nawi.'},
 {tokens:['كَانَ','الطَّالِبَانِ','مُجْتَهِدَيْنِ'],roles:['Fi’il nāsikh','Isim Kana mutsanna','Khabar Kana mutsanna'],meaning:'Dua murid itu dahulu rajin.',note:'Isim Kana mutsanna marfu’ dengan alif; khabar Kana mutsanna manshub dengan ya’.'}
]
type BoardQuiz = { word:string; prompt:string; options:string[]; correct:number }
type BoardPending = { player:number; tile:number; kind:'ladder'|'snake'; quiz:BoardQuiz }
function makeBoardQuiz(level:number,tile:number,kind:'ladder'|'snake'):BoardQuiz{
 const pool:Pair[]=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs
 const target=pool[(level*7+tile*3)%pool.length]
 const distractors=seededShuffle(pool.filter(p=>p.ar!==target.ar),`board-quiz-${level}-${tile}-${kind}`).slice(0,2).map(p=>p.id)
 const options=seededShuffle([target.id,...distractors],`board-quiz-order-${level}-${tile}-${kind}`)
 return {word:target.ar,prompt:kind==='ladder'?'Jawab benar untuk menaiki tangga.':'Jawab benar untuk menghindari ular.',options,correct:options.indexOf(target.id)}
}
type BoardPlayer={name:string;color:string;isBot?:boolean}
function SnakesAdventureGame({level,onWin,onEnterFullscreen,snakeRoster=[],onSnakeRoster}:GameProps){
 const {loseLife,restart}=useGameSession()
 const later=useGameTimers()
 const finish=100,cols=10,rows=10
 // Tangga dan ular disusun untuk papan 10x10, tanpa titik awal/akhir yang bertabrakan.
 const ladders:Record<number,number>={13:27,41:60,43:57,74:94,81:99,85:96}
 // Kepala dan ekor SVG mengikuti titik awal dan tujuan sebenarnya.
 const snakes:Record<number,number>={19:8,35:21,68:29,83:66,92:72,98:79}

 const [playerCount,setPlayerCount]=useState(1)
 const [nameInputs,setNameInputs]=useState(['Pemain 1','Pemain 2','Pemain 3','Pemain 4'])
 const [started,setStarted]=useState(snakeRoster.length>0)
 const [players,setPlayers]=useState<BoardPlayer[]>(snakeRoster)
 const [positions,setPositions]=useState<number[]>(()=>snakeRoster.length?snakeRoster.map(()=>1):[1,1])
 const positionsRef=useRef<number[]>(snakeRoster.length?snakeRoster.map(()=>1):[1,1])
 const [turn,setTurn]=useState(0)
 const [turnSerial,setTurnSerial]=useState(0)
 const [phase,setPhase]=useState<'quiz'|'roll'|'moving'|'won'|'lost'>('quiz')
 const [dice,setDice]=useState(1)
 const [rolling,setRolling]=useState(false)
 const [winner,setWinner]=useState<number|null>(null)
 const [score,setScore]=useState(0)
 const [wrongChoice,setWrongChoice]=useState<number|null>(null)
 const [message,setMessage]=useState('Jawab kuis terlebih dahulu untuk membuka dadu.')
 const winGuard=useRef(false)
 const quiz=useMemo(()=>limitQuestion(questionFor(1,turnSerial+1),4,`snakes-100-${turnSerial}`),[turnSerial])
 const current=players[turn]
 const isBot=!!current?.isBot
 const board=Array.from({length:rows},(_,row)=>{const fromBottom=rows-1-row;return Array.from({length:cols},(_,col)=>fromBottom%2===0?fromBottom*cols+col+1:fromBottom*cols+(cols-col))}).flat()
 const setPosition=(index:number,value:number)=>{const next=[...positionsRef.current];next[index]=value;positionsRef.current=next;setPositions(next)}
 const advanceTurn=()=>{if(!players.length)return;const next=(turn+1)%players.length;setTurn(next);setTurnSerial(v=>v+1);setPhase('quiz');setWrongChoice(null);setMessage(`Giliran ${players[next].name}. Jawab satu kuis untuk membuka dadu.`)}
 const finishGame=(index:number)=>{if(winGuard.current)return;winGuard.current=true;setWinner(index);setPhase(players[index]?.isBot?'lost':'won');setRolling(false);setMessage(`${players[index]?.name||'Pemain'} mencapai petak 100!`);playFx('good');if(!players[index]?.isBot)later(()=>onWin(score+180),2600)}
 const animateTo=(index:number,target:number,done:()=>void)=>{let cursor=positionsRef.current[index];const step=()=>{if(cursor===target){done();return}cursor+=Math.sign(target-cursor);setPosition(index,cursor);later(step,62)};step()}
 const afterLanding=(index:number,tile:number)=>{
  if(tile>=finish){finishGame(index);return}
  if(ladders[tile]){const destination=ladders[tile];setMessage(`Bagus! ${players[index].name} naik tangga dari ${tile} ke ${destination}.`);playFx('good');later(()=>animateTo(index,destination,()=>{if(destination>=finish)finishGame(index);else advanceTurn()}),240);return}
  if(snakes[tile]){const destination=snakes[tile];setMessage(`${players[index].name} bertemu ular di petak ${tile} dan meluncur ke ${destination}.${players[index].isBot?'':' −1 nyawa.'}`);if(!players[index].isBot){if(loseLife()===0)return}else playFx('bad');later(()=>animateTo(index,destination,()=>advanceTurn()),260);return}
  setMessage(`${players[index].name} berhenti di petak ${tile}. Giliran berikutnya.`);advanceTurn()
 }
 const rollDice=()=>{
  if(phase!=='roll'||rolling||!current)return
  setPhase('moving');setRolling(true);const n=1+Math.floor(Math.random()*6);setDice(n);playFx('dice')
  later(()=>{setRolling(false);const start=positionsRef.current[turn],target=Math.min(finish,start+n);setMessage(`${current.name} mendapat angka ${n}. Bidak bergerak...`);animateTo(turn,target,()=>{if(target>=finish)finishGame(turn);else afterLanding(turn,target)})},520)
 }
 const answerQuiz=(index:number)=>{
  if(phase!=='quiz'||isBot)return
  if(index===quiz.answer){setScore(v=>v+10);setPhase('roll');setWrongChoice(null);setMessage('Benar! Tombol lempar dadu sudah terbuka.');playFx('good')}
  else{setWrongChoice(index);setMessage('Belum tepat. −1 nyawa. Dadu terkunci dan giliran berpindah.');setPhase('moving');if(loseLife()>0)later(()=>advanceTurn(),850)}
 }
 const startGame=()=>{
  const human=Array.from({length:playerCount},(_,i)=>({name:nameInputs[i].trim()||`Pemain ${i+1}`,color:['#5d9fe3','#e6a45f','#a68bdc','#65b99a'][i]}))
  const roster:BoardPlayer[]=playerCount===1?[human[0],{name:'Bot AI',color:'#e58b9a',isBot:true}]:human
  onSnakeRoster?.(roster);setPlayers(roster);positionsRef.current=roster.map(()=>1);setPositions(roster.map(()=>1));setTurn(0);setTurnSerial(0);setDice(1);setScore(0);setWinner(null);winGuard.current=false;setPhase('quiz');setStarted(true);setMessage(`${roster[0].name}, jawab kuis untuk membuka dadu.`);onEnterFullscreen?.()
 }
 const reset=restart
 useEffect(()=>{if(!started||phase!=='quiz'||!isBot)return;const timer=later(()=>{const correct=seededRandom(`snakes-bot-quiz-${turnSerial}`)()>.22;if(correct){setPhase('roll');setMessage('Bot menjawab kuis dengan benar dan menyiapkan dadu.')}else{setMessage('Bot salah menjawab. Gilirannya terlewat.');advanceTurn()}},900);return()=>clearTimeout(timer)},[started,phase,isBot,turnSerial])
 useEffect(()=>{if(!started||phase!=='roll'||!isBot)return;const timer=later(()=>rollDice(),650);return()=>clearTimeout(timer)},[started,phase,isBot,turn,turnSerial])
 const activeTokens=(tile:number)=>players.map((player,i)=>positions[i]===tile?<span key={`${player.name}-${i}`} className="mg-snake99-token" style={{background:player.color}} title={player.name}>{i+1}</span>:null)
 const dicePips:Record<number,number[]>={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}
 const diceTransforms:Record<number,string>={1:'rotateX(0deg) rotateY(0deg)',2:'rotateX(-90deg) rotateY(0deg)',3:'rotateX(0deg) rotateY(-90deg)',4:'rotateX(0deg) rotateY(90deg)',5:'rotateX(90deg) rotateY(0deg)',6:'rotateX(0deg) rotateY(180deg)'}
 const diceFace=(value:number)=><div className={`mg-snake-dice-face face-${value}`} key={value}>{Array.from({length:9},(_,i)=><i key={i} className={dicePips[value].includes(i)?'pip on':'pip'}/>)}</div>
 if(!started)return <div className="mg-game-stage mg-snake81-stage"><div className="mg-snake81-intro"><span className="mg-snake81-mark">🐍</span><div><small>BOARD ADVENTURE</small><h3>Ular Tangga Arab</h3><p>Satu papan utama · 100 petak · jawab kuis sebelum melempar dadu · 5 nyawa bersama</p></div></div><div className="mg-snake99-setup"><h3>Siapa yang akan bermain?</h3><div className="mg-snake99-count">{[1,2,3,4].map(n=><button key={n} className={playerCount===n?'active':''} onClick={()=>setPlayerCount(n)}>{n}<small>{n===1?'Pemain + Bot':`${n} pemain`}</small></button>)}</div><div className="mg-snake99-names">{Array.from({length:playerCount},(_,i)=><label key={i}>Nama Pemain {i+1}<input value={nameInputs[i]} maxLength={18} onChange={e=>setNameInputs(old=>old.map((v,j)=>j===i?e.target.value:v))} placeholder={`Pemain ${i+1}`}/></label>)}</div>{playerCount===1&&<p className="mg-snake99-bot-note">Mode satu pemain akan ditemani Bot AI.</p>}<button className="mg-primary mg-snake99-start" onClick={startGame}>Mulai papan <ArrowRight size={16}/></button></div></div>
 return <div className="mg-game-stage mg-snake81-stage"><div className="mg-snake81-heading"><div><small>BOARD ADVENTURE</small><h3>Ular Tangga Arab</h3><p>100 petak · jawab kuis → lempar dadu → naik tangga atau turun ular</p></div><span className="mg-snake81-finish-pill">🏁 PETAK 100</span></div>
  <div className="mg-snake99-stats"><StatChip label="PAPAN" value="100 PETAK" icon="🎲"/><StatChip label="GILIRAN" value={current?.name||'—'} icon="👣"/><StatChip label="DADU" value={String(dice)} icon="🎲"/><StatChip label="POIN" value={String(score)} icon="⭐"/></div>
  <div className="mg-snake99-layout"><div className="mg-snake99-board-wrap mg-snake-illustrated-wrap">
   <div className="mg-snake-board-ribbon"><span>🐍 ULAR TANGGA</span><small>Petualangan kosakata Arab</small></div>
   <div className="mg-snake99-board-top"><b>🌱 START · 1</b><b>FINISH · 100 🏆</b></div>
   <div className="mg-snake99-board"><SnakeArtwork snakes={snakes} ladders={ladders}/>
   {board.map(n=><div key={n} className={`mg-snake99-cell ${(Math.floor((n-1)/cols)+(n-1)%cols)%2?'alt':''} ${ladders[n]?'ladder':''} ${snakes[n]?'snake':''} ${n===100?'finish':''} ${n===1?'start':''}`}><small>{n}</small>{ladders[n]&&<span className="mg-snake81-tile-mark up">↑</span>}{snakes[n]&&<span className="mg-snake81-tile-mark down">↓</span>}{n===100&&<strong>🏆</strong>}<div>{activeTokens(n)}</div></div>)}
   </div>
   <div className="mg-snake99-legend"><span>🪜 Tangga: naik</span><span>🐍 Ular: turun</span>{players.map((player,i)=><span key={`${player.name}-${i}`}><i style={{background:player.color}}/>{player.name}</span>)}</div>
  </div><aside className="mg-snake99-side"><div className="mg-snake99-player-list">{players.map((player,i)=><div key={`${player.name}-${i}`} className={turn===i?'active':''}><i style={{background:player.color}}/><span><b>{player.name}</b><small>Petak {positions[i]||1}</small></span><strong>{Math.round((positions[i]||1)/100*100)}%</strong></div>)}</div>
    <div className="mg-snake99-turn"><span>{isBot?'🤖 BOT AI':`GILIRAN ${current?.name||''}`}</span><p>{message}</p></div>
    <div className={`mg-snake-dice-panel ${phase!=='roll'&&!rolling?'locked':''}`} aria-label={`Dadu ${dice}, ${phase==='quiz'?'terkunci':'siap'}`}>
     <div className={`mg-snake-dice-scene ${rolling?'rolling':''}`}><div className="mg-snake-dice-cube" style={rolling?undefined:{transform:diceTransforms[dice]}}>
      {diceFace(1)}{diceFace(2)}{diceFace(3)}{diceFace(4)}{diceFace(5)}{diceFace(6)}
     </div></div>
     <div className="mg-snake-dice-meta"><small>DADU 3D</small><b>{phase==='quiz'?'TERKUNCI':rolling?'BERPUTAR':phase==='roll'?'SIAP DILEMPAR':phase==='moving'?'BIDAK BERGERAK':'SELESAI'}</b><span>{phase==='quiz'?'Jawab kuis untuk membuka dadu':rolling?'Dadu sedang berputar':phase==='roll'?'Jawaban benar, dadu terbuka':phase==='moving'?'Bidak bergerak sesuai angka dadu':'Permainan selesai'}</span></div>
    </div>
    {phase==='quiz'&&<div className="mg-snake99-quiz"><small>1 SOAL SEBELUM LEMPAR DADU</small><p>{quiz.prompt}</p><b dir="rtl" className="arabic">{quiz.arabic}</b><div>{quiz.options.map((option,i)=><button key={i} disabled={isBot} className={wrongChoice===i?'wrong':''} onClick={()=>answerQuiz(i)}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div>{isBot&&<em>Bot sedang menjawab otomatis...</em>}</div>}
    {phase==='roll'&&!isBot&&<button className="mg-primary mg-snake99-roll" onClick={rollDice} disabled={rolling}>🎲 {rolling?'Dadu berputar...':'Benar! Lempar dadu'}</button>}
    {phase==='roll'&&isBot&&<p className="mg-snake99-bot-note">Bot menjawab benar. Dadu akan dilempar otomatis.</p>}
    {phase==='moving'&&<div className="mg-snake99-wait">{rolling?'🎲 Dadu berputar dan bidak bergerak...':'Giliran sedang diproses...'}</div>}
    {phase==='lost'&&<FailurePanel title="Bot lebih dulu mencapai petak 100!" detail="Permainan selesai. Coba lagi dan kumpulkan poin kuis." onRetry={reset}/>}
    {phase!=='won'&&<button className="mg-text-button" onClick={reset}>Mulai ulang papan</button>}
   </aside></div>
  {phase==='won'&&<div className="mg-snake99-victory-overlay"><div className="mg-snake99-victory"><div className="mg-snake99-confetti">✦ ✧ ✦ ✧ ✦ ✧ ✦</div><span>🏆</span><h3>SELAMAT, ANDA MENANG!</h3><b>+20 XP</b><p>{players[winner??0]?.name} berhasil mencapai petak 100. Selamat!</p><div className="mg-snake99-confetti">✧ ✦ ✧ ✦ ✧ ✦ ✧</div></div></div>}
 </div>
}

function WordMatchPairsGame({level,onWin}:GameProps){
 const {loseLife,restart}=useGameSession()
 const later=useGameTimers()
 const pairCount=Math.min(10,4+Math.floor((level-1)/2))
 const source=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs
 const fixedPairs=useMemo(()=>seededShuffle(source,`word-match-${level}`).slice(0,pairCount),[level])
 const fixedRightOrder=useMemo(()=>seededShuffle(Array.from({length:pairCount},(_,i)=>i),`word-match-order-${level}`),[level])
 const [pairs,setPairs]=useState<Pair[]>(()=>fixedPairs)
 const [rightOrder,setRightOrder]=useState<number[]>(()=>fixedRightOrder)
 const [left,setLeft]=useState<number|null>(null)
 const [matched,setMatched]=useState<number[]>([])
 const [score,setScore]=useState(0)
 const [moves,setMoves]=useState(0)
 const [wrongLeft,setWrongLeft]=useState<number|null>(null)
 const [wrongRight,setWrongRight]=useState<number|null>(null)
 const [toast,setToast]=useState('Pilih satu kata Arab di kolom kiri, lalu pilih arti yang sesuai di kolom kanan.')
 const [complete,setComplete]=useState(false)
 const resolvePair=(leftIndex:number,idx:number)=>{
  if(matched.includes(idx)||matched.includes(leftIndex)||complete||!pairs[leftIndex])return
  setMoves(v=>v+1)
  if(leftIndex===idx){const next=[...matched,idx],gained=10+Math.min(20,matched.length*2),nextScore=score+gained;setMatched(next);setScore(nextScore);setLeft(null);setToast(`Benar! ${pairs[idx].ar} = ${pairs[idx].id}. +${gained} poin.`);playFx('good');speakArabic(pairs[idx].ar);if(next.length===pairCount){setComplete(true);later(()=>onWin(nextScore+level*5),550)}}
  else{setWrongLeft(leftIndex);setWrongRight(idx);setLeft(null);setToast('Pasangan belum tepat. Kartu merah berarti salah. Coba pasangan lainnya!');loseLife();later(()=>{setWrongLeft(null);setWrongRight(null)},520)}
 }
 const matchRight=(idx:number)=>{if(left!==null)resolvePair(left,idx)}
 const reset=restart
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan mufradat • dua kolom kartu • salah −1 nyawa • 5 nyawa per sesi`}/>
  <div className="mg-match-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🧩"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PILIHAN" value={String(moves)} icon="👆"/><StatChip label="SISA" value={String(pairCount-matched.length)} icon="📚"/></div>
  <div className="mg-match-progress"><i style={{width:`${matched.length/pairCount*100}%`}}/></div>
  <div className="mg-match-arena mg-match-no-timer"><div className="mg-match-side"><h4>مُفْرَدَاتٌ — KATA ARAB</h4>{pairs.map((p,i)=><button key={i} draggable={!matched.includes(i)} className={`mg-pair-card arabic ${left===i?'selected':''} ${matched.includes(i)?'matched':''} ${wrongLeft===i?'wrong':''}`} disabled={matched.includes(i)||complete} onClick={()=>setLeft(i)} onDragStart={e=>{setLeft(i);e.dataTransfer.setData('text/plain',String(i))}}>{p.ar}</button>)}</div><div className="mg-match-connector">{pairs.map((p,i)=><span key={i} className={matched.includes(i)?'connected':''}>{matched.includes(i)?'✓':'↔'}</span>)}</div><div className="mg-match-side"><h4>ARTI BAHASA INDONESIA</h4>{rightOrder.map(i=><button key={i} className={`mg-pair-card ${matched.includes(i)?'matched':''} ${wrongRight===i?'wrong':''}`} disabled={matched.includes(i)||complete} onClick={()=>matchRight(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const raw=e.dataTransfer.getData('text/plain');const id=Number(raw);if(raw!==''&&Number.isInteger(id))resolvePair(id,i)}}>{pairs[i].id}</button>)}</div></div>
  <p className="mg-game-instruction">{toast}</p>{complete&&<div className="mg-match-complete"><b>Semua pasangan ditemukan!</b><span>Skor akhir: {score}</span><button className="mg-primary" onClick={()=>onWin(score+level*5)}>Selesaikan level <ArrowRight size={14}/></button></div>}<button className="mg-text-button" onClick={reset}>Ulangi papan tetap</button>
 </div>
}

type SentenceBlock={id:string;word:string;tokenIndex:number|null}
function buildSentenceBlocks(spec:SentenceSpec,round:number,level:number):SentenceBlock[]{
 const pool=[...vocabPairs.map(p=>p.ar),...sentenceBank.flatMap(s=>s.tokens)].filter(w=>!spec.tokens.includes(w)&&!w.includes(' ')).filter((w,i,a)=>a.indexOf(w)===i)
 const decoys=seededShuffle(pool,`sentence-builder-decoys-${level}-${round}`).slice(0,level<=5?0:level<=10?3:4)
 return seededShuffle([...spec.tokens.map((word,i)=>({id:`r${round}-t${i}`,word,tokenIndex:i})),...decoys.map((word,i)=>({id:`r${round}-d${i}`,word,tokenIndex:null}))],`sentence-builder-tray-${level}-${round}`)
}
function sentenceBoardSize(spec:SentenceSpec,level:number){
 return level<=5?{cols:spec.tokens.length,rows:1}:{cols:Math.max(5,spec.tokens.length+1),rows:4}
}
function emptySentenceBoard(spec:SentenceSpec,level:number):(SentenceBlock|null)[][]{
 const {rows,cols}=sentenceBoardSize(spec,level)
 return Array.from({length:rows},()=>Array.from({length:cols},()=>null))
}
function validateSentencePlacement(board:(SentenceBlock|null)[][],block:SentenceBlock,row:number,col:number,wordCount:number):string|null{
 if(board[row][col])return 'Kotak sudah terisi.'
 if(block.tokenIndex===null)return 'Balok pengecoh bukan bagian dari kalimat.'
 const anchor=col-block.tokenIndex
 const occupied=board.flatMap((cells,r)=>cells.flatMap((item,c)=>item?[{item,r,c}]:[]))
 if(anchor<0||anchor+wordCount>board[row].length||occupied.some(({item,r,c})=>r!==row||c-(item.tokenIndex??0)!==anchor)){
  return 'Posisi atau urutan belum tepat. Susun kata dalam satu baris dari kanan ke kiri.'
 }
 return null
}
function SentenceBuilderGame({level,onWin}:GameProps){
 const {loseLife}=useGameSession()
 const later=useGameTimers()
 const group=Math.floor((level-1)/5),roundCount=group===0?1:group===1?3:group===2?4:5
 const specs=useMemo(()=>group===0?[sentenceBank[2]]:Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+(((level-1)%5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [board,setBoard]=useState<(SentenceBlock|null)[][]>(()=>emptySentenceBoard(specs[0],level))
 const [tray,setTray]=useState<SentenceBlock[]>(()=>buildSentenceBlocks(specs[0],0,level))
 const [selected,setSelected]=useState<string|null>(null)
 const [score,setScore]=useState(0)
 const [clearingRow,setClearingRow]=useState<number|null>(null)
 const [feedback,setFeedback]=useState('Pilih balok dan letakkan kata-kata pada satu baris, dari kanan ke kiri.')
 const [isWrong,setIsWrong]=useState(false)
 const lock=useRef(false)
 const spec=specs[round],{rows,cols}=sentenceBoardSize(spec,level)
 const place=(id:string,row:number,col:number)=>{
  if(lock.current)return
  const block=tray.find(b=>b.id===id);if(!block)return
  const reject=(message:string)=>{setFeedback(message+' −1 nyawa.');setIsWrong(true);setSelected(null);loseLife()}
  const error=validateSentencePlacement(board,block,row,col,spec.tokens.length)
  if(error){reject(error);return}
  const anchor=col-(block.tokenIndex??0)
  const next=board.map(r=>[...r]);next[row][col]=block
  setBoard(next);setTray(v=>v.filter(b=>b.id!==id));setSelected(null);setIsWrong(false)
  if(spec.tokens.every((word,i)=>next[row][anchor+i]?.word===word)){
   lock.current=true;setClearingRow(row);const gained=120+level*8,nextScore=score+gained
   setScore(nextScore);setFeedback(`Kalimat terbentuk! +${gained} poin`);playFx('good')
   later(()=>{
    if(round+1>=roundCount){onWin(nextScore);return}
    const nextRound=round+1;setRound(nextRound);setBoard(emptySentenceBoard(specs[nextRound],level));setTray(buildSentenceBlocks(specs[nextRound],nextRound,level))
    setClearingRow(null);lock.current=false;setFeedback('Ronde berikutnya! Susun balok menjadi kalimat baru.')
   },850)
  }else{setFeedback('Tepat! Lanjutkan dengan balok berikutnya.');playFx('click')}
 }
 const remove=(row:number,col:number)=>{
  if(lock.current)return
  const block=board[row][col];if(!block)return
  const next=board.map(r=>[...r]);next[row][col]=null;setBoard(next);setTray(v=>[...v,block]);setSelected(null);setIsWrong(false);setFeedback('Balok dikembalikan ke persediaan.')
 }
 const resetBoard=()=>{if(lock.current)return;setBoard(emptySentenceBoard(spec,level));setTray(buildSentenceBlocks(spec,round,level));setSelected(null);setIsWrong(false);setFeedback('Papan dibersihkan. Nyawa tetap sama.')}
 return <div className="mg-game-stage mg-sb-stage">
  <div className="mg-sb-heading"><b>Level {level}/20 · {['Easy','Medium','Hard','Expert'][group]}</b><span>Papan {cols} × {rows} · {spec.tokens.length} kata</span></div>
  <div className="mg-sb-stats"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="🧱"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="BALOK TRAY" value={String(tray.length)} icon="🔤"/></div>
  <div className="mg-sb-prompt"><span>TERJEMAHAN TARGET</span><b>{spec.meaning}</b><small>Susun {spec.tokens.length} kata dalam satu baris dari kanan ke kiri.</small></div>
  <div className="mg-sb-layout">
   <div className="mg-sb-board-wrap"><div className="mg-sb-board-label"><b>PAPAN KALIMAT</b><span>← Arah baca</span></div><div className="mg-sb-board-scroll"><div className="mg-sb-board" dir="rtl" style={{gridTemplateColumns:`repeat(${cols},minmax(0,1fr))`,minWidth:`${cols*96}px`}}>
    {board.flatMap((row,r)=>row.map((block,c)=><button key={`${r}-${c}`} aria-label={`Baris ${r+1}, kolom ${c+1} dari kanan${block?', '+block.word:', kosong'}`} className={`mg-sb-cell ${block?'filled':''} ${clearingRow===r?'clearing':''}`} disabled={clearingRow!==null} onClick={()=>selected?place(selected,r,c):block?remove(r,c):setFeedback('Pilih balok dari persediaan terlebih dahulu.')} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(id)place(id,r,c)}}><span lang="ar">{block?.word||''}</span></button>))}
   </div></div></div>
   <aside className="mg-sb-side"><b>PERSEDIAAN BALOK</b><div className="mg-sb-tray" dir="rtl">{tray.map(block=><button key={block.id} lang="ar" draggable={clearingRow===null} disabled={clearingRow!==null} onDragStart={e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',block.id)}} aria-pressed={selected===block.id} className={selected===block.id?'selected':''} onClick={()=>setSelected(v=>v===block.id?null:block.id)}>{block.word}</button>)}</div>
    <p className="mg-sb-help">Tarik balok atau pilih balok, lalu klik kotak. Klik balok terpasang tanpa memilih balok lain untuk mengembalikannya.</p>
    <p className={`mg-sb-feedback ${isWrong?'wrong':''}`} role="status">{feedback}</p>
    <button className="mg-secondary" disabled={clearingRow!==null} onClick={resetBoard}>↶ Reset papan</button>
   </aside>
  </div>
 </div>
}

type PictureSentence={clues:string[];sentence:string;meaning:string;note:string;choices:string[]}
const pictureSentenceBank:PictureSentence[]=[
 {clues:['👦','🚶','🏫'],sentence:'يَذْهَبُ الْوَلَدُ إِلَى الْمَدْرَسَةِ',meaning:'Anak laki-laki pergi ke sekolah.',note:'يَذْهَبُ berarti pergi, الْوَلَدُ berarti anak laki-laki, dan إِلَى الْمَدْرَسَةِ berarti ke sekolah.',choices:['يَذْهَبُ الْوَلَدُ إِلَى الْمَدْرَسَةِ','يَقْرَأُ الْوَلَدُ الْكِتَابَ','يَجْلِسُ الْوَلَدُ فِي الْبَيْتِ']},
 {clues:['👧','📖','📘'],sentence:'تَقْرَأُ الْبِنْتُ الْكِتَابَ',meaning:'Anak perempuan membaca buku.',note:'تَقْرَأُ adalah membaca, الْبِنْتُ adalah anak perempuan, dan الْكِتَابَ adalah buku.',choices:['تَكْتُبُ الْبِنْتُ الدَّرْسَ','تَقْرَأُ الْبِنْتُ الْكِتَابَ','تَشْرَبُ الْبِنْتُ الْمَاءَ']},
 {clues:['👦','🍎','😋'],sentence:'يَأْكُلُ الْوَلَدُ التُّفَّاحَةَ',meaning:'Anak laki-laki memakan apel.',note:'يَأْكُلُ berarti makan, الْوَلَدُ adalah pelaku, dan التُّفَّاحَةَ adalah objek.',choices:['يَأْكُلُ الْوَلَدُ التُّفَّاحَةَ','يَشْرَبُ الْوَلَدُ الْمَاءَ','يَحْمِلُ الْوَلَدُ الْحَقِيبَةَ']},
 {clues:['👩','🍵','🥤'],sentence:'تَشْرَبُ الْمَرْأَةُ الْمَاءَ',meaning:'Perempuan itu meminum air.',note:'تَشْرَبُ adalah minum untuk subjek perempuan, الْمَرْأَةُ berarti perempuan, dan الْمَاءَ berarti air.',choices:['تَشْرَبُ الْمَرْأَةُ الْمَاءَ','تَأْكُلُ الْمَرْأَةُ التُّفَّاحَةَ','تَقْرَأُ الْمَرْأَةُ الْكِتَابَ']},
 {clues:['🧑‍🎓','🕌','🙏'],sentence:'يُصَلِّي الطَّالِبُ فِي الْمَسْجِدِ',meaning:'Murid itu salat di masjid.',note:'يُصَلِّي berarti salat, الطَّالِبُ berarti murid, dan فِي الْمَسْجِدِ berarti di masjid.',choices:['يَدْرُسُ الطَّالِبُ فِي الْفَصْلِ','يُصَلِّي الطَّالِبُ فِي الْمَسْجِدِ','يَلْعَبُ الطَّالِبُ فِي الْحَدِيقَةِ']},
 {clues:['👨‍🏫','📝','📚'],sentence:'يَشْرَحُ الْمُعَلِّمُ الدَّرْسَ',meaning:'Guru menjelaskan pelajaran.',note:'يَشْرَحُ berarti menjelaskan, الْمُعَلِّمُ adalah guru, dan الدَّرْسَ adalah pelajaran.',choices:['يَشْرَحُ الْمُعَلِّمُ الدَّرْسَ','يَكْتُبُ الطَّالِبُ الْوَاجِبَ','يَقْرَأُ الْمُعَلِّمُ الْكِتَابَ']},
 {clues:['👨','🚗','🏠'],sentence:'يَقُودُ الرَّجُلُ السَّيَّارَةَ',meaning:'Laki-laki itu mengendarai mobil.',note:'يَقُودُ berarti mengendarai, الرَّجُلُ berarti laki-laki, dan السَّيَّارَةَ berarti mobil.',choices:['يَشْتَرِي الرَّجُلُ الْخُبْزَ','يَقُودُ الرَّجُلُ السَّيَّارَةَ','يَفْتَحُ الرَّجُلُ الْبَابَ']},
 {clues:['👩','🏠','🧹'],sentence:'تُنَظِّفُ الْأُمُّ الْبَيْتَ',meaning:'Ibu membersihkan rumah.',note:'تُنَظِّفُ berarti membersihkan, الْأُمُّ berarti ibu, dan الْبَيْتَ berarti rumah.',choices:['تُنَظِّفُ الْأُمُّ الْبَيْتَ','تَطْبُخُ الْأُمُّ الطَّعَامَ','تَفْتَحُ الْأُمُّ النَّافِذَةَ']}
]
function PictureSentenceGame({level,onWin}:GameProps){
 const {loseLife,restart}=useGameSession()
 const later=useGameTimers()
 const group=Math.floor((level-1)/5),roundCount=group===0?3:group===1?4:group===2?5:6
 const questions=useMemo(()=>seededShuffle(pictureSentenceBank,`picture-guess-${level}`).slice(0,roundCount),[level])
 const [round,setRound]=useState(0)
 const [score,setScore]=useState(0)
 const [selected,setSelected]=useState<string|null>(null)
 const [wrong,setWrong]=useState<string|null>(null)
 const [locked,setLocked]=useState(false)
 const [penalty,setPenalty]=useState(0)
 const [feedback,setFeedback]=useState('Gabungkan petunjuk gambar untuk menebak satu kalimat Arab yang tepat.')
 const q=questions[round]
 const choose=(choice:string)=>{
  if(locked)return
  if(choice===q.sentence){const nextScore=score+120+level*6;setScore(nextScore);setSelected(choice);setLocked(true);setFeedback(`${q.meaning} ${q.note}`);playFx('good');later(()=>{if(round+1>=roundCount)onWin(nextScore);else{setRound(v=>v+1);setSelected(null);setWrong(null);setLocked(false);setFeedback('Petunjuk gambar berikutnya. Tebak kalimat Arabnya!')}},1250)}
  else{setWrong(choice);setScore(v=>Math.max(0,v-25));setPenalty(v=>v+1);setFeedback('Ups, belum tepat. −1 nyawa dan skor berkurang 25 ⭐ — tenang, coba lagi ya! Perhatikan pelaku, aktivitas, dan benda pada gambar.');loseLife();later(()=>setWrong(null),550)}
 }
 const retry=()=>{setRound(0);setScore(0);setSelected(null);setWrong(null);setLocked(false);setFeedback('Mulai lagi. Perhatikan gabungan gambar dan pilih kalimat yang sesuai.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`PICTURE GUESS • teka-teki gabungan gambar • tebak kalimat Arab berharakat`}/>
  <div className="mg-picture-stats"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="🖼️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PROGRES" value={`${Math.round(round/roundCount*100)}%`} icon="🎯"/></div>
  <div className="mg-rebus-card">{penalty>0&&<span key={penalty} className="mg-penalty">⭐ −25 poin, semangat! 💪</span>}<span className="mg-kicker">TEBAK KALIMAT DARI GAMBAR</span><p>Susun makna dari gabungan petunjuk berikut:</p><div className="mg-rebus-clues">{q.clues.map((clue,i)=><span key={`${round}-${i}`}><b>{clue}</b>{i<q.clues.length-1&&<small>+</small>}</span>)}</div><div className="mg-rebus-arrow">↓</div><div className="mg-rebus-options">{q.choices.map((choice,i)=><button key={choice} dir="rtl" className={`${selected===choice?'correct':''} ${wrong===choice?'wrong':''}`} disabled={locked} onClick={()=>choose(choice)}><small>{String.fromCharCode(65+i)}</small><b>{choice}</b></button>)}</div><p className={`mg-rebus-feedback ${locked?'correct':''}`}>{feedback}</p></div>
 </div>
}

function MemoryPairsGame({level,onWin}:GameProps){
 const {loseLife,restart}=useGameSession()
 const later=useGameTimers()
 const pairCount=level<=5?3:Math.min(10,4+Math.floor((level-1)/2))
 const pool=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs
 const fixedPairs=useMemo(()=>seededShuffle(pool,`memory-pairs-${level}`).slice(0,pairCount),[level])
 const fixedCards=useMemo(()=>seededShuffle(fixedPairs.flatMap((p,i)=>[{id:i*2,pair:i,label:p.ar,kind:'arabic' as const},{id:i*2+1,pair:i,label:p.id,kind:'meaning' as const}]),`memory-cards-${level}`),[level])
 const [cards,setCards]=useState(fixedCards)
 const [flipped,setFlipped]=useState<number[]>([])
 const [matched,setMatched]=useState<number[]>([])
 const [moves,setMoves]=useState(0)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [time,setTime]=useState(Math.max(55,115-level*2))
 const maxMoves=pairCount*3+3
 const [locked,setLocked]=useState(false)
 const [failed,setFailed]=useState(false)
 const [hintUsed,setHintUsed]=useState(false)
 const [hintPair,setHintPair]=useState<number|null>(null)
 const [feedback,setFeedback]=useState('Buka dua kartu. Cocokkan kata Arab dengan arti atau pasangan kaidahnya.')
 const mismatchTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const hintTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>{if(time<=0||matched.length===pairCount||failed)return;const t=later(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,matched.length,pairCount,failed])
 useEffect(()=>()=>{if(mismatchTimer.current)clearTimeout(mismatchTimer.current);if(hintTimer.current)clearTimeout(hintTimer.current)},[])
 const flip=(id:number)=>{
  if(locked||failed||time<=0||flipped.includes(id))return
  const card=cards.find(c=>c.id===id);if(!card||matched.includes(card.pair))return
  const next=[...flipped,id];setFlipped(next)
  if(next.length===2){setLocked(true);const nextMoves=moves+1;setMoves(nextMoves);const a=cards.find(c=>c.id===next[0])!,b=cards.find(c=>c.id===next[1])!
   if(a.pair===b.pair){const done=[...matched,a.pair],streak=combo+1,gained=10*Math.min(6,streak),nextScore=score+gained;setMatched(done);setFlipped([]);setLocked(false);setCombo(streak);setScore(nextScore);setFeedback(`Pasangan cocok! +${gained} poin · streak ×${streak}`);playFx('good');speakArabic(a.kind==='arabic'?a.label:b.label);if(done.length===pairCount)later(()=>onWin(nextScore+time*2),450);else if(nextMoves>=maxMoves)setMoves(0)}
   else{setCombo(0);setFeedback('Belum cocok. Kartu akan menutup kembali. Perhatikan posisi pasangan!');loseLife();mismatchTimer.current=later(()=>{setFlipped([]);setLocked(false);if(nextMoves>=maxMoves)setMoves(0)},650)}
  }
 }
 const hint=()=>{if(hintUsed||failed||matched.length===pairCount)return;const pair=fixedPairs.findIndex((_,i)=>!matched.includes(i));if(pair<0)return;setHintUsed(true);setHintPair(pair);setFeedback('Petunjuk: satu pasangan yang belum ditemukan dibuka sebentar.');playFx('click');hintTimer.current=later(()=>setHintPair(null),1400)}
 const retry=restart
 useEffect(()=>{if(time===0&&matched.length<pairCount){if(loseLife()>0){setTime(Math.max(55,115-level*2));setCombo(0);setFeedback('Waktu habis. −1 nyawa, timer dimulai kembali.')}}},[time])
 const expired=false
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan tetap untuk level ini • flip 3D • cocokkan mufradat dan kaidah • hint sekali pakai`}/>
  {expired?<FailurePanel title={time<=0?'WAKTU HABIS!':'BATAS LANGKAH TERCAPAI!'} detail={`Kamu menemukan ${matched.length} dari ${pairCount} pasangan dengan ${moves}/${maxMoves} langkah. Papan dan pasangan tetap sama saat mencoba lagi.`} onRetry={retry}/>:<>
   <div className="mg-memory-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🃏"/><StatChip label="LANGKAH" value={`${moves}/${maxMoves}`} icon="👆"/><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/></div>
   <div className="mg-memory-toolbar"><span>🔥 Streak ×{combo}</span><button onClick={hint} disabled={hintUsed||hintPair!==null}>💡 {hintUsed?'Hint terpakai':'Buka petunjuk pasangan'}</button></div>
   <div className="mg-memory-grid-level" style={{gridTemplateColumns:`repeat(${pairCount<=5?4:pairCount<=8?4:5},minmax(0,1fr))`}}>{cards.map(card=>{const show=flipped.includes(card.id)||matched.includes(card.pair)||hintPair===card.pair;return <button key={card.id} className={`mg-memory-card-3d ${show?'flipped':''} ${matched.includes(card.pair)?'paired':''} ${hintPair===card.pair?'hinted':''}`} onClick={()=>flip(card.id)} disabled={matched.includes(card.pair)||locked||hintPair!==null}><span className="memory-card-inner"><span className="memory-card-back">✦</span><span className={`memory-card-front ${card.kind==='arabic'?'arabic':''}`} dir={card.kind==='arabic'?'rtl':'ltr'}>{show?card.label:'?'}</span></span></button>})}</div>
   <div className="mg-toast">{feedback}</div><div className="mg-card-track"><i style={{width:`${matched.length/pairCount*100}%`}}/></div>
  </>}
 </div>
}

function WordHuntGridGame({level,onWin}:GameProps){
 const {loseLife,restart}=useGameSession()
 const later=useGameTimers()
 const puzzle=useMemo(()=>makeWordSearch(level),[level])
 const [start,setStart]=useState<[number,number]|null>(null)
 const [found,setFound]=useState<string[]>([])
 const [highlighted,setHighlighted]=useState<string[]>([])
 const [hinted,setHinted]=useState<string[]>([])
 const [score,setScore]=useState(0)
 const [toast,setToast]=useState(level<=5?'Cari 3 kata Arab sederhana. Cocokkan arti bahasa Indonesia, lalu tarik garis pada hurufnya.':'Baca petunjuk dan tarik garis pada kotak huruf untuk membentuk mufradat.')
 const [floating,setFloating]=useState('')
 const pointerStart=useRef<[number,number]|null>(null)
 const useHint=()=>{const target=puzzle.targets.find(t=>!found.includes(t.word));if(!target?.path)return;setHinted([target.path[0]]);setToast(`Petunjuk: huruf awal kata “${target.meaning}” disorot pada papan.`);playFx('click');later(()=>setHinted([]),1800)}
 const completeSelection=(from:[number,number],to:[number,number])=>{
  if(found.length===puzzle.targets.length)return
  const [sr,sc]=from,[r,c]=to,dr=r-sr,dc=c-sc,steps=Math.max(Math.abs(dr),Math.abs(dc))
  if(steps===0){setStart(null);return}
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){setToast('Tarikan harus lurus: mendatar, menurun, atau diagonal. −1 nyawa.');setStart(null);loseLife();return}
  const rr=dr/steps,cc=dc/steps,word=Array.from({length:steps+1},(_,i)=>puzzle.grid[sr+rr*i][sc+cc*i]).join(''),normalized=stripHarakat(word)
  const selectedPath=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`);const match=puzzle.targets.find(t=>!found.includes(t.word)&&(stripHarakat(t.word)===normalized||Array.from(stripHarakat(t.word)).reverse().join('')===normalized)&&t.path&&(t.path.join('|')===selectedPath.join('|')||[...t.path].reverse().join('|')===selectedPath.join('|')))
  if(match){const next=[...found,match.word],path=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`),gained=100+comboBonus(level),nextScore=score+gained;setHighlighted(v=>Array.from(new Set([...v,...path])));setFound(next);setScore(nextScore);setFloating(`+${gained} · ${match.meaning}`);setToast(`Kata ditemukan: ${match.word} = ${match.meaning}. +${gained} poin.`);playFx('good');speakArabic(match.word);if(next.length===puzzle.targets.length)later(()=>onWin(nextScore),450);later(()=>setFloating(''),900)}else{setToast('Belum cocok. Periksa kembali petunjuk dan tarik huruf lainnya.');loseLife()}
  setStart(null)
 }
 const choose=(r:number,c:number)=>{if(!start){setStart([r,c]);setToast('Huruf awal dipilih. Sekarang pilih huruf akhir pada satu garis lurus.');return}completeSelection(start,[r,c])}
 const onPointerDown=(e:ReactPointerEvent<HTMLDivElement>)=>{const target=(e.target as HTMLElement).closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;e.currentTarget.setPointerCapture(e.pointerId);pointerStart.current=[Number(target.dataset.row),Number(target.dataset.col)]}
 const onPointerUp=(e:ReactPointerEvent<HTMLDivElement>)=>{const from=pointerStart.current;pointerStart.current=null;if(!from)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;const to:[number,number]=[Number(target.dataset.row),Number(target.dataset.col)];if(from[0]!==to[0]||from[1]!==to[1])completeSelection(from,to);else choose(to[0],to[1])}
 const retry=restart
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`WORD SEARCH • ${puzzle.targets.length} kata • kotak huruf Arab ${puzzle.grid.length}×${puzzle.grid.length} • ${level<=5?'tarik mendatar saja':'drag mendatar, menurun, atau diagonal'}`}/>
  <div className="mg-hunt-stats"><StatChip label="KATA DITEMUKAN" value={`${found.length}/${puzzle.targets.length}`} icon="🔎"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PETUNJUK TERSISA" value={String(puzzle.targets.length-found.length)} icon="📚"/></div>
  <div className="mg-hunt-powerups"><button onClick={useHint} disabled={found.length===puzzle.targets.length}>💡 Hint huruf awal</button><span className="mg-hunt-clue-count">{level<=5?'3 KATA • ARTI SUDAH JELAS':'5 PETUNJUK • SEMUA JAWABAN ADA DI PAPAN'}</span></div><div className="mg-hunt-layout"><div className="mg-word-grid" style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{pointerStart.current=null}}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} data-hunt-cell="true" data-row={r} data-col={c} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${hinted.includes(`${r}-${c}`)?'hint-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={e=>{if(e.detail===0)choose(r,c)}}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">{level<=5?'ARTI KATA':'PETUNJUK KALIMAT'}</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p><b>{level<=5?t.meaning:t.clue}</b>{level>5&&<small className="mg-hunt-sentence" dir="rtl">{t.sentence}</small>}<small>{found.includes(t.word)?t.word:level<=5?`${Array.from(stripHarakat(t.word)).length} huruf · cari kata ini`:'Temukan kata yang melengkapi kalimat'}</small></p></div>)}</div><div className="mg-hint-box">{level<=5?'Easy: hanya 3 kata. Baca artinya, lalu tarik huruf secara mendatar dari kanan ke kiri.':'Tarik huruf dari awal ke akhir kata. Kata dapat tersusun mendatar, menurun, atau diagonal.'} Setelah ditemukan, petunjuk akan dicoret.</div></aside></div>
  {floating&&<div className="mg-floating-reward">{floating}</div>}<button className="mg-text-button" onClick={retry}>Ulangi pencarian</button>
 </div>
}

function GameStageHeading({level,subtitle}:{level:number;subtitle:string}){return <div className="mg-stage-heading"><div><span className="mg-kicker">LEVEL {level} / 20</span><h3>{['Easy','Normal','Hard','Expert'][Math.floor((level-1)/5)]} challenge</h3><p>{subtitle}</p></div><span className={`mg-difficulty-pill d${Math.floor((level-1)/5)}`}>{['EASY','NORMAL','HARD','EXPERT'][Math.floor((level-1)/5)]}</span></div>}
function StatChip({label,value,icon}:{label:string;value:string;icon:string}){return <div className="mg-stat-chip">{icon&&<span>{icon}</span>}<div><small>{label}</small><b>{value}</b></div></div>}
function FailurePanel({title,detail,onRetry}:{title:string;detail:string;onRetry:()=>void}){return <div className="mg-failure-panel"><div>💫</div><h3>{title}</h3><p>{detail}</p><button className="mg-primary" onClick={onRetry}><RotateCcw size={14}/> Coba lagi</button></div>}
