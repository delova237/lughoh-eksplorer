import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Clock3, RotateCcw, Star, X } from 'lucide-react'
import { getQuestions, type Question } from './data'

export type GameProgress = {
  unlockedLevel: number
  completedLevels: number[]
  bestScore: number
}
export const MINI_GAME_IDS = ['snakes','map','match','stickman','blast','world','obby','memory','hunt','builder'] as const
export const createGameProgress = ():GameProgress => ({unlockedLevel:1,completedLevels:[],bestScore:0})
type Props = { mascot:ReactNode; gameProgress:Record<string,GameProgress>; onProgressChange:(id:string,next:GameProgress,reward:number)=>void }
type GameProps = { level:number; onWin:(score:number)=>void; onExit:()=>void; onEnterFullscreen?:()=>void }
type Pair = {ar:string;id:string;kind?:string}
type GameMeta = {id:string;name:string;tag:string;emoji:string;desc:string;color:string;genre:string}

const games:GameMeta[] = [
 {id:'snakes',name:'Ular Tangga Arab',tag:'BOARD ADVENTURE',emoji:'🐍',desc:'Satu papan pastel 9×9 berisi 81 petak. Jawab kuis, lempar dadu, naiki tangga, dan hindari ular.',color:'mint',genre:'Board game'},
 {id:'map',name:'Explorer Map',tag:'TREASURE MAP',emoji:'🗺️',desc:'Jelajahi tiga dunia blok: rumah ke sekolah, sekolah ke pasar/perpustakaan, dan kompleks kota.',color:'blue',genre:'Exploration'},
 {id:'match',name:'Word Match',tag:'PAIR THE WORDS',emoji:'🧩',desc:'Cocokkan mufradat dan arti. Salah merah sebentar, benar menambah poin tanpa game over.',color:'lavender',genre:'Puzzle'},
 {id:'stickman',name:'Stickman Dash',tag:'PARTY CHALLENGE',emoji:'🏃',desc:'Terbang dan arahkan stickman untuk menyentuh tombol jawaban A, B, C, atau D.',color:'coral',genre:'Educational runner'},
 {id:'blast',name:'Block Blast',tag:'BLOCK PUZZLE',emoji:'🧱',desc:'Tarik balok kata Arab ke papan 8×8 untuk membentuk kalimat dari kanan ke kiri.',color:'yellow',genre:'Sentence puzzle'},
 {id:'world',name:'Tebak Gambar',tag:'PICTURE GUESS',emoji:'🖼️',desc:'Gabungkan petunjuk gambar dan tebak kalimat Arab berharakat yang tepat.',color:'green',genre:'Picture quiz'},
 {id:'obby',name:'Arabic Escape Room',tag:'ESCAPE THE ROOM',emoji:'🗝️',desc:'Buka lima ruang dengan menemukan benda, kosakata, dan petunjuk bahasa Arab.',color:'pink',genre:'Vocabulary adventure'},
 {id:'memory',name:'Memory Cards',tag:'MEMORY MATCH',emoji:'🃏',desc:'Buka kartu dengan flip 3D. Cocokkan mufradat dan pasangan kaidah dengan timer serta batas langkah.',color:'lavender',genre:'Memory puzzle'},
 {id:'hunt',name:'Word Hunt',tag:'WORD SEARCH',emoji:'🔎',desc:'Baca kalimat petunjuk, lalu tarik garis pada kotak huruf untuk membentuk mufradat.',color:'mint',genre:'Word search'},
 {id:'builder',name:'Sentence Builder',tag:'BUILD A SENTENCE',emoji:'✍️',desc:'Susun kalimat dengan lebih banyak kata, balok pengecoh, dan struktur Nahwu bertahap.',color:'blue',genre:'Sentence puzzle'}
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
 const [selectedGame,setSelectedGame]=useState<string|null>(null)
 const [playingLevel,setPlayingLevel]=useState<number|null>(null)
 const [result,setResult]=useState<{level:number;score:number;reward:number}|null>(null)
 const winGuard=useRef(false)
 const modalRef=useRef<HTMLElement|null>(null)
 const [fullscreenFallback,setFullscreenFallback]=useState(false)
 const [isFullscreen,setIsFullscreen]=useState(false)
 const selected=games.find(g=>g.id===selectedGame)
 const rawSaved=selectedGame?(gameProgress[selectedGame]||createGameProgress()):createGameProgress()
 const selectedMax=selectedGame==='snakes'?1:selectedGame==='map'?3:20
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
 const openGame=(id:string)=>{setSelectedGame(id);setPlayingLevel(id==='snakes'?1:null);setResult(null);winGuard.current=false}
 const startLevel=(level:number)=>{enterGameFullscreen();setPlayingLevel(level);setResult(null);winGuard.current=false}
 const finishLevel=(score:number)=>{
  if(!selectedGame||playingLevel===null||winGuard.current)return
  winGuard.current=true
  const current=gameProgress[selectedGame]||createGameProgress()
  const maxLevel=selectedGame==='snakes'?1:selectedGame==='map'?3:20
  const completedLevels=Array.from(new Set([...current.completedLevels,playingLevel])).filter(n=>n<=maxLevel).sort((a,b)=>a-b)
  const next:GameProgress={unlockedLevel:Math.max(1,Math.min(maxLevel,Math.max(current.unlockedLevel,playingLevel+1))),completedLevels,bestScore:Math.max(current.bestScore,score)}
  const reward=current.completedLevels.includes(playingLevel)?0:20
  onProgressChange(selectedGame,next,reward)
  setResult({level:playingLevel,score,reward})
 }
 const retry=()=>{if(playingLevel!==null)startLevel(playingLevel)}
 const nextLevel=()=>{const maxLevel=selectedGame==='map'?3:selectedGame==='snakes'?1:20;if(playingLevel!==null&&playingLevel<maxLevel)startLevel(playingLevel+1)}
 const backToLevels=()=>{leaveGameFullscreen();setResult(null);winGuard.current=false;if(selectedGame!=='snakes')setPlayingLevel(null)}
 const close=()=>{leaveGameFullscreen();setSelectedGame(null);setPlayingLevel(null);setResult(null);winGuard.current=false}
 const renderGame=(id:string,level:number)=>{
  const props:GameProps={level,onWin:finishLevel,onExit:close,onEnterFullscreen:enterGameFullscreen}
  switch(id){
   case 'snakes':return <SnakesAdventureGame {...props}/>
   case 'map':return <ExplorerWorldGame {...props}/>
   case 'match':return <WordMatchPairsGame {...props}/>
   case 'stickman':return <StickmanJumpRunnerGame {...props}/>
   case 'blast':return <BlockBlastArabicGame {...props}/>
   case 'world':return <PictureSentenceGame {...props}/>
   case 'obby':return <ArabicEscapeRoomGame {...props}/>
   case 'memory':return <MemoryPairsGame {...props}/>
   case 'hunt':return <WordHuntGridGame {...props}/>
   case 'builder':return <SentenceBuilderGame {...props}/>
   default:return null
  }
 }
 return <div className="minigames-page">
  <div className="mg-hub-hero"><div><span className="mg-hub-kicker">🎮 PLAY • LEARN • LEVEL UP</span><h1>Mini Games <span>Adventure!</span></h1><p>Sepuluh permainan belajar bahasa Arab dengan tantangan dan progres yang tersimpan.</p><div className="mg-hub-count"><b>10</b> permainan <span>•</span> <b>3</b> peta eksplorasi <span>•</span> <b>+20 XP</b> setiap tantangan selesai</div></div><div className="mg-hub-mascot">{mascot}<span>Nouri siap bermain!</span></div></div>
  <div className="mg-hub-section"><div><span className="mg-kicker">PILIH PETUALANGAN</span><h2>Game zone</h2><p>Progres setiap permainan tersimpan secara terpisah.</p></div><div className="mg-level-legend"><span className="legend-dot easy"/> Easy <span className="legend-dot normal"/> Medium <span className="legend-dot hard"/> Hard <span className="legend-dot expert"/> Expert</div></div>
  <div className="mg-games-grid">{games.map((g,i)=>{const p0=gameProgress[g.id]||createGameProgress(),max=g.id==='snakes'?1:g.id==='map'?3:20,p={...p0,unlockedLevel:Math.max(1,Math.min(max,p0.unlockedLevel)),completedLevels:p0.completedLevels.filter(n=>n<=max)},percent=Math.round(p.completedLevels.length/max*100);return <button key={g.id} className={`mg-game-card ${g.color}`} onClick={()=>openGame(g.id)}><div className="mg-card-top"><span className="mg-game-emoji">{g.emoji}</span><span className="mg-game-index">{String(i+1).padStart(2,'0')}</span></div><small>{g.tag}</small><h3>{g.name}</h3><p>{g.desc}</p><div className="mg-card-progress"><div><b>{g.id==='snakes'?'Papan utama':g.id==='map'?`Peta ${p.unlockedLevel}/3`:`Level ${p.unlockedLevel}/20`}</b><span>{p.completedLevels.length}/{max} {g.id==='snakes'?'papan':g.id==='map'?'peta':'selesai'} · Rekor {p.bestScore}</span></div><div className="mg-card-track"><i style={{width:`${percent}%`}}/></div></div><span className="mg-play-link">{g.id==='snakes'?'Mainkan papan':g.id==='map'?'Pilih peta':'Pilih level'} <ArrowRight size={14}/></span></button>})}</div>
  {selected&&<div className="mg-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section ref={modalRef} className={`mg-modal ${fullscreenFallback?'fullscreen-fallback':''}`} role="dialog" aria-modal="true" aria-label={selected.name}>
   <header className="mg-modal-head"><div><span className="mg-kicker">{selected.tag} • {selected.genre.toUpperCase()}</span><h2>{selected.emoji} {selected.name}</h2></div><button onClick={close} aria-label="Tutup permainan"><X size={18}/></button></header>
   <div className="mg-modal-content">
    {playingLevel===null?<LevelPicker game={selected} progress={saved} onSelect={startLevel}/>:result?<LevelResult level={result.level} score={result.score} reward={result.reward} total={selected.id==='snakes'?1:selected.id==='map'?3:20} unit={selected.id==='snakes'?'PAPAN':selected.id==='map'?'PETA':'LEVEL'} finishedText={selected.id==='snakes'?'🏆 Papan utama selesai!':selected.id==='map'?'🗺️ Semua peta eksplorasi selesai!':undefined} onNext={nextLevel} onRetry={retry} onLevels={backToLevels}/>:renderGame(selected.id,playingLevel)}
   </div>
   <footer className="mg-modal-foot"><button className="mg-secondary" onClick={()=>{if(selected.id==='snakes')close();else if(playingLevel!==null||result)backToLevels();else close()}}><ArrowLeft size={15}/>{selected.id==='snakes'?'Semua permainan':playingLevel!==null||result?(selected.id==='map'?'Daftar peta':'Daftar level'):'Semua permainan'}</button>{playingLevel!==null&&<><span className="mg-footer-level">{selected.id==='snakes'?'PAPAN UTAMA':selected.id==='map'?`PETA ${playingLevel} / 3`:`LEVEL ${playingLevel} / 20`}</span><button className="mg-fullscreen-button" onClick={toggleGameFullscreen} aria-label={isFullscreen||fullscreenFallback?'Keluar layar penuh':'Masuk layar penuh'}>{isFullscreen||fullscreenFallback?'⤢ Keluar layar penuh':'⛶ Layar penuh'}</button></>}<button className="mg-secondary" onClick={close}>Tutup <X size={14}/></button></footer>
  </section></div>}
 </div>
}

function LevelPicker({game,progress,onSelect}:{game:GameMeta;progress:GameProgress;onSelect:(level:number)=>void}){
 const completed=new Set(progress.completedLevels)
 if(game.id==='map')return <div className="mg-map-level-picker"><div className="mg-map-picker-intro"><span>🗺️</span><div><small>EXPLORE THREE WORLDS</small><h3>Pilih peta petualangan</h3><p>Selesaikan satu dunia untuk membuka dunia berikutnya.</p></div></div><div className="mg-map-level-grid">{[{n:1,name:'Rumah ke Sekolah',difficulty:'EASY',emoji:'🏠',desc:'Kenali benda di rumah, jalan lingkungan, dan ruang kelas.'},{n:2,name:'Sekolah ke Pasar',difficulty:'MEDIUM',emoji:'🏫',desc:'Jelajahi perpustakaan, kios, dan jalur pasar.'},{n:3,name:'Kompleks Kota',difficulty:'HARD',emoji:'🏙️',desc:'Jelajahi rumah, masjid, pasar, taman, dan sekolah.'}].map(item=>{const locked=item.n>progress.unlockedLevel,done=completed.has(item.n);return <button key={item.n} disabled={locked} className={`mg-map-level-card ${locked?'locked':''} ${done?'done':''}`} onClick={()=>onSelect(item.n)}><div className="mg-map-level-art"><div className={`mg-map-voxel-scene scene-${item.n}`}><i className="voxel-cube grass">🌿</i><i className="voxel-cube house">🏠</i><i className="voxel-cube road">▦</i><i className="voxel-cube landmark">{item.n===1?'🏫':item.n===2?'🏪':'🕌'}</i></div><span>{item.emoji}</span><b>{locked?'🔒':done?'✓':`0${item.n}`}</b></div><div className="mg-map-level-copy"><small>{item.difficulty} {locked?'· TERKUNCI':done?'· SELESAI':'· TERBUKA'}</small><strong>{item.name}</strong><p>{item.desc}</p></div><span className="mg-map-level-cta">{locked?'Selesaikan peta sebelumnya':done?'Mainkan lagi':'Jelajahi peta'} <ArrowRight size={14}/></span></button>})}</div><div className="mg-map-picker-progress"><b>{completed.size}/3 peta selesai</b><span>Setiap peta selesai memberikan +20 XP pertama kali.</span></div></div>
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

type MapItem={id:string;cell:string;emoji:string;word:string;meaning:string;room:string}
type MapScene={name:string;emoji:string;items:MapItem[]}
const homeScene:MapScene={name:'RUMAH',emoji:'🏠',items:[
 {id:'bed',cell:'0-1',emoji:'🛏️',word:'سَرِيرٌ',meaning:'Tempat tidur',room:'Kamar tidur'},
 {id:'book',cell:'1-4',emoji:'📘',word:'كِتَابٌ',meaning:'Buku',room:'Ruang belajar'},
 {id:'door',cell:'2-1',emoji:'🚪',word:'بَابٌ',meaning:'Pintu',room:'Ruang tamu'},
 {id:'chair',cell:'3-4',emoji:'🪑',word:'كُرْسِيٌّ',meaning:'Kursi',room:'Ruang tamu'},
 {id:'window',cell:'4-1',emoji:'🪟',word:'نَافِذَةٌ',meaning:'Jendela',room:'Kamar tidur'},
 {id:'kitchen',cell:'5-4',emoji:'🍽️',word:'مَطْبَخٌ',meaning:'Dapur',room:'Dapur'},
 {id:'home-phrase',cell:'0-4',emoji:'📜',word:'أَجْلِسُ فِي غُرْفَةِ الْجُلُوسِ',meaning:'Kalimat: Saya duduk di ruang tamu',room:'Ruang tamu'}
]}
const schoolScene:MapScene={name:'SEKOLAH',emoji:'🏫',items:[
 {id:'class',cell:'0-4',emoji:'🏫',word:'فَصْلٌ',meaning:'Kelas',room:'Ruang kelas'},
 {id:'teacher',cell:'1-1',emoji:'🧑‍🏫',word:'مُعَلِّمٌ',meaning:'Guru',room:'Ruang guru'},
 {id:'student',cell:'2-4',emoji:'🧑‍🎓',word:'طَالِبٌ',meaning:'Murid',room:'Ruang kelas'},
 {id:'library',cell:'3-1',emoji:'📚',word:'مَكْتَبَةٌ',meaning:'Perpustakaan',room:'Perpustakaan'},
 {id:'bag',cell:'4-4',emoji:'🎒',word:'حَقِيبَةٌ',meaning:'Tas',room:'Ruang kelas'},
 {id:'garden',cell:'5-1',emoji:'🌳',word:'حَدِيقَةٌ',meaning:'Taman',room:'Halaman sekolah'},
 {id:'school-phrase',cell:'5-4',emoji:'📜',word:'أَدْرُسُ فِي الْمَكْتَبَةِ',meaning:'Kalimat: Saya belajar di perpustakaan',room:'Perpustakaan'}
]}
function ExplorerMapGame({level,onWin}:GameProps){
 const scene=level%2===1?homeScene:schoolScene
 const [player,setPlayer]=useState('5-0')
 const [seen,setSeen]=useState<string[]>(['5-0','4-0','5-1','4-1'])
 const [collected,setCollected]=useState<string[]>([])
 const [toast,setToast]=useState(`Jelajahi ${scene.name.toLowerCase()} dan cari semua benda yang diminta. Gunakan tombol arah atau klik petak di sebelahmu.`)
 const [won,setWon]=useState(false)
 const [steps,setSteps]=useState(0)
 const itemByCell=useMemo(()=>new Map(scene.items.map(item=>[item.cell,item])),[scene])
 const playerParts=player.split('-').map(Number)
 useEffect(()=>{
  const [r,c]=player.split('-').map(Number)
  const around:string[]=[]
  for(let rr=Math.max(0,r-1);rr<=Math.min(5,r+1);rr++)for(let cc=Math.max(0,c-1);cc<=Math.min(5,c+1);cc++)around.push(`${rr}-${cc}`)
  setSeen(prev=>Array.from(new Set([...prev,...around])))
 },[player])
 const moveTo=(r:number,c:number)=>{
  if(won||r<0||r>5||c<0||c>5||Math.abs(playerParts[0]-r)+Math.abs(playerParts[1]-c)!==1)return
  const key=`${r}-${c}`,item=itemByCell.get(key)
  setPlayer(key);setSteps(v=>v+1)
  if(item&&!collected.includes(item.id)){
   const next=[...collected,item.id];setCollected(next);setToast(`${item.emoji} Ditemukan: ${item.word} — ${item.meaning} (${item.room}). +25 poin!`);playFx('good');speakArabic(item.word)
   if(next.length===scene.items.length){setWon(true);onWin(160+level*12+next.length*25)}
  }else setToast(item?`${item.word} sudah masuk koleksi. Cari benda lain.`:'Jelajahi petak sekitar. Benda yang belum ditemukan akan terlihat saat kamu mendekat.')
 }
 useEffect(()=>{
  const handleKey=(event:KeyboardEvent)=>{const dirs:Record<string,[number,number]>={'ArrowUp':[-1,0],'ArrowDown':[1,0],'ArrowLeft':[0,-1],'ArrowRight':[0,1],'KeyW':[-1,0],'KeyS':[1,0],'KeyA':[0,-1],'KeyD':[0,1]};const dir=dirs[event.code];if(dir){event.preventDefault();moveTo(playerParts[0]+dir[0],playerParts[1]+dir[1])}}
  window.addEventListener('keydown',handleKey);return()=>window.removeEventListener('keydown',handleKey)
 },[player,won,collected,scene])
 const visible=new Set(seen)
 const roomFor=(r:number,c:number)=>scene.name==='RUMAH'?(r<2?'KAMAR':r<4?'RUANG TENGAH':'DAPUR'):(r<2?'GEDUNG A':r<4?'GEDUNG B':'HALAMAN')
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Jelajahi peta ${scene.name.toLowerCase()} • temukan 6 mufradat • setiap benda yang ditemukan masuk ke koleksi.`}/>
  <div className="mg-explorer-stats"><StatChip label="LOKASI" value={scene.name} icon={scene.emoji}/><StatChip label="KOSAKATA" value={`${collected.length}/${scene.items.length}`} icon="📚"/><StatChip label="LANGKAH" value={String(steps)} icon="👣"/></div>
  <div className="mg-explorer-v2-layout"><div className={`mg-explorer-v2-map ${scene.name==='SEKOLAH'?'school-map':''}`} role="group" aria-label={`Peta ${scene.name}`}>
   <div className="mg-explorer-v2-title">{scene.emoji} {scene.name} MAP</div>
   {Array.from({length:36},(_,index)=>{const r=Math.floor(index/6),c=index%6,key=`${r}-${c}`,item=itemByCell.get(key),isPlayer=player===key,isSeen=visible.has(key),found=item&&collected.includes(item.id);return <button key={key} className={`mg-explorer-v2-cell ${isSeen?'seen':'fog'} ${isPlayer?'player':''} ${item?'has-item':''} ${found?'collected':''}`} disabled={!isSeen||Math.abs(playerParts[0]-r)+Math.abs(playerParts[1]-c)!==1||won} onClick={()=>moveTo(r,c)}>{isPlayer?<span className="map-player">🧭</span>:isSeen&&item?<><span>{found?'✨':item.emoji}</span><small dir="rtl">{found?item.word:'?'}</small></>:isSeen?<><span>{scene.name==='RUMAH'?['🪴','🧱','🛋️','🪟'][((r+c)%4)]:['🌿','🧱','🪑','🪴'][((r+c)%4)]}</span><small>{roomFor(r,c)}</small></>:<span className="map-fog">?</span>}</button>})}
  </div><aside className="mg-game-side"><div className="mg-explorer-target"><span>🎯 MISI JELAJAH</span><b>Temukan semua benda di {scene.name.toLowerCase()}!</b><small>Berjalan ke petak yang bercahaya untuk membuka area dan mengumpulkan mufradat.</small></div><p className="mg-game-instruction">{toast}</p><div className="mg-explorer-controls"><button onClick={()=>moveTo(playerParts[0]-1,playerParts[1])}>↑</button><div><button onClick={()=>moveTo(playerParts[0],playerParts[1]-1)}>←</button><button onClick={()=>moveTo(playerParts[0]+1,playerParts[1])}>↓</button><button onClick={()=>moveTo(playerParts[0],playerParts[1]+1)}>→</button></div></div><b className="mg-side-label">DAFTAR MUFRADAT</b><div className="mg-explorer-vocab-list">{scene.items.map(item=><div key={item.id} className={collected.includes(item.id)?'found':''}><span>{collected.includes(item.id)?'✓':'◇'}</span><p><b dir={collected.includes(item.id)?'rtl':'ltr'}>{collected.includes(item.id)?item.word:item.meaning}</b><small>{item.room}</small></p></div>)}</div><div className="mg-hint-box">💡 Petunjuk: peta terbuka saat kamu bergerak. Jelajahi setiap ruangan, bukan hanya jalur lurus.</div></aside></div>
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

function StickmanGame({level,onWin}:GameProps){
 const totalQuestions=5+Math.floor((level-1)/5),highScoreKey=`al-lughah-stickman-jump-${level}`
 const [round,setRound]=useState(0)
 const [question,setQuestion]=useState<Question>(()=>limitQuestion(questionFor(level,1),3))
 const [lane,setLane]=useState(1)
 const [jumping,setJumping]=useState(false)
 const [lives,setLives]=useState(3)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [failed,setFailed]=useState(false)
 const [finished,setFinished]=useState(false)
 const [flash,setFlash]=useState<{lane:number;kind:'correct'|'wrong'}|null>(null)
 const [toast,setToast]=useState('Baca soal di atas. Geser ke jalur jawaban, lalu tekan LOMPAT untuk memilihnya!')
 const [highScore,setHighScore]=useState(()=>{try{return Number(window.localStorage.getItem(highScoreKey))||0}catch{return 0}})
 const jumpingRef=useRef(false)
 const scoreRef=useRef(score)
 const resolveJump=()=>{
  if(jumpingRef.current||failed||finished)return
  jumpingRef.current=true;setJumping(true);playFx('click')
  const chosenLane=lane
  window.setTimeout(()=>{
   const correct=chosenLane===question.answer
   const gained=correct?100+Math.min(5,combo)*20:0
   const nextScore=scoreRef.current+gained
   if(correct){setScore(nextScore);scoreRef.current=nextScore;setCombo(v=>v+1);setFlash({lane:chosenLane,kind:'correct'});setToast(`BENAR! Kamu mendarat di jawaban yang tepat. +${gained} poin • combo ×${combo+1}`);playFx('good')}
   else{const nextLives=lives-1;setLives(nextLives);setCombo(0);setFlash({lane:chosenLane,kind:'wrong'});setToast(`Belum tepat! Jawaban benar: ${question.options[question.answer]}. Nyawa berkurang satu.`);playFx('bad')}
   if(nextScore>highScore){setHighScore(nextScore);try{window.localStorage.setItem(highScoreKey,String(nextScore))}catch{}}
   window.setTimeout(()=>{
    jumpingRef.current=false;setJumping(false);setFlash(null)
    if(!correct&&lives-1<=0){setFailed(true);return}
    if(round+1>=totalQuestions){setFinished(true);onWin(nextScore+level*20);return}
    const nextRound=round+1;setRound(nextRound);setQuestion(limitQuestion(questionFor(level,nextRound+1),3));setLane(1);setToast('Soal berikutnya! Pilih jalur jawaban dan lompat pada saat yang tepat.')
   },850)
  },360)
 }
 const moveLane=(delta:number)=>{if(jumping||failed||finished)return;setLane(v=>Math.max(0,Math.min(2,v+delta)));playFx('click')}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(['ArrowLeft','KeyA'].includes(e.code)){e.preventDefault();moveLane(-1)}else if(['ArrowRight','KeyD'].includes(e.code)){e.preventDefault();moveLane(1)}else if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();resolveJump()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)})
 const retry=()=>{setRound(0);setQuestion(limitQuestion(questionFor(level,1),3));setLane(1);setJumping(false);jumpingRef.current=false;setLives(3);setScore(0);scoreRef.current=0;setCombo(0);setFailed(false);setFinished(false);setFlash(null);setToast('Mulai lagi! Geser ke jalur jawaban lalu lompat.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Lari sambil belajar • soal ${round+1}/${totalQuestions} • ← → pilih jalur • SPACE lompat ke jawaban`}/>
  {failed?<FailurePanel title="STICKMAN JATUH!" detail={`Kamu mengumpulkan ${score} poin dan combo terbaik ×${combo}. Baca soal lebih cermat lalu coba lagi.`} onRetry={retry}/>:finished?<div className="mg-runner-finish"><div>🏁</div><h3>Finish! Semua soal terlewati.</h3><p>Skor akhir {score} · rekor level {Math.max(highScore,score)} · hadiah +20 XP.</p><button className="mg-primary" onClick={()=>onWin(score+level*20)}>Selesaikan level <ArrowRight size={15}/></button></div>:<>
   <div className="mg-runner-stats"><StatChip label="SOAL" value={`${round+1}/${totalQuestions}`} icon="📘"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="COMBO" value={`×${combo}`} icon="🔥"/></div>
   <div className="mg-jump-question"><span>SOAL LARI • PILIH DENGAN LOMPAT</span><p>{question.prompt}</p><b dir="rtl">{question.arabic}</b></div>
   <div className="mg-jump-runway"><div className="mg-jump-skyline"><span>☁️</span><b>JUMP TO THE RIGHT ANSWER</b><span>☁️</span></div><div className="mg-jump-platforms">{question.options.map((option,i)=><div key={`${round}-${i}`} className={`mg-jump-platform ${lane===i?'active':''} ${flash?.lane===i?flash.kind:''} ${i===question.answer&&flash?.kind==='wrong'?'show-correct':''}`}><small>JALUR {['KIRI','TENGAH','KANAN'][i]}</small><b>{option}</b><span>{lane===i?<em className={jumping?'jumping':''}>🏃</em>:'🟦'}</span></div>)}</div><div className="mg-jump-road"><i/></div><div className="mg-jump-feedback">{toast}</div></div>
   <div className="mg-jump-controls"><button onClick={()=>moveLane(-1)} disabled={lane===0||jumping}>← Kiri</button><button className="jump-main" onClick={resolveJump} disabled={jumping}>⬆ LOMPAT!</button><button onClick={()=>moveLane(1)} disabled={lane===2||jumping}>Kanan →</button></div>
   <div className="mg-hint-box">Kontrol keyboard: A / ← untuk jalur kiri, D / → untuk jalur kanan, SPACE untuk melompat. Di HP gunakan tombol di bawah.</div>
  </>}
 </div>
}

function BlockBlastGame({level,onWin}:GameProps){
 const group=Math.min(3,Math.floor((level-1)/5)),roundCount=group===0?2:group===1?3:group===2?4:5
 const specs=useMemo(()=>Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+(((level-1)%5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [picked,setPicked]=useState<number[]>([])
 const [order,setOrder]=useState<number[]>(()=>shuffle(Array.from({length:sentenceTiles(specs[0],group).length},(_,i)=>i)))
 const [wrong,setWrong]=useState(false)
 const [resolved,setResolved]=useState(false)
 const [score,setScore]=useState(0)
 const [toast,setToast]=useState('Susun balok kata Arab menjadi kalimat yang benar. Mulai dari sisi kanan!')
 const winOnce=useRef(false)
 const spec=specs[round]
 const tiles=sentenceTiles(spec,group)
 const isCorrect=picked.length===spec.tokens.length&&picked.every((id,i)=>id===i)
 const advance=()=>{
  if(round+1>=roundCount){if(!winOnce.current){winOnce.current=true;onWin(score+level*20)}return}
  const nextRound=round+1,nextSpec=specs[nextRound],nextTiles=sentenceTiles(nextSpec,group)
  setRound(nextRound);setPicked([]);setOrder(shuffle(Array.from({length:nextTiles.length},(_,i)=>i)));setWrong(false);setResolved(false);setToast('Kalimat baru! Susun kembali balok dari kanan ke kiri.')
 }
 const choose=(id:number)=>{
  if(resolved||picked.includes(id))return
  setWrong(false);const next=[...picked,id];setPicked(next)
  if(next.length===spec.tokens.length){
   if(next.every((value,index)=>value===index)){
    const gained=100+level*8,nextScore=score+gained;setScore(nextScore);setResolved(true);setToast(`KALIMAT TERBENTUK! ${spec.meaning} · +${gained} poin`);playFx('good')
    if(round+1>=roundCount)window.setTimeout(()=>{if(!winOnce.current){winOnce.current=true;onWin(nextScore+level*20)}},1050)
   }else{setWrong(true);setToast('Susunannya belum tepat. Balok merah adalah posisi yang keliru; gunakan Undo atau Reset.');playFx('bad')}
  }
 }
 const undo=()=>{if(resolved)return;setWrong(false);setPicked(v=>v.slice(0,-1));setToast('Balok terakhir dikembalikan.')}
 const clear=()=>{if(resolved)return;setPicked([]);setWrong(false);setToast('Papan dikosongkan. Susun ulang kalimat dari awal.')}
 const retry=()=>{setRound(0);setPicked([]);setOrder(shuffle(Array.from({length:sentenceTiles(specs[0],group).length},(_,i)=>i)));setWrong(false);setResolved(false);setScore(0);winOnce.current=false;setToast('Mulai lagi! Susun semua kalimat dengan balok Arab.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${roundCount} ronde • balok kata Arab • susun dari kanan ke kiri • ada balok pengecoh`}/>
  <div className="mg-block-sentence-stats"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="🧱"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="JUMLAH BALOK" value={String(tiles.length)} icon="🔤"/></div>
  <div className="mg-block-sentence-card"><div className="mg-block-sentence-prompt"><span>TERJEMAHAN KALIMAT</span><b>{spec.meaning}</b><small>Pilih balok kata yang sesuai dan susun dalam urutan Arab yang benar.</small></div>
   <div className={`mg-block-sentence-board ${wrong?'wrong':''} ${resolved?'solved':''}`} dir="rtl">{picked.length?picked.map((id,index)=><button key={`${id}-${index}`} className={`${wrong?'wrong-tile':''} ${resolved?'solved-tile':''}`} onClick={()=>{if(!resolved){setPicked(v=>v.filter((_,i)=>i!==index));setWrong(false)}}}><b>{tiles[id]}</b>{resolved&&<small>{spec.roles[id]}</small>}</button>):<span>ضع الكلمات هنا — susun balok di sini</span>}</div>
   <div className="mg-block-sentence-bank" dir="rtl">{order.filter(id=>!picked.includes(id)).map(id=><button key={id} disabled={resolved} className={wrong&&id>=spec.tokens.length?'decoy':''} onClick={()=>choose(id)}>{tiles[id]}</button>)}</div>
   <div className="mg-block-sentence-actions"><button className="mg-secondary" onClick={undo} disabled={!picked.length||resolved}>↶ Undo</button><button className="mg-secondary" onClick={clear} disabled={!picked.length||resolved}>Reset</button>{resolved&&round+1<roundCount&&<button className="mg-primary" onClick={advance}>Kalimat berikutnya <ArrowRight size={14}/></button>}</div>
   <div className={`mg-sentence-feedback ${resolved?'correct':''} ${wrong?'incorrect':''}`}>{toast}</div>
   {resolved&&<div className="mg-block-sentence-analysis" dir="rtl">{spec.tokens.map((word,i)=><span key={i}><b>{word}</b><small>{spec.roles[i]}</small></span>)}</div>}
  </div>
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

type EscapeOption={emoji:string;label:string;arabic:string}
type EscapeRoom={name:string;prompt:string;hint:string;options:EscapeOption[];correct:number;meaning:string;explanation:string}
const escapeRoomBank:EscapeRoom[]=[
 {name:'Ruang Kelas',prompt:'Pilih benda yang digunakan untuk membaca pelajaran.',hint:'Benda ini memiliki banyak halaman.',options:[{emoji:'📚',label:'Buku',arabic:'كِتَابٌ'},{emoji:'🪑',label:'Kursi',arabic:'كُرْسِيٌّ'},{emoji:'🚪',label:'Pintu',arabic:'بَابٌ'}],correct:0,meaning:'كِتَابٌ berarti buku.',explanation:'كِتَابٌ adalah isim yang berarti buku.'},
 {name:'Ruang Tulis',prompt:'Pilih benda yang digunakan untuk menulis.',hint:'Benda ini dipegang saat mencatat.',options:[{emoji:'🪟',label:'Jendela',arabic:'نَافِذَةٌ'},{emoji:'✏️',label:'Pulpen',arabic:'قَلَمٌ'},{emoji:'🛏️',label:'Tempat tidur',arabic:'سَرِيرٌ'}],correct:1,meaning:'قَلَمٌ berarti pulpen atau pena.',explanation:'قَلَمٌ merupakan mufradat benda di kelas.'},
 {name:'Ruang Guru',prompt:'Siapakah orang yang mengajar di kelas?',hint:'Orang ini menjelaskan pelajaran.',options:[{emoji:'👨‍🎓',label:'Murid',arabic:'طَالِبٌ'},{emoji:'👨‍🏫',label:'Guru',arabic:'مُعَلِّمٌ'},{emoji:'🧑‍⚕️',label:'Dokter',arabic:'طَبِيبٌ'}],correct:1,meaning:'مُعَلِّمٌ berarti guru.',explanation:'مُعَلِّمٌ adalah isim untuk orang yang mengajar.'},
 {name:'Perpustakaan',prompt:'Pilih tempat untuk membaca dan meminjam buku.',hint:'Tempat ini memiliki banyak rak buku.',options:[{emoji:'🏥',label:'Rumah sakit',arabic:'مُسْتَشْفًى'},{emoji:'🏫',label:'Sekolah',arabic:'مَدْرَسَةٌ'},{emoji:'📖',label:'Perpustakaan',arabic:'مَكْتَبَةٌ'}],correct:2,meaning:'مَكْتَبَةٌ berarti perpustakaan.',explanation:'Mufradat مَكْتَبَةٌ berkaitan dengan tempat membaca.'},
 {name:'Halaman Sekolah',prompt:'Pilih kata Arab yang berarti taman.',hint:'Tempat ini biasanya memiliki tanaman dan bunga.',options:[{emoji:'🌳',label:'Taman',arabic:'حَدِيقَةٌ'},{emoji:'🏠',label:'Rumah',arabic:'بَيْتٌ'},{emoji:'🕌',label:'Masjid',arabic:'مَسْجِدٌ'}],correct:0,meaning:'حَدِيقَةٌ berarti taman.',explanation:'حَدِيقَةٌ adalah isim muannats yang berarti taman.'},
 {name:'Dapur Rumah',prompt:'Pilih tempat untuk memasak makanan.',hint:'Di tempat ini terdapat kompor.',options:[{emoji:'🛋️',label:'Ruang tamu',arabic:'غُرْفَةُ الْجُلُوسِ'},{emoji:'🍳',label:'Dapur',arabic:'مَطْبَخٌ'},{emoji:'🛏️',label:'Kamar tidur',arabic:'غُرْفَةُ النَّوْمِ'}],correct:1,meaning:'مَطْبَخٌ berarti dapur.',explanation:'مَطْبَخٌ merupakan mufradat tempat di rumah.'},
 {name:'Ruang Nahwu',prompt:'Dalam jumlah fi’liyyah, istilah untuk pelaku pekerjaan adalah …',hint:'Kedudukannya umumnya marfu’.',options:[{emoji:'🧍',label:'Fa’il',arabic:'فَاعِلٌ'},{emoji:'📦',label:'Maf’ul bih',arabic:'مَفْعُولٌ بِهِ'},{emoji:'🔗',label:'Harf jar',arabic:'حَرْفُ جَرٍّ'}],correct:0,meaning:'فَاعِلٌ adalah pelaku pekerjaan.',explanation:'Fa’il merupakan isim marfu’ yang melakukan pekerjaan.'},
 {name:'Ruang I’rab',prompt:'Maf’ul bih pada kaidah dasar berada dalam keadaan …',hint:'Tanda i’rab dasarnya fathah.',options:[{emoji:'⬆️',label:'Marfu’',arabic:'مَرْفُوعٌ'},{emoji:'⬇️',label:'Manshub',arabic:'مَنْصُوبٌ'},{emoji:'↘️',label:'Majrur',arabic:'مَجْرُورٌ'}],correct:1,meaning:'Maf’ul bih berstatus manshub.',explanation:'Maf’ul bih adalah objek pekerjaan dan pada bentuk dasar ber-i’rab manshub.'},
 {name:'Ruang Mubtada',prompt:'Pasangan yang tepat untuk مُبْتَدَأٌ adalah …',hint:'Khabar memberikan informasi tentang mubtada.',options:[{emoji:'🧩',label:'Khabar',arabic:'خَبَرٌ'},{emoji:'📌',label:'Fa’il',arabic:'فَاعِلٌ'},{emoji:'🧭',label:'Maf’ul bih',arabic:'مَفْعُولٌ بِهِ'}],correct:0,meaning:'Mubtada’ berpasangan dengan khabar.',explanation:'Jumlah ismiyyah dasar tersusun atas mubtada’ dan khabar.'},
 {name:'Ruang Idhafah',prompt:'Kata kedua dalam susunan idhafah disebut …',hint:'Kata ini ber-i’rab majrur.',options:[{emoji:'🧱',label:'Mudhaf',arabic:'مُضَافٌ'},{emoji:'🔑',label:'Mudhaf ilaih',arabic:'مُضَافٌ إِلَيْهِ'},{emoji:'📝',label:'Na’at',arabic:'نَعْتٌ'}],correct:1,meaning:'مُضَافٌ إِلَيْهِ adalah unsur kedua idhafah.',explanation:'Mudhaf ilaih berada setelah mudhaf dan berstatus majrur.'},
 {name:'Ruang Kata Kerja',prompt:'Kata yang menunjukkan pekerjaan sedang atau akan dilakukan adalah …',hint:'Bentuknya diawali salah satu huruf أ، ن، ي، ت.',options:[{emoji:'⏳',label:'Fi’il mudhari’',arabic:'فِعْلٌ مُضَارِعٌ'},{emoji:'⌛',label:'Fi’il madhi',arabic:'فِعْلٌ مَاضٍ'},{emoji:'📣',label:'Fi’il amr',arabic:'فِعْلُ أَمْرٍ'}],correct:0,meaning:'فِعْلٌ مُضَارِعٌ adalah kata kerja mudhari’.',explanation:'Fi’il mudhari’ menunjukkan pekerjaan yang sedang atau akan dilakukan.'}
]
function ArabicEscapeRoomGame({level,onWin}:GameProps){
 const roomOffset=((level-1)*5)%escapeRoomBank.length
 const rooms=useMemo(()=>Array.from({length:5},(_,i)=>escapeRoomBank[(roomOffset+i)%escapeRoomBank.length]),[level])
 const [roomIndex,setRoomIndex]=useState(0)
 const [score,setScore]=useState(0)
 const [wrong,setWrong]=useState<number|null>(null)
 const [solved,setSolved]=useState<number|null>(null)
 const [locked,setLocked]=useState(false)
 const [toast,setToast]=useState('Selesaikan misi di setiap ruangan. Pilih objek atau istilah yang sesuai dengan petunjuk untuk membuka pintu.')
 const room=rooms[roomIndex]
 const choose=(index:number)=>{
  if(locked)return
  if(index!==room.correct){setWrong(index);setToast('Belum tepat. Baca kembali petunjuk dan gunakan hint untuk mengenali jawabannya.');playFx('bad');window.setTimeout(()=>setWrong(null),520);return}
  setLocked(true);setSolved(index);const nextScore=score+100+level*5;setScore(nextScore);setToast(`${room.meaning} ${room.explanation} Pintu terbuka!`);playFx('good');speakArabic(room.options[index].arabic)
  window.setTimeout(()=>{if(roomIndex===4){onWin(nextScore+level*10);return}setRoomIndex(v=>v+1);setWrong(null);setSolved(null);setLocked(false);setToast('Ruangan berikutnya terbuka. Pecahkan petunjuk untuk melanjutkan.')},1050)
 }
 const retry=()=>{setRoomIndex(0);setScore(0);setWrong(null);setSolved(null);setLocked(false);setToast('Mulai lagi dari Ruang 1. Temukan jawaban dari setiap petunjuk.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="ARABIC ESCAPE ROOM • buka 5 ruangan dengan memecahkan petunjuk mufradat dan Nahwu"/>
  <div className="mg-escape-stats"><StatChip label="RUANGAN" value={`${roomIndex+1}/5`} icon="🚪"/><StatChip label="KUNCI TERBUKA" value={`${roomIndex}/5`} icon="🗝️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/></div>
  <div className="mg-escape-doors">{rooms.map((r,i)=><div key={`${r.name}-${i}`} className={`${i<roomIndex?'done':''} ${i===roomIndex?'active':''}`}><span>{i<roomIndex?'🔓':i===roomIndex?'🚪':'🔒'}</span><small>RUANG {i+1}</small></div>)}</div>
  <section className="mg-escape-room"><div className="mg-escape-room-head"><div><span className="mg-kicker">RUANG {roomIndex+1} • MISI KUNCI</span><h3>{room.name}</h3></div><span className="mg-escape-lock">{locked?'🔓':'🔐'}</span></div>
   <div className="mg-escape-clue"><small>PETUNJUK</small><b>{room.prompt}</b><span>💡 {room.hint}</span></div>
   <div className="mg-escape-options">{room.options.map((option,i)=><button key={`${roomIndex}-${option.arabic}`} className={`${wrong===i?'wrong':''} ${solved===i?'correct':''}`} disabled={locked} onClick={()=>choose(i)}><span className="mg-escape-option-emoji">{option.emoji}</span><b>{option.label}</b><strong className="arabic" dir="rtl">{option.arabic}</strong><small>{String.fromCharCode(65+i)}</small></button>)}</div>
   <p className={`mg-escape-feedback ${solved!==null?'success':''}`}>{toast}</p>
  </section>
  <div className="mg-escape-footer"><span>Setiap jawaban benar membuka satu ruangan.</span><button className="mg-secondary" onClick={retry}><RotateCcw size={14}/> Ulangi misi</button></div>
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
 const size=15+Math.floor((level-1)/10)
 const pool=level<=5?huntBank.slice(0,12):level<=10?huntBank.slice(3,15):level<=15?huntBank.slice(6,18):huntBank.slice(10)
 const eligible=pool.filter(w=>Array.from(stripHarakat(w.word)).length<=size)
 const chosen=seededShuffle(eligible,`word-hunt-five-${level}`).slice(0,5)
 const grid:string[][]=Array.from({length:size},()=>Array(size).fill(''))
 const placed:HuntWord[]=[]
 const dirs:[[number,number],...Array<[number,number]>]=[[0,1],[1,0],[1,1],[0,-1],[-1,1]]
 let placementFailed=false
 for(let index=0;index<5;index++){
  const target=chosen[index]||huntBank[index],chars=Array.from(stripHarakat(target.word))
  const candidates:{r:number;c:number;dr:number;dc:number}[]=[]
  for(const [dr,dc] of dirs)for(let r=0;r<size;r++)for(let c=0;c<size;c++){const er=r+dr*(chars.length-1),ec=c+dc*(chars.length-1);if(er>=0&&er<size&&ec>=0&&ec<size)candidates.push({r,c,dr,dc})}
  const ordered=seededShuffle(candidates,`word-hunt-safe-path-${level}-${index}-${target.word}`)
  const spot=ordered.find(({r,c,dr,dc})=>chars.every((ch,i)=>!grid[r+dr*i][c+dc*i]||grid[r+dr*i][c+dc*i]===ch))
  if(!spot){placementFailed=true;break}
  const path=chars.map((_,i)=>`${spot.r+spot.dr*i}-${spot.c+spot.dc*i}`)
  chars.forEach((ch,i)=>{grid[spot.r+spot.dr*i][spot.c+spot.dc*i]=ch})
  placed.push({...target,path})
 }
 // Deterministic emergency layout: one dedicated row per clue, so all five answers always fit.
 if(placementFailed||placed.length!==5){for(let r=0;r<size;r++)grid[r].fill('');placed.length=0;chosen.forEach((target,index)=>{const chars=Array.from(stripHarakat(target.word)),row=index*2;const path=chars.map((_,i)=>`${row}-${i}`);chars.forEach((ch,i)=>{grid[row][i]=ch});placed.push({...target,path})})}
 const fill=seededRandom(`word-hunt-fill-fixed-${level}`)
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
   <div className="mg-hunt-layout"><div className="mg-word-grid" style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{pointerStart.current=null}}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} data-hunt-cell="true" data-row={r} data-col={c} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${hinted.includes(`${r}-${c}`)?'hint-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={()=>{if(skipClick.current){skipClick.current=false;return}choose(r,c)}}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">DAFTAR PETUNJUK</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p><b>{t.clue}</b><small className="mg-hunt-sentence" dir="rtl">{t.sentence}</small><small>{found.includes(t.word)?t.word:'Tarik huruf untuk membentuk mufradat'}</small></p></div>)}</div><div className="mg-hint-box">Lengkapi kalimat Arab yang rumpang: pahami petunjuk artinya, lalu tarik garis pada kotak huruf untuk membentuk mufradat yang tepat. Kata bisa mendatar, tegak, atau diagonal.</div></aside></div>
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
function sentenceTiles(spec:SentenceSpec,group:number,round=0):string[]{
 const extras=group===0?['الْقَلَمَ','الْبَابَ']:group===1?['الْبَيْتِ','مُجْتَهِدٌ']:group===2?['الطَّالِبَ','الْمَكْتَبَةِ']:['نَفْسُهُ','وَاسِعَةٌ']
 const extraCount=group===0?round:2
 return [...spec.tokens,...extras.slice(0,extraCount).filter(word=>!spec.tokens.includes(word))]
}
function scrambleSentence(tokens:string[],seed='sentence'){const base=tokens.map((_,i)=>i);let mixed=seededShuffle(base,seed);if(mixed.every((n,i)=>n===i)){mixed=[...mixed.slice(1),mixed[0]]}return mixed}
const easySentenceBank:SentenceSpec[]=[
 {tokens:['قَرَأَ','الْوَلَدُ','الْكِتَابَ'],roles:['Fi’il madhi','Fa’il marfu’','Maf’ul bih manshub'],meaning:'Anak laki-laki itu membaca buku.',note:'قَرَأَ adalah fi’il madhi, الْوَلَدُ adalah fa’il yang marfu’, dan الْكِتَابَ adalah maf’ul bih yang manshub.'},
 {tokens:['كَتَبَ','الطَّالِبُ','الدَّرْسَ'],roles:['Fi’il madhi','Fa’il marfu’','Maf’ul bih manshub'],meaning:'Murid itu menulis pelajaran.',note:'كَتَبَ adalah fi’il madhi, الطَّالِبُ adalah fa’il marfu’, dan الدَّرْسَ adalah maf’ul bih manshub.'},
 {tokens:['فَتَحَ','الْمُعَلِّمُ','الْبَابَ'],roles:['Fi’il madhi','Fa’il marfu’','Maf’ul bih manshub'],meaning:'Guru itu membuka pintu.',note:'فَتَحَ adalah fi’il madhi, الْمُعَلِّمُ adalah fa’il marfu’, dan الْبَابَ adalah maf’ul bih manshub.'}
]
function SentenceBuilderGame({level,onWin}:GameProps){
 const group=Math.floor((level-1)/5),base=group*5+(level-1)%5
 const roundCount=group===0?3:group===1?3:group===2?4:5
 const specs=useMemo(()=>group===0?easySentenceBank:Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+((base-group*5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [order,setOrder]=useState<number[]>(()=>scrambleSentence(sentenceTiles(specs[0],group,0),`sentence-builder-${level}-round-1`))
 const [picked,setPicked]=useState<number[]>([])
 const [checked,setChecked]=useState(false)
 const [wrong,setWrong]=useState(false)
 const [feedback,setFeedback]=useState('Susun kalimat dari kanan ke kiri. Ada balok pengecoh, jadi periksa fungsi setiap kata.')
 const [dragged,setDragged]=useState<number|null>(null)
 const spec=specs[round]
 const tileWords=sentenceTiles(spec,group,round)
 const isCorrect=picked.length===spec.tokens.length&&picked.every((v,i)=>v===i)
 const choose=(id:number)=>{if(checked)return;setWrong(false);if(picked.includes(id)){setPicked(v=>v.filter(x=>x!==id));return}if(picked.length>=spec.tokens.length)return;setPicked(v=>[...v,id])}
 const insertOrMove=(id:number,toIndex:number)=>{if(checked)return;setWrong(false);setPicked(v=>{const current=[...v],from=current.indexOf(id);if(from>=0){current.splice(from,1);current.splice(Math.min(toIndex,current.length),0,id);return current}if(current.length>=spec.tokens.length)return current;current.splice(Math.min(toIndex,current.length),0,id);return current})}
 const advance=()=>{if(round+1>=roundCount){onWin(150+level*15);return}const nextRound=round+1;setRound(nextRound);setOrder(scrambleSentence(sentenceTiles(specs[nextRound],group,nextRound),`sentence-builder-${level}-round-${nextRound+1}`));setPicked([]);setChecked(false);setWrong(false);setFeedback('Ronde baru! Susun kembali potongan kata dari kanan ke kiri.')}
 useEffect(()=>{
  if(picked.length!==spec.tokens.length||checked)return
  if(picked.every((v,i)=>v===i)){setChecked(true);setWrong(false);setFeedback(`✨ Kalimat menyatu! ${spec.meaning}`);playFx('good')}
  else{setWrong(true);setFeedback('Belum pas. Geser atau undo balok untuk memperbaiki urutannya.');playFx('bad')}
 },[picked,spec,checked])
 useEffect(()=>{if(!checked)return;const timer=window.setTimeout(advance,1350);return()=>window.clearTimeout(timer)},[checked,round,roundCount,level])
 const undo=()=>{if(checked)return;setWrong(false);setPicked(v=>v.slice(0,-1));setFeedback('Satu balok dikembalikan. Lanjutkan menyusun kalimat.')}
 const clear=()=>{if(checked)return;setPicked([]);setWrong(false);setFeedback('Susunan dikosongkan. Mulai lagi dari potongan pertama.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${roundCount} ronde kalimat • drag/tap balok RTL • snap dan auto-next saat benar`}/>
  <div className="mg-builder-progress"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="✍️"/><StatChip label="JUMLAH KATA" value={String(spec.tokens.length)} icon="🔤"/><StatChip label="TINGKAT" value={['Dasar','Menengah','Lanjut','Kompleks'][group]} icon="📚"/></div>
  <div className="mg-sentence-card"><div className="mg-sentence-prompt"><span className="mg-kicker">SUSUN JUMLAH MUFIDAH</span><p>{group===0?'Susun tiga kata: Fi’il → Fa’il → Maf’ul Bih. Ronde berikutnya menambahkan kata pengecoh.':group===1?'Susun kalimat fi’liyyah dengan urutan yang benar.':group===2?'Perhatikan amil, zharaf, serta kesesuaian na’t-man’ut.':'Analisis struktur kalimat yang memuat idhafah dan tawaabi.'}</p></div>
   <div className={`mg-sentence-answer ${checked?'sentence-snapped':''} ${wrong?'sentence-shake':''}`} dir="rtl" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragged!==null){insertOrMove(dragged,picked.length);setDragged(null)}}}>{picked.length?picked.map((id,i)=><button key={`${id}-${i}`} draggable={!checked} onDragStart={e=>{setDragged(id);e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'}} onClick={()=>choose(id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();e.stopPropagation();if(dragged!==null){insertOrMove(dragged,i);setDragged(null)}}} className={checked?'role-revealed':''}><b>{tileWords[id]}</b>{checked&&<small>{spec.roles[id]}</small>}</button>):<span>اسحب الكلمات إلى هنا أو انقر عليها بالترتيب</span>}</div>
   <div className="mg-sentence-tile-bank" dir="rtl">{order.filter(id=>!picked.includes(id)).map(id=><button key={id} draggable onDragStart={e=>{setDragged(id);e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'}} onClick={()=>choose(id)}>{tileWords[id]}{id>=spec.tokens.length&&<small>?</small>}</button>)}</div>
   <div className="mg-builder-actions"><button className="mg-secondary" onClick={undo} disabled={!picked.length||checked}>↶ Undo</button><button className="mg-secondary" onClick={clear} disabled={!picked.length||checked}>Clear</button>{checked?<button className="mg-primary" onClick={advance}>Lanjut sekarang <ArrowRight size={15}/></button>:<span className="mg-builder-auto-hint">Susun lengkap tanpa balok pengecoh</span>}</div>
   <div className={`mg-sentence-feedback ${checked?'correct':''} ${wrong?'incorrect':''}`}>{feedback}</div>
   {checked&&<div className="mg-role-analysis"><b>Peran kata terdeteksi</b><div dir="rtl">{spec.tokens.map((word,i)=><span key={i}><strong>{word}</strong><small>{spec.roles[i]}</small></span>)}</div><p>{spec.note} · Ronde berikutnya dimulai otomatis.</p></div>}
  </div>
 </div>
}

/* V17: stable per-level content and refined learning-game mechanics. */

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
function SnakesAdventureGame({level,onWin,onEnterFullscreen}:GameProps){
 const finish=81,cols=9,rows=9
 const ladders:Record<number,number>={3:14,8:30,21:42,28:46,36:57,51:72,61:79}
 const snakes:Record<number,number>={17:7,32:19,48:26,64:43,77:55,80:62}
 const snakeThemes=[{base:'#a9e8d5',outline:'#51b19c',belly:'#fff0d6',patchA:'#8bbaff',patchB:'#ffe27b',cheek:'#ffafc0',bow:'#ff9cc6'},{base:'#ffc6d6',outline:'#e689a7',belly:'#fff3dd',patchA:'#c9b6ff',patchB:'#fff08e',cheek:'#ff9db6',bow:'#ffb1d6'},{base:'#bfe6ff',outline:'#73afd5',belly:'#fff4df',patchA:'#a6efcf',patchB:'#ffe07c',cheek:'#ffbbcb',bow:'#ff9fc8'},{base:'#d7c8ff',outline:'#9d87e2',belly:'#fff0d9',patchA:'#96e6da',patchB:'#ffd97a',cheek:'#ffb0c4',bow:'#ffb2d6'},{base:'#ffd4ad',outline:'#de9b59',belly:'#fff2da',patchA:'#9dd6ff',patchB:'#fff086',cheek:'#ffb2c1',bow:'#ffabc9'},{base:'#c4f0e8',outline:'#5db7af',belly:'#fff4dc',patchA:'#9fc2ff',patchB:'#ffe58b',cheek:'#ffb5c7',bow:'#ffacd1'}]
 const [playerCount,setPlayerCount]=useState(1)
 const [nameInputs,setNameInputs]=useState(['Pemain 1','Pemain 2','Pemain 3','Pemain 4'])
 const [started,setStarted]=useState(false)
 const [players,setPlayers]=useState<BoardPlayer[]>([])
 const [positions,setPositions]=useState<number[]>([1,1])
 const positionsRef=useRef<number[]>([1,1])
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
 const quiz=useMemo(()=>limitQuestion(questionFor(1,turnSerial+1),4,`snakes-81-${turnSerial}`),[turnSerial])
 const current=players[turn]
 const isBot=!!current?.isBot
 const board=Array.from({length:rows},(_,row)=>{const fromBottom=rows-1-row;return Array.from({length:cols},(_,col)=>fromBottom%2===0?fromBottom*cols+col+1:fromBottom*cols+(cols-col))}).flat()
 const boardPoint=(n:number)=>{const fromBottom=Math.floor((n-1)/cols),offset=(n-1)%cols,col=fromBottom%2===0?offset:cols-1-offset,row=rows-1-fromBottom;return {x:(col+.5)*100/cols,y:(row+.5)*100/rows}}
 const setPosition=(index:number,value:number)=>{const next=[...positionsRef.current];next[index]=value;positionsRef.current=next;setPositions(next)}
 const advanceTurn=()=>{if(!players.length)return;const next=(turn+1)%players.length;setTurn(next);setTurnSerial(v=>v+1);setPhase('quiz');setWrongChoice(null);setMessage(`Giliran ${players[next].name}. Jawab satu kuis untuk membuka dadu.`)}
 const finishGame=(index:number)=>{if(winGuard.current)return;winGuard.current=true;setWinner(index);setPhase(players[index]?.isBot?'lost':'won');setRolling(false);setMessage(`${players[index]?.name||'Pemain'} mencapai petak 81!`);playFx('good');if(!players[index]?.isBot)window.setTimeout(()=>onWin(score+180),1500)}
 const animateTo=(index:number,target:number,done:()=>void)=>{let cursor=positionsRef.current[index];const step=()=>{if(cursor>=target){done();return}cursor+=1;setPosition(index,cursor);window.setTimeout(step,62)};step()}
 const afterLanding=(index:number,tile:number)=>{
  if(tile>=finish){finishGame(index);return}
  if(ladders[tile]){const destination=ladders[tile];setMessage(`Bagus! ${players[index].name} naik tangga dari ${tile} ke ${destination}.`);playFx('good');window.setTimeout(()=>animateTo(index,destination,()=>{if(destination>=finish)finishGame(index);else advanceTurn()}),240);return}
  if(snakes[tile]){const destination=snakes[tile];setMessage(`${players[index].name} bertemu ular di petak ${tile} dan meluncur ke ${destination}.`);playFx('bad');window.setTimeout(()=>animateTo(index,destination,()=>advanceTurn()),260);return}
  setMessage(`${players[index].name} berhenti di petak ${tile}. Giliran berikutnya.`);advanceTurn()
 }
 const rollDice=()=>{
  if(phase!=='roll'||rolling||!current)return
  setPhase('moving');setRolling(true);const n=1+Math.floor(Math.random()*6);setDice(n);playFx('dice')
  window.setTimeout(()=>{const start=positionsRef.current[turn],target=Math.min(finish,start+n);setMessage(`${current.name} mendapat angka ${n}. Bidak bergerak...`);animateTo(turn,target,()=>{setRolling(false);if(target>=finish)finishGame(turn);else afterLanding(turn,target)})},520)
 }
 const answerQuiz=(index:number)=>{
  if(phase!=='quiz'||isBot)return
  if(index===quiz.answer){setScore(v=>v+10);setPhase('roll');setWrongChoice(null);setMessage('Benar! Tombol lempar dadu sudah terbuka.');playFx('good')}
  else{setWrongChoice(index);setMessage('Belum tepat. Dadu terkunci dan giliran berpindah.');playFx('bad');setPhase('moving');window.setTimeout(()=>advanceTurn(),850)}
 }
 const startGame=()=>{
  const human=Array.from({length:playerCount},(_,i)=>({name:nameInputs[i].trim()||`Pemain ${i+1}`,color:['#5d9fe3','#e6a45f','#a68bdc','#65b99a'][i]}))
  const roster:BoardPlayer[]=playerCount===1?[human[0],{name:'Bot AI',color:'#e58b9a',isBot:true}]:human
  setPlayers(roster);positionsRef.current=roster.map(()=>1);setPositions(roster.map(()=>1));setTurn(0);setTurnSerial(0);setDice(1);setScore(0);setWinner(null);winGuard.current=false;setPhase('quiz');setStarted(true);setMessage(`${roster[0].name}, jawab kuis untuk membuka dadu.`);onEnterFullscreen?.()
 }
 const reset=()=>{positionsRef.current=players.map(()=>1);setPositions(players.map(()=>1));setTurn(0);setTurnSerial(0);setDice(1);setRolling(false);setWinner(null);setScore(0);winGuard.current=false;setWrongChoice(null);setPhase('quiz');setMessage('Permainan baru. Jawab kuis sebelum melempar dadu.')}
 useEffect(()=>{if(!started||phase!=='quiz'||!isBot)return;const timer=window.setTimeout(()=>{const correct=seededRandom(`snakes-bot-quiz-${turnSerial}`)()>.22;if(correct){setPhase('roll');setMessage('Bot menjawab kuis dengan benar dan menyiapkan dadu.')}else{setMessage('Bot salah menjawab. Gilirannya terlewat.');advanceTurn()}},900);return()=>clearTimeout(timer)},[started,phase,isBot,turnSerial])
 useEffect(()=>{if(!started||phase!=='roll'||!isBot)return;const timer=window.setTimeout(()=>rollDice(),650);return()=>clearTimeout(timer)},[started,phase,isBot,turn,turnSerial])
 const activeTokens=(tile:number)=>players.map((player,i)=>positions[i]===tile?<span key={`${player.name}-${i}`} className="mg-snake99-token" style={{background:player.color}} title={player.name}>{i+1}</span>:null)
 if(!started)return <div className="mg-game-stage mg-snake81-stage"><div className="mg-snake81-intro"><span className="mg-snake81-mark">🐍</span><div><small>BOARD ADVENTURE</small><h3>Ular Tangga Arab</h3><p>Satu papan utama · 81 petak · jawab kuis sebelum melempar dadu</p></div></div><div className="mg-snake99-setup"><h3>Siapa yang akan bermain?</h3><div className="mg-snake99-count">{[1,2,3,4].map(n=><button key={n} className={playerCount===n?'active':''} onClick={()=>setPlayerCount(n)}>{n}<small>{n===1?'Pemain + Bot':`${n} pemain`}</small></button>)}</div><div className="mg-snake99-names">{Array.from({length:playerCount},(_,i)=><label key={i}>Nama Pemain {i+1}<input value={nameInputs[i]} maxLength={18} onChange={e=>setNameInputs(old=>old.map((v,j)=>j===i?e.target.value:v))} placeholder={`Pemain ${i+1}`}/></label>)}</div>{playerCount===1&&<p className="mg-snake99-bot-note">Mode satu pemain akan ditemani Bot AI.</p>}<button className="mg-primary mg-snake99-start" onClick={startGame}>Mulai papan <ArrowRight size={16}/></button></div></div>
 return <div className="mg-game-stage mg-snake81-stage"><div className="mg-snake81-heading"><div><small>BOARD ADVENTURE</small><h3>Ular Tangga Arab</h3><p>81 petak · jawab kuis → lempar dadu → naik tangga atau turun ular</p></div><span className="mg-snake81-finish-pill">🏁 PETAK 81</span></div>
  <div className="mg-snake99-stats"><StatChip label="PAPAN" value="81 PETAK" icon="🎲"/><StatChip label="GILIRAN" value={current?.name||'—'} icon="👣"/><StatChip label="DADU" value={String(dice)} icon="🎲"/><StatChip label="POIN" value={String(score)} icon="⭐"/></div>
  <div className="mg-snake99-layout"><div className="mg-snake99-board-wrap mg-snake-illustrated-wrap">
   <div className="mg-snake-board-ribbon"><span>🐍 ULAR TANGGA</span><small>Petualangan kosakata Arab</small></div>
   <div className="mg-snake99-board-top"><b>🌱 START · 1</b><b>FINISH · 81 🏆</b></div>
   <div className="mg-snake99-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs>
     <filter id="snakeSoftShadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation=".65"/><feOffset dy=".45"/><feComponentTransfer><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    {Object.entries(ladders).map(([a,b])=>{
     const p=boardPoint(Number(a)),q=boardPoint(b),dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1,ox=-dy/len*1.25,oy=dx/len*1.25;
     const rungs=[.12,.25,.38,.51,.64,.77,.9];
     return <g key={`ladder-${a}`} className="mg-snake81-ladder" filter="url(#snakeSoftShadow)">
      <line className="ladder-rail-shadow" x1={p.x+ox} y1={p.y+oy} x2={q.x+ox} y2={q.y+oy}/><line className="ladder-rail-shadow" x1={p.x-ox} y1={p.y-oy} x2={q.x-ox} y2={q.y-oy}/>
      <line className="ladder-rail" x1={p.x+ox} y1={p.y+oy} x2={q.x+ox} y2={q.y+oy}/><line className="ladder-rail" x1={p.x-ox} y1={p.y-oy} x2={q.x-ox} y2={q.y-oy}/>
      {rungs.map(t=><g key={t}><line className="ladder-rung-shadow" x1={p.x+dx*t+ox} y1={p.y+dy*t+oy} x2={p.x+dx*t-ox} y2={p.y+dy*t-oy}/><line className="ladder-rung" x1={p.x+dx*t+ox} y1={p.y+dy*t+oy} x2={p.x+dx*t-ox} y2={p.y+dy*t-oy}/></g>)}
      <circle cx={p.x+ox} cy={p.y+oy} r=".55" className="ladder-cap"/><circle cx={q.x-ox} cy={q.y-oy} r=".55" className="ladder-cap"/>
     </g>
    })}
    {Object.entries(snakes).map(([a,b],i)=>{
     const p=boardPoint(Number(a)),q=boardPoint(b),dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,side=i%2?1:-1;
     const amp=Math.min(6.05,Math.max(3.7,len*.145));
     const c1={x:p.x+dx*.17+nx*amp*side,y:p.y+dy*.17+ny*amp*side},c2={x:p.x+dx*.34+nx*amp*.85*side,y:p.y+dy*.34+ny*amp*.85*side},mid={x:p.x+dx*.5-nx*amp*.62*side,y:p.y+dy*.5-ny*amp*.62*side},c3={x:p.x+dx*.67-nx*amp*.92*side,y:p.y+dy*.67-ny*amp*.92*side},c4={x:p.x+dx*.84+nx*amp*.56*side,y:p.y+dy*.84+ny*amp*.56*side};
     const d=`M${p.x},${p.y+1.05} C${c1.x},${c1.y} ${c2.x},${c2.y} ${mid.x},${mid.y} C${c3.x},${c3.y} ${c4.x},${c4.y} ${q.x},${q.y}`;
     const theme=snakeThemes[i%snakeThemes.length];
     const angle=Math.atan2(dy,dx)*180/Math.PI;
     const patches=[.22,.41,.62,.81].map((t,j)=>({x:p.x+dx*t+nx*Math.sin(t*Math.PI*2)*amp*.58*side,y:p.y+dy*t+ny*Math.sin(t*Math.PI*2)*amp*.58*side,rx:j%2?1.08:1.38,ry:j%2?.62:.82,fill:j%2?theme.patchA:theme.patchB,dot:j%2?theme.patchB:theme.patchA,rot:angle+(j%2?24:-18)}));
     return <g key={`snake-${a}`} className="mg-snake81-snake" filter="url(#snakeSoftShadow)">
      <path className="snake-shadow" d={d}/>
      <path className="snake-outline" d={d} style={{stroke:theme.outline}}/>
      <path className="snake-body" d={d} style={{stroke:theme.base}}/>
      <path className="snake-belly" d={d} style={{stroke:theme.belly}}/>
      <path className="snake-gloss" d={d}/>
      {patches.map((patch,j)=><g key={j}>
       <ellipse className="snake-patch" cx={patch.x} cy={patch.y} rx={patch.rx} ry={patch.ry} transform={`rotate(${patch.rot} ${patch.x} ${patch.y})`} style={{fill:patch.fill}}/>
       <circle className="snake-patch-dot" cx={patch.x-(j%2?.48:.34)} cy={patch.y-(j%2?.18:.26)} r={j%2?.22:.18} style={{fill:patch.dot}}/>
      </g>)}
      <ellipse className="snake-tail-cap" cx={q.x} cy={q.y} rx="1.02" ry=".82" style={{fill:theme.belly}}/>
      <g className="snake-toy-face" transform={`translate(${p.x} ${p.y-.05})`}>
       <ellipse className="snake-head-shadow" cx=".14" cy=".4" rx="3.1" ry="2.68"/>
       <ellipse className="snake-head" cx="0" cy="0" rx="2.88" ry="2.52" style={{fill:theme.base,stroke:theme.outline}}/>
       <ellipse className="snake-muzzle" cx=".12" cy=".82" rx="1.56" ry=".78" style={{fill:theme.belly}}/>
       <ellipse className="snake-eye-white" cx="-.86" cy="-.54" rx=".66" ry=".78"/><ellipse className="snake-eye-white" cx=".94" cy="-.54" rx=".66" ry=".78"/>
       <circle className="snake-pupil" cx="-.75" cy="-.48" r=".32"/><circle className="snake-pupil" cx="1.04" cy="-.48" r=".32"/>
       <circle className="snake-eye-glint" cx="-.82" cy="-.63" r=".11"/><circle className="snake-eye-glint" cx=".97" cy="-.63" r=".11"/>
       <circle className="snake-cheek" cx="-1.8" cy=".46" r=".5" style={{fill:theme.cheek}}/><circle className="snake-cheek" cx="1.82" cy=".46" r=".5" style={{fill:theme.cheek}}/>
       <circle className="snake-nostril" cx="-.26" cy=".72" r=".075"/><circle className="snake-nostril" cx=".35" cy=".72" r=".075"/>
       <path className="snake-smile" d="M-.6,1.1 Q0,1.52 .66,1.08"/>
       <path className="snake-head-shine" d="M-1.72,-1.46 Q-1.05,-2.05 -.18,-1.95"/>
       {(i===0||i===2||i===4)&&<g className="snake-bow" transform="translate(-1.62 -1.84)">
        <ellipse cx="-.52" cy="0" rx=".58" ry=".44" style={{fill:theme.bow,stroke:'#fff6fb',strokeWidth:.15}}/>
        <ellipse cx=".52" cy="0" rx=".58" ry=".44" style={{fill:theme.bow,stroke:'#fff6fb',strokeWidth:.15}}/>
        <circle cx="0" cy="0" r=".2" style={{fill:'#ffd9eb',stroke:'#fff',strokeWidth:.08}}/>
       </g>}
      </g>
     </g>
    })}
   </svg>
   {board.map(n=><div key={n} className={`mg-snake99-cell ${(Math.floor((n-1)/cols)+(n-1)%cols)%2?'alt':''} ${ladders[n]?'ladder':''} ${snakes[n]?'snake':''} ${n===81?'finish':''} ${n===1?'start':''}`}><small>{n}</small>{ladders[n]&&<span className="mg-snake81-tile-mark up">↑</span>}{snakes[n]&&<span className="mg-snake81-tile-mark down">↓</span>}{n===81&&<strong>🏆</strong>}<div>{activeTokens(n)}</div></div>)}
   </div>
   <div className="mg-snake99-legend"><span>🪜 Tangga: naik</span><span>🐍 Ular: turun</span>{players.map((player,i)=><span key={`${player.name}-${i}`}><i style={{background:player.color}}/>{player.name}</span>)}</div>
  </div><aside className="mg-snake99-side"><div className="mg-snake99-player-list">{players.map((player,i)=><div key={`${player.name}-${i}`} className={turn===i?'active':''}><i style={{background:player.color}}/><span><b>{player.name}</b><small>Petak {positions[i]||1}</small></span><strong>{Math.round((positions[i]||1)/81*100)}%</strong></div>)}</div>
    <div className="mg-snake99-turn"><span>{isBot?'🤖 BOT AI':`GILIRAN ${current?.name||''}`}</span><p>{message}</p></div>
    {phase==='quiz'&&<div className="mg-snake99-quiz"><small>1 SOAL SEBELUM LEMPAR DADU</small><p>{quiz.prompt}</p><b dir="rtl" className="arabic">{quiz.arabic}</b><div>{quiz.options.map((option,i)=><button key={i} disabled={isBot} className={wrongChoice===i?'wrong':''} onClick={()=>answerQuiz(i)}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div>{isBot&&<em>Bot sedang menjawab otomatis...</em>}</div>}
    {phase==='roll'&&!isBot&&<button className="mg-primary mg-snake99-roll" onClick={rollDice} disabled={rolling}>🎲 {rolling?'Dadu berputar...':'Benar! Lempar dadu'}</button>}
    {phase==='roll'&&isBot&&<p className="mg-snake99-bot-note">Bot menjawab benar. Dadu akan dilempar otomatis.</p>}
    {phase==='moving'&&<div className="mg-snake99-wait">{rolling?'🎲 Dadu berputar dan bidak bergerak...':'Giliran sedang diproses...'}</div>}
    {phase==='lost'&&<FailurePanel title="Bot lebih dulu mencapai petak 81!" detail="Permainan selesai. Coba lagi dan kumpulkan poin kuis." onRetry={reset}/>}
    {phase!=='won'&&<button className="mg-text-button" onClick={reset}>Mulai ulang papan</button>}
   </aside></div>
  {phase==='won'&&<div className="mg-snake99-victory-overlay"><div className="mg-snake99-victory"><div className="mg-snake99-confetti">✦ ✧ ✦ ✧ ✦ ✧ ✦</div><span>🏆</span><h3>{players[winner??0]?.name} MENANG!</h3><b>+20 XP</b><p>Petak 81 berhasil dicapai. Selamat!</p><div className="mg-snake99-confetti">✧ ✦ ✧ ✦ ✧ ✦ ✧</div></div></div>}
 </div>
}

type WorldObject={id:string;row:number;col:number;emoji:string;arabic:string;meaning:string;clue:string}
type WorldScene={name:string;emoji:string;description:string;objects:WorldObject[]}
const worldScenes:WorldScene[]=[
 {name:'RUMAH',emoji:'🏠',description:'Jelajahi kamar, ruang keluarga, dan dapur. Dekati benda lalu tekan Interaksi.',objects:[
  {id:'bed',row:1,col:1,emoji:'🛏️',arabic:'سَرِيرٌ',meaning:'Tempat tidur',clue:'Ada di kamar untuk beristirahat.'},{id:'chair',row:2,col:4,emoji:'🪑',arabic:'كُرْسِيٌّ',meaning:'Kursi',clue:'Digunakan untuk duduk.'},{id:'table',row:4,col:2,emoji:'🪵',arabic:'طَاوِلَةٌ',meaning:'Meja',clue:'Tempat meletakkan buku atau makanan.'},{id:'door',row:5,col:5,emoji:'🚪',arabic:'بَابٌ',meaning:'Pintu',clue:'Jalan masuk dan keluar rumah.'},{id:'kitchen',row:3,col:5,emoji:'🍳',arabic:'مَطْبَخٌ',meaning:'Dapur',clue:'Tempat memasak makanan.'},{id:'home-sentence',row:0,col:4,emoji:'📜',arabic:'أَجْلِسُ فِي غُرْفَةِ الْجُلُوسِ',meaning:'Saya duduk di ruang keluarga.',clue:'Kalimat pendek tentang kegiatan di rumah.'}]},
 {name:'SEKOLAH',emoji:'🏫',description:'Cari benda dan tempat di kelas, perpustakaan, serta halaman sekolah.',objects:[
  {id:'board',row:1,col:2,emoji:'🧑‍🏫',arabic:'سَبُّورَةٌ',meaning:'Papan tulis',clue:'Guru menulis pelajaran di sini.'},{id:'desk',row:2,col:5,emoji:'🪑',arabic:'مَكْتَبٌ',meaning:'Meja belajar',clue:'Tempat siswa menulis.'},{id:'book',row:4,col:1,emoji:'📚',arabic:'كِتَابٌ',meaning:'Buku',clue:'Dibaca untuk memperoleh pengetahuan.'},{id:'bag',row:5,col:4,emoji:'🎒',arabic:'حَقِيبَةٌ',meaning:'Tas',clue:'Untuk membawa perlengkapan sekolah.'},{id:'library',row:3,col:3,emoji:'🏛️',arabic:'مَكْتَبَةٌ',meaning:'Perpustakaan',clue:'Tempat membaca dan meminjam buku.'},{id:'school-sentence',row:0,col:4,emoji:'📜',arabic:'أَدْرُسُ فِي الْمَكْتَبَةِ',meaning:'Saya belajar di perpustakaan.',clue:'Kalimat tentang kegiatan belajar di sekolah.'}]},
 {name:'MASJID',emoji:'🕌',description:'Temukan benda dan bagian bangunan di lingkungan masjid.',objects:[
  {id:'quran',row:1,col:1,emoji:'📖',arabic:'مُصْحَفٌ',meaning:'Mushaf Al-Qur’an',clue:'Kitab suci umat Islam.'},{id:'prayer',row:2,col:4,emoji:'🧎',arabic:'سَجَّادَةٌ',meaning:'Sajadah',clue:'Alas untuk salat.'},{id:'mihrab',row:4,col:2,emoji:'🕌',arabic:'مِحْرَابٌ',meaning:'Mihrab',clue:'Tempat imam memimpin salat.'},{id:'minaret',row:1,col:5,emoji:'🗼',arabic:'مِئْذَنَةٌ',meaning:'Menara masjid',clue:'Menara untuk mengumandangkan azan.'},{id:'water',row:5,col:4,emoji:'🚰',arabic:'مَاءٌ',meaning:'Air',clue:'Digunakan untuk berwudu.'},{id:'mosque-sentence',row:0,col:4,emoji:'📜',arabic:'أُصَلِّي فِي الْمَسْجِدِ',meaning:'Saya salat di masjid.',clue:'Kalimat tentang kegiatan di masjid.'}]},
 {name:'PASAR',emoji:'🏪',description:'Jelajahi kios dan temukan kosakata kegiatan jual beli.',objects:[
  {id:'apple',row:1,col:1,emoji:'🍎',arabic:'تُفَّاحٌ',meaning:'Apel',clue:'Buah yang dijual di pasar.'},{id:'seller',row:2,col:5,emoji:'🧑‍🍳',arabic:'بَائِعٌ',meaning:'Penjual',clue:'Orang yang menawarkan barang.'},{id:'basket',row:4,col:2,emoji:'🧺',arabic:'سَلَّةٌ',meaning:'Keranjang',clue:'Wadah untuk membawa belanjaan.'},{id:'money',row:5,col:5,emoji:'💵',arabic:'نُقُودٌ',meaning:'Uang',clue:'Alat pembayaran.'},{id:'scale',row:3,col:3,emoji:'⚖️',arabic:'مِيزَانٌ',meaning:'Timbangan',clue:'Alat untuk mengukur berat.'},{id:'market-sentence',row:0,col:4,emoji:'📜',arabic:'أَشْتَرِي التُّفَّاحَ مِنَ السُّوقِ',meaning:'Saya membeli apel dari pasar.',clue:'Kalimat tentang kegiatan berbelanja.'}]}
]
type ExplorerTarget={id:string;row:number;col:number;emoji:string;arabic:string;meaning:string;note:string;area:string}
type ExplorerWorld={title:string;route:string;difficulty:string;description:string;start:[number,number];targets:ExplorerTarget[]}
const explorerWorlds:ExplorerWorld[]=[
 {title:'Rumah ke Sekolah',route:'RUMAH → JALAN LINGKUNGAN → SEKOLAH',difficulty:'EASY',description:'Jelajahi halaman rumah, susuri jalan lingkungan, lalu temukan benda di ruang kelas.',start:[3,1],targets:[
  {id:'home-bed',row:1,col:1,emoji:'🛏️',arabic:'سَرِيرٌ',meaning:'Tempat tidur',note:'Benda di kamar untuk beristirahat.',area:'RUMAH'},
  {id:'home-door',row:5,col:2,emoji:'🚪',arabic:'بَابٌ',meaning:'Pintu',note:'Jalan untuk masuk dan keluar rumah.',area:'RUMAH'},
  {id:'road-car',row:3,col:5,emoji:'🚗',arabic:'سَيَّارَةٌ',meaning:'Mobil',note:'Kendaraan yang berjalan di jalan.',area:'JALAN'},
  {id:'road-tree',row:3,col:8,emoji:'🌳',arabic:'شَجَرَةٌ',meaning:'Pohon',note:'Tumbuhan yang tumbuh di tepi jalan.',area:'JALAN'},
  {id:'school-book',row:1,col:11,emoji:'📚',arabic:'كِتَابٌ',meaning:'Buku',note:'Benda untuk membaca dan belajar.',area:'SEKOLAH'},
  {id:'school-board',row:5,col:11,emoji:'🧑‍🏫',arabic:'سَبُّورَةٌ',meaning:'Papan tulis',note:'Tempat guru menulis pelajaran.',area:'SEKOLAH'}]},
 {title:'Sekolah ke Pasar',route:'SEKOLAH → PERPUSTAKAAN → PASAR',difficulty:'MEDIUM',description:'Jelajahi halaman sekolah, masuk ke perpustakaan, lalu lanjutkan perjalanan ke pasar.',start:[3,1],targets:[
  {id:'school-desk',row:1,col:1,emoji:'🪑',arabic:'مَكْتَبٌ',meaning:'Meja belajar',note:'Tempat siswa menulis dan membaca.',area:'SEKOLAH'},
  {id:'school-bag',row:5,col:1,emoji:'🎒',arabic:'حَقِيبَةٌ',meaning:'Tas',note:'Untuk membawa perlengkapan belajar.',area:'SEKOLAH'},
  {id:'library-book',row:1,col:6,emoji:'📚',arabic:'مَكْتَبَةٌ',meaning:'Perpustakaan',note:'Tempat membaca dan meminjam buku.',area:'PERPUSTAKAAN'},
  {id:'library-pen',row:0,col:7,emoji:'✏️',arabic:'قَلَمٌ',meaning:'Pulpen',note:'Alat untuk menulis.',area:'PERPUSTAKAAN'},
  {id:'market-apple',row:1,col:11,emoji:'🍎',arabic:'تُفَّاحٌ',meaning:'Apel',note:'Buah yang dijual di pasar.',area:'PASAR'},
  {id:'market-seller',row:5,col:11,emoji:'🧑‍🌾',arabic:'بَائِعٌ',meaning:'Penjual',note:'Orang yang menjual barang.',area:'PASAR'},
  {id:'market-money',row:3,col:8,emoji:'💵',arabic:'نُقُودٌ',meaning:'Uang',note:'Alat untuk membayar barang.',area:'JALAN KE PASAR'}]},
 {title:'Kompleks Kota',route:'RUMAH → MASJID → PASAR → SEKOLAH',difficulty:'HARD',description:'Jelajahi kawasan kota yang saling terhubung dan kumpulkan semua kosakata serta kalimat misi.',start:[3,1],targets:[
  {id:'city-bed',row:1,col:1,emoji:'🛏️',arabic:'سَرِيرٌ',meaning:'Tempat tidur',note:'Benda di kamar untuk beristirahat.',area:'RUMAH'},
  {id:'city-tree',row:3,col:4,emoji:'🌳',arabic:'شَجَرَةٌ',meaning:'Pohon',note:'Tumbuhan di tepi jalan kota.',area:'JALAN KOTA'},
  {id:'city-quran',row:1,col:6,emoji:'📖',arabic:'مُصْحَفٌ',meaning:'Mushaf Al-Qur’an',note:'Kitab suci umat Islam.',area:'MASJID'},
  {id:'city-prayer',row:0,col:7,emoji:'🧎',arabic:'سَجَّادَةٌ',meaning:'Sajadah',note:'Alas untuk melaksanakan salat.',area:'MASJID'},
  {id:'city-apple',row:5,col:6,emoji:'🍎',arabic:'تُفَّاحٌ',meaning:'Apel',note:'Buah yang dijual di pasar.',area:'PASAR'},
  {id:'city-seller',row:6,col:7,emoji:'🧑‍🌾',arabic:'بَائِعٌ',meaning:'Penjual',note:'Orang yang menjual barang.',area:'PASAR'},
  {id:'city-book',row:1,col:11,emoji:'📚',arabic:'كِتَابٌ',meaning:'Buku',note:'Benda untuk membaca dan belajar.',area:'SEKOLAH'},
  {id:'city-board',row:5,col:11,emoji:'🧑‍🏫',arabic:'سَبُّورَةٌ',meaning:'Papan tulis',note:'Tempat guru menulis pelajaran.',area:'SEKOLAH'}]}
]
function ExplorerWorldGame({level,onWin}:GameProps){
 const world=explorerWorlds[Math.max(0,Math.min(2,level-1))]
 const width=13,height=7
 const [player,setPlayer]=useState<[number,number]>(world.start)
 const [seen,setSeen]=useState<string[]>([])
 const [collected,setCollected]=useState<string[]>([])
 const [active,setActive]=useState<ExplorerTarget|null>(null)
 const [steps,setSteps]=useState(0)
 const [toast,setToast]=useState(`Misi pertama: cari ${world.targets[0].meaning}. Ikuti arah panah di peta.`)
 const [stick,setStick]=useState({x:0,y:0})
 const [joystickActive,setJoystickActive]=useState(false)
 const stickRef=useRef({x:0,y:0})
 const joystickRef=useRef<HTMLDivElement|null>(null)
 const winRef=useRef(false)
 const playerKey=`${player[0]}-${player[1]}`
 const target=world.targets.find(o=>!collected.includes(o.id))
 const distance=target?Math.abs(target.row-player[0])+Math.abs(target.col-player[1]):99
 const nearby=!!target&&distance<=1
 const direction=target?(Math.abs(target.col-player[1])>=Math.abs(target.row-player[0])?(target.col>player[1]?'→ TIMUR':'← BARAT'):(target.row>player[0]?'↓ SELATAN':'↑ UTARA')):'SELESAI'
 const objectAt=new Map(world.targets.map(o=>[`${o.row}-${o.col}`,o]))
 const landmarkSets:Record<number,{row:number;col:number;emoji:string;label:string;kind:string}[]>={
  1:[{row:2,col:1,emoji:'🏠',label:'RUMAH',kind:'home'},{row:3,col:7,emoji:'🚗',label:'JALAN',kind:'road'},{row:3,col:11,emoji:'🏫',label:'SEKOLAH',kind:'school'}],
  2:[{row:2,col:1,emoji:'🏫',label:'SEKOLAH',kind:'school'},{row:1,col:7,emoji:'📚',label:'PERPUS',kind:'library'},{row:3,col:11,emoji:'🏪',label:'PASAR',kind:'market'}],
  3:[{row:2,col:1,emoji:'🏠',label:'RUMAH',kind:'home'},{row:1,col:7,emoji:'🕌',label:'MASJID',kind:'mosque'},{row:5,col:7,emoji:'🏪',label:'PASAR',kind:'market'},{row:3,col:11,emoji:'🏫',label:'SEKOLAH',kind:'school'}]
 }
 const landmarkAt=new Map((landmarkSets[level]||[]).map(item=>[`${item.row}-${item.col}`,item]))
 const isWalkable=(r:number,c:number)=>{
  if(level===1)return (c>=0&&c<=2&&r>=1&&r<=5)||(r===3&&c>=3&&c<=9)||(c>=10&&c<=12&&r>=1&&r<=5)
  if(level===2)return (c>=0&&c<=2&&r>=1&&r<=5)||(r===3&&c>=3&&c<=9)||(c>=5&&c<=7&&r>=0&&r<=2)||(c>=10&&c<=12&&r>=1&&r<=5)
  return (c>=0&&c<=2&&r>=1&&r<=5)||(r===3&&c>=3&&c<=9)||(c>=5&&c<=7&&r>=0&&r<=2)||(c>=5&&c<=7&&r>=4&&r<=6)||(c>=10&&c<=12&&r>=1&&r<=5)
 }
 const zoneAt=(r:number,c:number)=>{
  if(level===1){if(c<=2)return 'home';if(c>=10)return 'school';return 'road'}
  if(level===2){if(c<=2)return 'school';if(c>=10)return 'market';if(r<=2&&c>=5&&c<=7)return 'library';return 'road'}
  if(c<=2)return 'home';if(c>=10)return 'school';if(r<=2&&c>=5&&c<=7)return 'mosque';if(r>=4&&c>=5&&c<=7)return 'market';return 'road'
 }
 const zoneLabel=(zone:string)=>({home:'RUMAH',school:'SEKOLAH',road:'JALAN',library:'PERPUSTAKAAN',market:'PASAR',mosque:'MASJID'} as Record<string,string>)[zone]||'LINGKUNGAN'
 const zoneEmoji=(zone:string)=>({home:'🏠',school:'🏫',road:'🧱',library:'📚',market:'🏪',mosque:'🕌'} as Record<string,string>)[zone]||'🌿'
 useEffect(()=>{setPlayer(world.start);setSeen([]);setCollected([]);setActive(null);setSteps(0);setToast(`Misi pertama: cari ${world.targets[0].meaning}. Ikuti arah panah di peta.`);winRef.current=false},[level])
 useEffect(()=>{const keys:string[]=[];for(let r=0;r<height;r++)for(let c=0;c<width;c++)if(Math.abs(r-player[0])+Math.abs(c-player[1])<=3)keys.push(`${r}-${c}`);setSeen(prev=>Array.from(new Set([...prev,...keys])))},[player])
 const moveRef=useRef<(dx:number,dy:number)=>void>(()=>{})
 const move=(dx:number,dy:number)=>{if(active)return;const next:[number,number]=[Math.max(0,Math.min(height-1,player[0]+dy)),Math.max(0,Math.min(width-1,player[1]+dx))];if(!isWalkable(next[0],next[1])){setToast('Jalur belum bisa dilewati. Ikuti jalan blok yang menghubungkan lokasi.');return}setPlayer(next);setSteps(v=>v+1);const obj=objectAt.get(`${next[0]}-${next[1]}`);setToast(obj&&!collected.includes(obj.id)?`Kamu menemukan ${obj.meaning}. Tekan tombol AKSI untuk memeriksa.`:`Terus berjalan. Target berikutnya berada di arah ${direction}.`)}
 moveRef.current=move
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const map:Record<string,[number,number]>={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};const d=map[e.code];if(d){e.preventDefault();moveRef.current(d[0],d[1])}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 useEffect(()=>{if(!joystickActive)return;const timer=window.setInterval(()=>{const v=stickRef.current;if(Math.hypot(v.x,v.y)<.38)return;const dx=Math.abs(v.x)>Math.abs(v.y)?Math.sign(v.x):0,dy=Math.abs(v.y)>=Math.abs(v.x)?Math.sign(v.y):0;moveRef.current(dx,dy)},190);return()=>clearInterval(timer)},[joystickActive])
 const updateJoystick=(e:ReactPointerEvent<HTMLDivElement>)=>{const rect=e.currentTarget.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;let x=(e.clientX-cx)/(rect.width*.36),y=(e.clientY-cy)/(rect.height*.36);const mag=Math.hypot(x,y);if(mag>1){x/=mag;y/=mag}const next={x,y};stickRef.current=next;setStick(next)}
 const beginJoystick=(e:ReactPointerEvent<HTMLDivElement>)=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);setJoystickActive(true);updateJoystick(e)}
 const endJoystick=(e:ReactPointerEvent<HTMLDivElement>)=>{e.preventDefault();setJoystickActive(false);stickRef.current={x:0,y:0};setStick({x:0,y:0})}
 const interact=()=>{if(!target)return;if(!nearby){setToast(`Dekati target: ${target.meaning}. Ikuti penunjuk arah ${direction}.`);playFx('bad');return}setActive(target);setToast(`Objek ditemukan di ${target.area}. Pelajari mufradatnya lalu kumpulkan.`);playFx('click')}
 const collect=()=>{if(!active)return;const next=[...collected,active.id];setCollected(next);setActive(null);setToast(`${active.arabic} berarti ${active.meaning}. ${next.length===world.targets.length?'Semua target di peta ini terkumpul!':'Target berikutnya sudah ditandai.'}`);speakArabic(active.arabic);playFx('good');if(next.length===world.targets.length&&!winRef.current){winRef.current=true;window.setTimeout(()=>onWin(180+level*30+next.length*20),500)}}
 const reset=()=>{setPlayer(world.start);setCollected([]);setActive(null);setSteps(0);setSeen([]);winRef.current=false;setToast(`Peta dimulai ulang. Cari ${world.targets[0].meaning}.`)}
 const visible=new Set(seen)
 const cellContent=(r:number,c:number)=>{const key=`${r}-${c}`,obj=objectAt.get(key),found=obj&&collected.includes(obj.id),isPlayer=playerKey===key,zone=zoneAt(r,c),landmark=landmarkAt.get(key);if(isPlayer)return <span className="mg-voxel-player" aria-label="Karakter pemain"><i className="voxel-player-head"/><i className="voxel-player-body"/><i className="voxel-player-leg left"/><i className="voxel-player-leg right"/></span>;if(obj&&visible.has(key))return <><span className="mg-voxel-item">{found?'✨':obj.emoji}</span><small className={found?'voxel-found-label':'voxel-target-label'}>{found?'TERKUMPUL':'TARGET'}</small></>;if(landmark&&visible.has(key))return <><span className="mg-voxel-landmark">{landmark.emoji}</span><small>{landmark.label}</small></>;if(!isWalkable(r,c))return <span className="mg-voxel-nature">{(r+c)%3===0?'🌲':(r+c)%3===1?'🌳':'🌼'}</span>;if(!visible.has(key))return <span className="mg-voxel-fog">☁️</span>;if(zone==='road')return <><span className="mg-voxel-road-mark">···</span><small>JALAN</small></>;return <><span className="mg-voxel-ground">{zoneEmoji(zone)}</span><small>{zoneLabel(zone)}</small></>}
 const progress=collected.length/world.targets.length*100
 return <div className="mg-game-stage mg-explorer-world-stage"><div className="mg-explorer-world-heading"><div><small>WORLD {level} · {world.difficulty}</small><h3>{world.title}</h3><p>{world.description}</p></div><span>🧭 {collected.length}/{world.targets.length}</span></div><div className="mg-explorer-progress"><i style={{width:`${progress}%`}}/></div>
  <div className="mg-explorer-stats"><StatChip label="DUNIA" value={world.difficulty} icon="🗺️"/><StatChip label="TARGET" value={`${collected.length}/${world.targets.length}`} icon="🎯"/><StatChip label="LANGKAH" value={String(steps)} icon="👣"/></div>
  <div className="mg-explorer-v19-layout"><div className="mg-explorer-v19-map-panel"><div className="mg-explorer-v22-map-banner"><div><small>VOXEL ADVENTURE WORLD</small><b>{world.route}</b></div><span>🧭 PETA JELAJAH</span></div><div className="mg-explorer-v19-map" style={{gridTemplateColumns:`repeat(${width},minmax(0,1fr))`}}>{Array.from({length:height*width},(_,i)=>{const r=Math.floor(i/width),c=i%width,key=`${r}-${c}`,obj=objectAt.get(key),isPlayer=playerKey===key,found=obj&&collected.includes(obj.id),isTarget=obj?.id===target?.id,walkable=isWalkable(r,c),show=visible.has(key),zone=zoneAt(r,c),landmark=landmarkAt.get(key);return <button key={key} className={`mg-explorer-v22-tile ${walkable?'walkable':'terrain'} zone-${zone} ${show?'revealed':'fog'} ${isPlayer?'player':''} ${found?'collected':''} ${isTarget&&show?'target':''} ${landmark&&show?`landmark landmark-${landmark.kind}`:''}`} disabled={!walkable||active!==null||Math.abs(player[0]-r)+Math.abs(player[1]-c)!==1} onClick={()=>move(c-player[1],r-player[0])} aria-label={obj?`${obj.meaning} ${obj.area}`:landmark?landmark.label:`Peta ${r+1}, ${c+1}`}>{cellContent(r,c)}</button>})}</div><div className="mg-explorer-v19-map-key"><span>🧍 Karakter</span><span>⭐ Target mufradat</span><span>🏠 Lokasi</span><span>✨ Sudah ditemukan</span><span>☁️ Kabut peta</span></div></div>
   <aside className="mg-explorer-v19-side"><div className="mg-explorer-v19-mission"><small>MISI BERIKUTNYA · {collected.length+1}/{world.targets.length}</small><b>{target?`Cari ${target.meaning}`:'Semua target ditemukan!'}</b><span className="mg-explorer-direction">{target?`Arah tujuan: ${direction}`:'Peta selesai'}</span>{target&&<span className="mg-explorer-target-area">Area tujuan: {target.area}</span>}</div><p className="mg-game-instruction">{toast}</p>
    <div className="mg-explorer-v19-controls"><div className="mg-joystick" ref={joystickRef} onPointerDown={beginJoystick} onPointerMove={e=>{if(joystickActive)updateJoystick(e)}} onPointerUp={endJoystick} onPointerCancel={endJoystick} aria-label="Joystick gerak"><span className="mg-joystick-ring">MOVE</span><i style={{transform:`translate(${stick.x*27}px,${stick.y*27}px)`}}/></div><button className="mg-explorer-action" onClick={interact} disabled={!nearby||!!active}>A<br/><small>AKSI</small></button></div>
    <div className="mg-explorer-v19-keyboard-note">PC: tombol panah atau WASD. HP: geser joystick, lalu tekan AKSI saat berada dekat objek.</div>
    {active&&<div className="mg-explorer-v19-found"><span>{active.emoji}</span><small>OBJEK DITEMUKAN · {active.area}</small><b dir="rtl" className="arabic">{active.arabic}</b><strong>{active.meaning}</strong><p>{active.note}</p><button className="mg-primary" onClick={collect}>Kumpulkan mufradat</button></div>}
    <div className="mg-explorer-v19-collection"><b>KOLEKSI MUFRADAT</b>{world.targets.map((o,i)=><div key={o.id} className={collected.includes(o.id)?'found':''}><span>{collected.includes(o.id)?'✓':i===collected.length?'🎯':'○'}</span><p><strong className={collected.includes(o.id)?'arabic':''} dir={collected.includes(o.id)?'rtl':'ltr'}>{collected.includes(o.id)?o.arabic:`Target ${i+1}`}</strong><small>{collected.includes(o.id)?o.meaning:o.area}</small></p></div>)}</div><button className="mg-text-button" onClick={reset}>Ulangi peta</button>
   </aside></div>
 </div>
}

function WordMatchPairsGame({level,onWin}:GameProps){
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
  if(matched.includes(idx)||complete)return
  setMoves(v=>v+1)
  if(leftIndex===idx){const next=[...matched,idx],gained=10+Math.min(20,matched.length*2),nextScore=score+gained;setMatched(next);setScore(nextScore);setLeft(null);setToast(`Benar! ${pairs[idx].ar} = ${pairs[idx].id}. +${gained} poin.`);playFx('good');speakArabic(pairs[idx].ar);if(next.length===pairCount){setComplete(true);window.setTimeout(()=>onWin(nextScore+level*5),550)}}
  else{setWrongLeft(leftIndex);setWrongRight(idx);setLeft(null);setToast('Pasangan belum tepat. Kartu merah berarti salah. Coba pasangan lainnya!');playFx('bad');window.setTimeout(()=>{setWrongLeft(null);setWrongRight(null)},520)}
 }
 const matchRight=(idx:number)=>{if(left!==null)resolvePair(left,idx)}
 const reset=()=>{setPairs(fixedPairs);setRightOrder(fixedRightOrder);setLeft(null);setMatched([]);setScore(0);setMoves(0);setWrongLeft(null);setWrongRight(null);setComplete(false);setToast('Papan baru siap. Cocokkan seluruh kata dan artinya!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan mufradat • dua kolom kartu • salah hanya merah sebentar • tanpa game over`}/>
  <div className="mg-match-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🧩"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PILIHAN" value={String(moves)} icon="👆"/><StatChip label="SISA" value={String(pairCount-matched.length)} icon="📚"/></div>
  <div className="mg-match-progress"><i style={{width:`${matched.length/pairCount*100}%`}}/></div>
  <div className="mg-match-arena mg-match-no-timer"><div className="mg-match-side"><h4>مُفْرَدَاتٌ — KATA ARAB</h4>{pairs.map((p,i)=><button key={i} draggable={!matched.includes(i)} className={`mg-pair-card arabic ${left===i?'selected':''} ${matched.includes(i)?'matched':''} ${wrongLeft===i?'wrong':''}`} disabled={matched.includes(i)||complete} onClick={()=>setLeft(i)} onDragStart={e=>{setLeft(i);e.dataTransfer.setData('text/plain',String(i))}}>{p.ar}</button>)}</div><div className="mg-match-connector">{pairs.map((p,i)=><span key={i} className={matched.includes(i)?'connected':''}>{matched.includes(i)?'✓':'↔'}</span>)}</div><div className="mg-match-side"><h4>ARTI BAHASA INDONESIA</h4>{rightOrder.map(i=><button key={i} className={`mg-pair-card ${matched.includes(i)?'matched':''} ${wrongRight===i?'wrong':''}`} disabled={matched.includes(i)||complete} onClick={()=>matchRight(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));if(Number.isFinite(id))resolvePair(id,i)}}>{pairs[i].id}</button>)}</div></div>
  <p className="mg-game-instruction">{toast}</p>{complete&&<div className="mg-match-complete"><b>Semua pasangan ditemukan!</b><span>Skor akhir: {score}</span><button className="mg-primary" onClick={()=>onWin(score+level*5)}>Selesaikan level <ArrowRight size={14}/></button></div>}<button className="mg-text-button" onClick={reset}>Ulangi papan tetap</button>
 </div>
}

function StickmanJumpRunnerGame({level,onWin}:GameProps){
 const totalRounds=Math.min(8,3+Math.floor((level-1)/3))
 const makeQuestion=(round:number)=>limitQuestion(questionFor(level,round+2),4,`stickman-touch-${level}-${round}`)
 const spots=[{x:18,y:23},{x:78,y:23},{x:18,y:57},{x:78,y:57}]
 const [round,setRound]=useState(0)
 const [question,setQuestion]=useState<Question>(()=>makeQuestion(0))
 const [position,setPosition]=useState({x:50,y:88})
 const [lives,setLives]=useState(3)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [flash,setFlash]=useState<{index:number;kind:'correct'|'wrong'}|null>(null)
 const [locked,setLocked]=useState(false)
 const [failed,setFailed]=useState(false)
 const [finished,setFinished]=useState(false)
 const [toast,setToast]=useState('Arahkan stickman yang melayang ke salah satu tombol jawaban. Sentuh tombol yang benar untuk lanjut.')
 const positionRef=useRef(position)
 const lockRef=useRef(false)
 const resolveHit=(index:number)=>{
  if(lockRef.current||failed||finished)return
  lockRef.current=true;setLocked(true)
  if(index===question.answer){const gained=100+combo*20;setScore(v=>v+gained);setCombo(v=>v+1);setFlash({index,kind:'correct'});setToast(`Jawaban benar! Tombol berhasil ditekan. +${gained} poin.`);playFx('good')
   window.setTimeout(()=>{setFlash(null);lockRef.current=false;setLocked(false);if(round+1>=totalRounds){setFinished(true);window.setTimeout(()=>onWin(score+gained),650)}else{const next=round+1;setRound(next);setQuestion(makeQuestion(next));positionRef.current={x:50,y:88};setPosition({x:50,y:88});setToast('Soal baru muncul. Terbang dan sentuh tombol jawaban yang benar!')}},650)
  }else{const remaining=lives-1;setLives(remaining);setCombo(0);setFlash({index,kind:'wrong'});setToast(`Jawaban salah. Nyawa tersisa: ${remaining}. Sentuh tombol yang tepat untuk melanjutkan.`);playFx('bad')
   window.setTimeout(()=>{setFlash(null);lockRef.current=false;setLocked(false);positionRef.current={x:50,y:88};setPosition({x:50,y:88});if(remaining<=0)setFailed(true)},850)
  }
 }
 const move=(dx:number,dy:number)=>{
  if(lockRef.current||failed||finished)return
  const next={x:Math.max(5,Math.min(95,positionRef.current.x+dx)),y:Math.max(8,Math.min(91,positionRef.current.y+dy))};positionRef.current=next;setPosition(next)
  const hit=spots.findIndex(s=>Math.hypot(s.x-next.x,(s.y-next.y)*.82)<13)
  if(hit>=0)resolveHit(hit)
 }
 const moveRef=useRef<(dx:number,dy:number)=>void>(()=>{})
 moveRef.current=move
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const d:Record<string,[number,number]>={ArrowUp:[0,-9],KeyW:[0,-9],Space:[0,-13],ArrowDown:[0,9],KeyS:[0,9],ArrowLeft:[-9,0],KeyA:[-9,0],ArrowRight:[9,0],KeyD:[9,0]};const v=d[e.code];if(v){e.preventDefault();moveRef.current(v[0],v[1])}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 const retry=()=>{lockRef.current=false;positionRef.current={x:50,y:88};setPosition({x:50,y:88});setRound(0);setQuestion(makeQuestion(0));setLives(3);setScore(0);setCombo(0);setFlash(null);setLocked(false);setFailed(false);setFinished(false);setToast('Mulai lagi. Terbang dan sentuh tombol jawaban yang benar.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`PARTY CHALLENGE • terbang bebas • gerakkan stickman untuk menyentuh tombol A, B, C, atau D`}/>
  {failed?<FailurePanel title="STICKMAN KEHABISAN NYAWA" detail={`Skor ${score}. Kamu belum menyelesaikan ${totalRounds} ronde. Coba lagi dan arahkan karakter ke tombol jawaban dengan tepat.`} onRetry={retry}/>:finished?<div className="mg-runner-finish"><div>🏆</div><h3>Semua tombol berhasil ditekan!</h3><p>{totalRounds} ronde selesai. Skor akhir {score}.</p><button className="mg-primary" onClick={()=>onWin(score)}>Selesaikan level <ArrowRight size={15}/></button></div>:<>
   <div className="mg-runner-stats"><StatChip label="RONDE" value={`${round+1}/${totalRounds}`} icon="☁️"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="COMBO" value={`×${combo}`} icon="🔥"/></div>
   <div className="mg-jump-question"><span>SOAL BAHASA ARAB • SENTUH TOMBOL JAWABAN</span><p>{question.prompt}</p><b dir="rtl" className="arabic">{question.arabic}</b></div>
   <div className="mg-stickman-flight-arena"><div className="mg-flight-arena-sky">☁️ <b>FLY & TOUCH THE ANSWER</b> ☁️</div>{question.options.map((option,i)=><div key={`${round}-${i}`} className={`mg-stick-answer answer-${i} ${flash?.index===i?flash.kind:''} ${flash?.kind==='wrong'&&i===question.answer?'reveal':''}`} style={{left:`${spots[i].x}%`,top:`${spots[i].y}%`}}><small>{String.fromCharCode(65+i)}</small><b>{option}</b><span>{flash?.index===i?(flash.kind==='correct'?'✓':'✕'):'✦'}</span></div>)}<div className="mg-stickman-fly-player" style={{left:`${position.x}%`,top:`${position.y}%`}}><span className="mg-stickman-figure"><i className="head"/><i className="body"/><i className="arm arm-left"/><i className="arm arm-right"/><i className="leg leg-left"/><i className="leg leg-right"/></span><small>YOU</small></div><div className="mg-stick-arena-cloud cloud-left">☁️</div><div className="mg-stick-arena-cloud cloud-right">☁️</div></div>
   <p className="mg-runner-feedback">{toast}</p><div className="mg-stickman-touch-controls"><button onClick={()=>move(0,-10)}>⬆</button><div><button onClick={()=>move(-10,0)}>⬅</button><button className="jump" onClick={()=>move(0,-14)}>⬆ LONCAT</button><button onClick={()=>move(10,0)}>➡</button></div><button onClick={()=>move(0,10)}>⬇</button></div>
   <div className="mg-hint-box">PC/laptop: tombol panah atau W A S D untuk bergerak; SPACE untuk dorongan terbang ke atas. HP: gunakan tombol arah dan LONCAT.</div>
  </>}
 </div>
}

type BlastBlock={id:string;word:string;target:boolean}
function buildBlastBlocks(spec:SentenceSpec,round:number,level=1):BlastBlock[]{
 const pool=[...vocabPairs.map(p=>p.ar),...sentenceBank.flatMap(s=>s.tokens)].filter(w=>!spec.tokens.includes(w)).filter((w,i,a)=>a.indexOf(w)===i)
 const decoys=seededShuffle(pool,`block-blast-decoys-${level}-${round}`).slice(0,4)
 return seededShuffle([...spec.tokens.map((word,i)=>({id:`r${round}-t${i}-${word}`,word,target:true})),...decoys.map((word,i)=>({id:`r${round}-d${i}-${word}`,word,target:false}))],`block-blast-tray-${level}-${round}`)
}
function emptyBlastBoard(): (BlastBlock|null)[][] {return Array.from({length:8},()=>Array.from({length:8},()=>null))}
function BlockBlastArabicGame({level,onWin}:GameProps){
 const group=Math.floor((level-1)/5),roundCount=group===0?2:group===1?3:group===2?4:5
 const specs=useMemo(()=>Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+(((level-1)%5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [board,setBoard]=useState<(BlastBlock|null)[][]>(()=>emptyBlastBoard())
 const [tray,setTray]=useState<BlastBlock[]>(()=>buildBlastBlocks(specs[0],0,level))
 const [selected,setSelected]=useState<string|null>(null)
 const [dragged,setDragged]=useState<string|null>(null)
 const [score,setScore]=useState(0)
 const [clearingRow,setClearingRow]=useState<number|null>(null)
 const [failed,setFailed]=useState(false)
 const [feedback,setFeedback]=useState('Tarik balok kata ke papan 8×8. Susun kalimat dari kanan ke kiri dalam satu baris.')
 const lock=useRef(false)
 const spec=specs[round]
 const place=(id:string,row:number,col:number)=>{
  if(lock.current||failed)return
  const block=tray.find(b=>b.id===id);if(!block||board[row][col])return
  const next=board.map(r=>[...r]);next[row][col]=block
  const nextTray=tray.filter(b=>b.id!==id);setBoard(next);setTray(nextTray);setSelected(null);setDragged(null)
  let phraseRow=-1
  for(let r=0;r<8&&phraseRow<0;r++)for(let start=7;start>=spec.tokens.length-1;start--){const words=spec.tokens.map((_,i)=>next[r][start-i]?.word);if(words.every((word,i)=>word===spec.tokens[i])){phraseRow=r;break}}
  if(phraseRow>=0){lock.current=true;setClearingRow(phraseRow);const gained=120+level*8,nextScore=score+gained;setScore(nextScore);setFeedback(`KALIMAT TERBENTUK! ${spec.meaning} · +${gained} poin`);playFx('good');window.setTimeout(()=>{
    const cleared=next.map((r,i)=>i===phraseRow?Array.from({length:8},()=>null):r);setBoard(cleared);setClearingRow(null);lock.current=false
    if(round+1>=roundCount){onWin(nextScore);return}
    const nextRound=round+1;setRound(nextRound);setTray(buildBlastBlocks(specs[nextRound],nextRound,level));setFeedback('Ronde berikutnya! Susun balok kata menjadi kalimat baru.')
   },850);return}
  const fullRow=next.findIndex(r=>r.every(Boolean))
  if(fullRow>=0){lock.current=true;setClearingRow(fullRow);const bonus=35;setScore(v=>v+bonus);setFeedback(`BARIS PENUH MELEDAK! +${bonus} poin. Lanjutkan merangkai kalimat.`);playFx('good');window.setTimeout(()=>{setBoard(prev=>prev.map((r,i)=>i===fullRow?Array.from({length:8},()=>null):r));setClearingRow(null);lock.current=false},480);return}
  if(next.every(r=>r.every(Boolean))){setFailed(true);setFeedback('Papan penuh. Atur ulang dan coba susun kalimat dengan lebih rapi.');playFx('bad')}
 }
 const remove=(row:number,col:number)=>{if(lock.current||failed)return;const block=board[row][col];if(!block)return;const next=board.map(r=>[...r]);next[row][col]=null;setBoard(next);setTray(v=>[...v,block]);setFeedback('Balok dikembalikan ke tempat persediaan.')}
 const retry=()=>{lock.current=false;setRound(0);setBoard(emptyBlastBoard());setTray(buildBlastBlocks(specs[0],0,level));setSelected(null);setDragged(null);setScore(0);setClearingRow(null);setFailed(false);setFeedback('Mulai lagi. Susun kata Arab dari kanan ke kiri pada papan 8×8.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`BLOCK PUZZLE • papan 8×8 • balok kata Arab • susun kalimat RTL dan ledakkan baris`}/>
  {failed?<FailurePanel title="PAPAN PENUH!" detail={`Skor ${score}. Beberapa balok memenuhi papan sebelum kalimat selesai. Coba susun pada satu baris.`} onRetry={retry}/>:<>
   <div className="mg-block-grid-stats"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="🧱"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="BALOK TRAY" value={String(tray.length)} icon="🔤"/></div>
   <div className="mg-block-grid-prompt"><span>TERJEMAHAN TARGET</span><b>{spec.meaning}</b><small>Letakkan kata pertama di sisi kanan, lalu lanjutkan ke kiri pada satu baris yang sama.</small><div className="mg-block-target" aria-label={`${spec.tokens.length} slot kata`}>{spec.tokens.map((_,i)=><span key={i}>?</span>)}</div></div>
   <div className="mg-blockblast-layout"><div className="mg-blockblast-board" dir="rtl">{board.map((row,r)=><div key={r} className={`mg-blockblast-row ${clearingRow===r?'clearing':''}`}>{row.map((block,c)=><button key={`${r}-${c}`} className={`mg-blockblast-cell ${block?'filled':''} ${block?(block.target?'target-block':'decoy-block'):''}`} onClick={()=>block?remove(r,c):selected?place(selected,r,c):setFeedback('Pilih balok dari tray, lalu ketuk sel kosong.') } onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain')||dragged;if(id)place(id,r,c)}}>{block?.word||''}</button>)}</div>)}</div>
    <aside className="mg-blockblast-side"><b>PERSEDIAAN BALOK</b><p>{feedback}</p><div className="mg-blockblast-tray" dir="rtl">{tray.map(block=><button key={block.id} draggable onDragStart={e=>{setDragged(block.id);e.dataTransfer.setData('text/plain',block.id)}} className={selected===block.id?'selected':''} onClick={()=>setSelected(v=>v===block.id?null:block.id)}>{block.word}</button>)}</div><div className="mg-blockblast-help">Klik balok lalu klik kotak kosong, atau drag balok ke papan. Jika salah tempat, klik balok di papan untuk mengembalikannya.</div><button className="mg-secondary" onClick={()=>{setBoard(emptyBlastBoard());setTray(buildBlastBlocks(spec,round,level));setSelected(null);setFeedback('Papan dibersihkan. Coba susun lagi dari sisi kanan.')}}>↶ Reset papan</button></aside></div>
  </>}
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
 const group=Math.floor((level-1)/5),roundCount=group===0?3:group===1?4:group===2?5:6
 const questions=useMemo(()=>seededShuffle(pictureSentenceBank,`picture-guess-${level}`).slice(0,roundCount),[level])
 const [round,setRound]=useState(0)
 const [score,setScore]=useState(0)
 const [selected,setSelected]=useState<string|null>(null)
 const [wrong,setWrong]=useState<string|null>(null)
 const [locked,setLocked]=useState(false)
 const [feedback,setFeedback]=useState('Gabungkan petunjuk gambar untuk menebak satu kalimat Arab yang tepat.')
 const q=questions[round]
 const choose=(choice:string)=>{
  if(locked)return
  if(choice===q.sentence){const nextScore=score+120+level*6;setScore(nextScore);setSelected(choice);setLocked(true);setFeedback(`${q.meaning} ${q.note}`);playFx('good');window.setTimeout(()=>{if(round+1>=roundCount)onWin(nextScore);else{setRound(v=>v+1);setSelected(null);setWrong(null);setLocked(false);setFeedback('Petunjuk gambar berikutnya. Tebak kalimat Arabnya!')}},1250)}
  else{setWrong(choice);setFeedback('Belum tepat. Perhatikan urutan pelaku, aktivitas, dan benda/tempat pada gambar.');playFx('bad');window.setTimeout(()=>setWrong(null),550)}
 }
 const retry=()=>{setRound(0);setScore(0);setSelected(null);setWrong(null);setLocked(false);setFeedback('Mulai lagi. Perhatikan gabungan gambar dan pilih kalimat yang sesuai.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`PICTURE GUESS • teka-teki gabungan gambar • tebak kalimat Arab berharakat`}/>
  <div className="mg-picture-stats"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="🖼️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PROGRES" value={`${Math.round(round/roundCount*100)}%`} icon="🎯"/></div>
  <div className="mg-rebus-card"><span className="mg-kicker">TEBAK KALIMAT DARI GAMBAR</span><p>Susun makna dari gabungan petunjuk berikut:</p><div className="mg-rebus-clues">{q.clues.map((clue,i)=><span key={`${round}-${i}`}><b>{clue}</b>{i<q.clues.length-1&&<small>+</small>}</span>)}</div><div className="mg-rebus-arrow">↓</div><div className="mg-rebus-options">{q.choices.map((choice,i)=><button key={choice} dir="rtl" className={`${selected===choice?'correct':''} ${wrong===choice?'wrong':''}`} disabled={locked} onClick={()=>choose(choice)}><small>{String.fromCharCode(65+i)}</small><b>{choice}</b></button>)}</div><p className={`mg-rebus-feedback ${locked?'correct':''}`}>{feedback}</p></div>
 </div>
}

function MemoryPairsGame({level,onWin}:GameProps){
 const pairCount=Math.min(10,4+Math.floor((level-1)/2))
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
 useEffect(()=>{if(time<=0||matched.length===pairCount||failed)return;const t=window.setTimeout(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,matched.length,pairCount,failed])
 useEffect(()=>()=>{if(mismatchTimer.current)clearTimeout(mismatchTimer.current);if(hintTimer.current)clearTimeout(hintTimer.current)},[])
 const flip=(id:number)=>{
  if(locked||failed||time<=0||flipped.includes(id))return
  const card=cards.find(c=>c.id===id);if(!card||matched.includes(card.pair))return
  const next=[...flipped,id];setFlipped(next)
  if(next.length===2){setLocked(true);const nextMoves=moves+1;setMoves(nextMoves);const a=cards.find(c=>c.id===next[0])!,b=cards.find(c=>c.id===next[1])!
   if(a.pair===b.pair){const done=[...matched,a.pair],streak=combo+1,gained=10*Math.min(6,streak),nextScore=score+gained;setMatched(done);setFlipped([]);setLocked(false);setCombo(streak);setScore(nextScore);setFeedback(`Pasangan cocok! +${gained} poin · streak ×${streak}`);playFx('good');speakArabic(a.kind==='arabic'?a.label:b.label);if(done.length===pairCount)window.setTimeout(()=>onWin(nextScore+time*2),450);else if(nextMoves>=maxMoves)setFailed(true)}
   else{setCombo(0);setFeedback('Belum cocok. Kartu akan menutup kembali. Perhatikan posisi pasangan!');playFx('bad');mismatchTimer.current=window.setTimeout(()=>{setFlipped([]);setLocked(false);if(nextMoves>=maxMoves)setFailed(true)},650)}
  }
 }
 const hint=()=>{if(hintUsed||failed||matched.length===pairCount)return;const pair=fixedPairs.findIndex((_,i)=>!matched.includes(i));if(pair<0)return;setHintUsed(true);setHintPair(pair);setFeedback('Petunjuk: satu pasangan yang belum ditemukan dibuka sebentar.');playFx('click');hintTimer.current=window.setTimeout(()=>setHintPair(null),1400)}
 const retry=()=>{if(mismatchTimer.current)clearTimeout(mismatchTimer.current);if(hintTimer.current)clearTimeout(hintTimer.current);setCards(fixedCards);setFlipped([]);setMatched([]);setMoves(0);setScore(0);setCombo(0);setTime(Math.max(55,115-level*2));setLocked(false);setFailed(false);setHintUsed(false);setHintPair(null);setFeedback('Papan level ini sama seperti sebelumnya. Temukan semua pasangan!')}
 const expired=time<=0||failed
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
 const puzzle=useMemo(()=>makeWordSearch(level),[level])
 const [start,setStart]=useState<[number,number]|null>(null)
 const [found,setFound]=useState<string[]>([])
 const [highlighted,setHighlighted]=useState<string[]>([])
 const [hinted,setHinted]=useState<string[]>([])
 const [score,setScore]=useState(0)
 const [toast,setToast]=useState('Baca lima petunjuk dan kalimat rumpang, lalu tarik garis melewati huruf Arab yang membentuk mufradat.')
 const [floating,setFloating]=useState('')
 const pointerStart=useRef<[number,number]|null>(null)
 const skipClick=useRef(false)
 const useHint=()=>{const target=puzzle.targets.find(t=>!found.includes(t.word));if(!target?.path)return;setHinted([target.path[0]]);setToast(`Petunjuk: huruf awal kata “${target.meaning}” disorot pada papan.`);playFx('click');window.setTimeout(()=>setHinted([]),1800)}
 const completeSelection=(from:[number,number],to:[number,number])=>{
  if(found.length===puzzle.targets.length)return
  const [sr,sc]=from,[r,c]=to,dr=r-sr,dc=c-sc,steps=Math.max(Math.abs(dr),Math.abs(dc))
  if(steps===0){setStart(null);return}
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){setToast('Tarikan harus lurus: mendatar, menurun, atau diagonal.');setStart(null);return}
  const rr=dr/steps,cc=dc/steps,word=Array.from({length:steps+1},(_,i)=>puzzle.grid[sr+rr*i][sc+cc*i]).join(''),normalized=stripHarakat(word)
  const selectedPath=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`);const match=puzzle.targets.find(t=>!found.includes(t.word)&&(stripHarakat(t.word)===normalized||Array.from(stripHarakat(t.word)).reverse().join('')===normalized)&&t.path&&(t.path.join('|')===selectedPath.join('|')||[...t.path].reverse().join('|')===selectedPath.join('|')))
  if(match){const next=[...found,match.word],path=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`),gained=100+comboBonus(level),nextScore=score+gained;setHighlighted(v=>Array.from(new Set([...v,...path])));setFound(next);setScore(nextScore);setFloating(`+${gained} · ${match.meaning}`);setToast(`Kata ditemukan: ${match.word} = ${match.meaning}. +${gained} poin.`);playFx('good');speakArabic(match.word);if(next.length===puzzle.targets.length)window.setTimeout(()=>onWin(nextScore),450);window.setTimeout(()=>setFloating(''),900)}else{setToast('Belum cocok. Periksa kembali petunjuk dan tarik huruf lainnya.');playFx('bad')}
  setStart(null)
 }
 const choose=(r:number,c:number)=>{if(!start){setStart([r,c]);setToast('Huruf awal dipilih. Sekarang pilih huruf akhir pada satu garis lurus.');return}completeSelection(start,[r,c])}
 const onPointerDown=(e:ReactPointerEvent<HTMLDivElement>)=>{const target=(e.target as HTMLElement).closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;e.currentTarget.setPointerCapture(e.pointerId);pointerStart.current=[Number(target.dataset.row),Number(target.dataset.col)]}
 const onPointerUp=(e:ReactPointerEvent<HTMLDivElement>)=>{const from=pointerStart.current;pointerStart.current=null;if(!from)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;const to:[number,number]=[Number(target.dataset.row),Number(target.dataset.col)];if(from[0]!==to[0]||from[1]!==to[1]){skipClick.current=true;completeSelection(from,to);window.setTimeout(()=>{skipClick.current=false},0)}}
 const retry=()=>{setFound([]);setHighlighted([]);setHinted([]);setStart(null);setScore(0);setFloating('');setToast('Mulai lagi. Temukan lima mufradat tersembunyi!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`WORD SEARCH • 5 petunjuk tetap • kotak huruf Arab ${puzzle.grid.length}×${puzzle.grid.length} • drag mendatar, menurun, atau diagonal`}/>
  <div className="mg-hunt-stats"><StatChip label="KATA DITEMUKAN" value={`${found.length}/${puzzle.targets.length}`} icon="🔎"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PETUNJUK TERSISA" value={String(puzzle.targets.length-found.length)} icon="📚"/></div>
  <div className="mg-hunt-powerups"><button onClick={useHint} disabled={found.length===puzzle.targets.length}>💡 Hint huruf awal</button><span className="mg-hunt-clue-count">5 PETUNJUK • SEMUA JAWABAN ADA DI PAPAN</span></div><div className="mg-hunt-layout"><div className="mg-word-grid" style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={()=>{pointerStart.current=null}}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} data-hunt-cell="true" data-row={r} data-col={c} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${hinted.includes(`${r}-${c}`)?'hint-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={()=>{if(skipClick.current){skipClick.current=false;return}choose(r,c)}}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">PETUNJUK KALIMAT</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p><b>{t.clue}</b><small className="mg-hunt-sentence" dir="rtl">{t.sentence}</small><small>{found.includes(t.word)?t.word:'Temukan kata yang melengkapi kalimat'}</small></p></div>)}</div><div className="mg-hint-box">Tarik huruf dari awal ke akhir kata. Kata dapat tersusun mendatar, menurun, atau diagonal. Setelah ditemukan, petunjuk akan dicoret.</div></aside></div>
  {floating&&<div className="mg-floating-reward">{floating}</div>}<button className="mg-text-button" onClick={retry}>Ulangi pencarian</button>
 </div>
}

function GameStageHeading({level,subtitle}:{level:number;subtitle:string}){return <div className="mg-stage-heading"><div><span className="mg-kicker">LEVEL {level} / 20</span><h3>{['Easy','Normal','Hard','Expert'][Math.floor((level-1)/5)]} challenge</h3><p>{subtitle}</p></div><span className={`mg-difficulty-pill d${Math.floor((level-1)/5)}`}>{['EASY','NORMAL','HARD','EXPERT'][Math.floor((level-1)/5)]}</span></div>}
function StatChip({label,value,icon}:{label:string;value:string;icon:string}){return <div className="mg-stat-chip">{icon&&<span>{icon}</span>}<div><small>{label}</small><b>{value}</b></div></div>}
function FailurePanel({title,detail,onRetry}:{title:string;detail:string;onRetry:()=>void}){return <div className="mg-failure-panel"><div>💫</div><h3>{title}</h3><p>{detail}</p><button className="mg-primary" onClick={onRetry}><RotateCcw size={14}/> Coba lagi</button></div>}
