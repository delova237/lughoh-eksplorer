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
type GameProps = { level:number; onWin:(score:number)=>void; onExit:()=>void }
type Pair = {ar:string;id:string;kind?:string}
type GameMeta = {id:string;name:string;tag:string;emoji:string;desc:string;color:string;genre:string}

const games:GameMeta[] = [
 {id:'snakes',name:'Ular Tangga Arab',tag:'BOARD ADVENTURE',emoji:'🐍',desc:'Lempar dadu, jawab kuis di petak ular dan tangga, lalu capai garis akhir melawan bot.',color:'mint',genre:'Board game'},
 {id:'map',name:'Explorer Map',tag:'TREASURE MAP',emoji:'🗺️',desc:'Jelajahi rumah, sekolah, masjid, dan pasar. Dekati objek untuk menemukan mufradat Arab.',color:'blue',genre:'Exploration'},
 {id:'match',name:'Word Match',tag:'PAIR THE WORDS',emoji:'🧩',desc:'Cocokkan mufradat dan arti. Salah merah sebentar, benar menambah poin tanpa game over.',color:'lavender',genre:'Puzzle'},
 {id:'stickman',name:'Stickman Dash',tag:'PARTY CHALLENGE',emoji:'🏃',desc:'Pilih jawaban dengan mengarahkan stickman dan melompat ke platform yang tepat.',color:'coral',genre:'Educational runner'},
 {id:'blast',name:'Block Blast',tag:'BLOCK PUZZLE',emoji:'🧱',desc:'Tarik balok kata Arab ke papan 8×8 untuk membentuk kalimat dari kanan ke kiri.',color:'yellow',genre:'Sentence puzzle'},
 {id:'world',name:'Tebak Gambar',tag:'PICTURE GUESS',emoji:'🖼️',desc:'Gabungkan petunjuk gambar dan tebak kalimat Arab berharakat yang tepat.',color:'green',genre:'Picture quiz'},
 {id:'obby',name:'Obby Quest',tag:'5 MAPS • 5 QUIZZES',emoji:'🌈',desc:'Selesaikan lima lintasan rintangan dan jawab kuis setelah setiap map.',color:'pink',genre:'Parkour + quiz'},
 {id:'memory',name:'Memory Cards',tag:'MEMORY MATCH',emoji:'🃏',desc:'Buka dua kartu, cocokkan mufradat dengan arti, dan ingat posisi kartu yang belum cocok.',color:'lavender',genre:'Memory puzzle'},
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
const levelGroup = (level:number) => Math.min(8,Math.ceil(level*8/20))
const questionFor = (level:number,salt:number):Question => {const chapter=levelGroup(level);const qs=getQuestions(chapter);return qs[(level*5+salt*7+chapter)%qs.length]}
const speakArabic=(text:string)=>{try{if(!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='ar-SA';utter.rate=.82;window.speechSynthesis.speak(utter)}catch{}}
const limitQuestion=(question:Question,count:number):Question=>{const distractors=shuffle(question.options.map((_,i)=>i).filter(i=>i!==question.answer)).slice(0,count-1);const ids=shuffle([question.answer,...distractors]);return {...question,options:ids.map(i=>question.options[i]),answer:ids.indexOf(question.answer),optionAnalysis:ids.map(i=>question.optionAnalysis[i])}}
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

function LevelResult({level,score,reward,onNext,onRetry,onLevels}:{level:number;score:number;reward:number;onNext:()=>void;onRetry:()=>void;onLevels:()=>void}){
 return <div className="mg-result-screen"><div className="mg-result-medal">🏆</div><span className="mg-kicker">LEVEL {level} SELESAI</span><h3>Checkpoint berhasil dilewati!</h3><p>Hebat! Kamu menyelesaikan tantangan level ini. {reward>0?'+20 XP berhasil ditambahkan.':'Level ini pernah diselesaikan; XP tidak ditambahkan ulang.'}</p><div className="mg-result-score"><span>SKOR</span><b>{score}</b></div><div className="mg-result-actions">{level<20?<button className="mg-primary" onClick={onNext}>Level berikutnya <ArrowRight size={15}/></button>:<div className="mg-all-done">🌟 Semua 20 level selesai!</div>}<button className="mg-secondary" onClick={onRetry}><RotateCcw size={14}/> Ulangi level</button><button className="mg-secondary" onClick={onLevels}>Pilih level</button></div></div>
}

export default function MiniGames({mascot,gameProgress,onProgressChange}:Props){
 const [selectedGame,setSelectedGame]=useState<string|null>(null)
 const [playingLevel,setPlayingLevel]=useState<number|null>(null)
 const [result,setResult]=useState<{level:number;score:number;reward:number}|null>(null)
 const winGuard=useRef(false)
 const selected=games.find(g=>g.id===selectedGame)
 const saved=selectedGame?(gameProgress[selectedGame]||createGameProgress()):createGameProgress()
 const openGame=(id:string)=>{setSelectedGame(id);setPlayingLevel(null);setResult(null);winGuard.current=false}
 const startLevel=(level:number)=>{setPlayingLevel(level);setResult(null);winGuard.current=false}
 const finishLevel=(score:number)=>{
  if(!selectedGame||playingLevel===null||winGuard.current)return
  winGuard.current=true
  const current=gameProgress[selectedGame]||createGameProgress()
  const completedLevels=Array.from(new Set([...current.completedLevels,playingLevel])).sort((a,b)=>a-b)
  const next:GameProgress={unlockedLevel:Math.max(current.unlockedLevel,Math.min(20,playingLevel+1)),completedLevels,bestScore:Math.max(current.bestScore,score),}
  const reward=current.completedLevels.includes(playingLevel)?0:20
  onProgressChange(selectedGame,next,reward)
  setResult({level:playingLevel,score,reward})
 }
 const retry=()=>{if(playingLevel!==null)startLevel(playingLevel)}
 const nextLevel=()=>{if(playingLevel!==null&&playingLevel<20)startLevel(playingLevel+1)}
 const close=()=>{setSelectedGame(null);setPlayingLevel(null);setResult(null);winGuard.current=false}
 const renderGame=(id:string,level:number)=>{
  const props:GameProps={level,onWin:finishLevel,onExit:close}
  switch(id){
   case 'snakes':return <SnakesAdventureGame {...props}/>
   case 'map':return <ExplorerWorldGame {...props}/>
   case 'match':return <WordMatchPairsGame {...props}/>
   case 'stickman':return <StickmanJumpRunnerGame {...props}/>
   case 'blast':return <BlockBlastArabicGame {...props}/>
   case 'world':return <PictureSentenceGame {...props}/>
   case 'obby':return <ObbyGame {...props}/>
   case 'memory':return <MemoryPairsGame {...props}/>
   case 'hunt':return <WordHuntGridGame {...props}/>
   case 'builder':return <SentenceBuilderGame {...props}/>
   default:return null
  }
 }
 return <div className="minigames-page">
  <div className="mg-hub-hero"><div><span className="mg-hub-kicker">🎮 PLAY • LEARN • LEVEL UP</span><h1>Mini Games <span>Adventure!</span></h1><p>Sepuluh permainan, masing-masing dengan 20 level yang terbuka bertahap. Mainkan, kumpulkan pencapaian, dan kuasai Nahwu sambil berpetualang.</p><div className="mg-hub-count"><b>10</b> permainan <span>•</span> <b>200</b> level petualangan <span>•</span> <b>+20 XP</b> setiap level selesai</div></div><div className="mg-hub-mascot">{mascot}<span>Nouri siap bermain!</span></div></div>
  <div className="mg-hub-section"><div><span className="mg-kicker">PILIH PETUALANGAN</span><h2>Game zone</h2><p>Progres setiap permainan tersimpan secara terpisah.</p></div><div className="mg-level-legend"><span className="legend-dot easy"/> Easy 1–5 <span className="legend-dot normal"/> Normal 6–10 <span className="legend-dot hard"/> Hard 11–15 <span className="legend-dot expert"/> Expert 16–20</div></div>
  <div className="mg-games-grid">{games.map((g,i)=>{const p=gameProgress[g.id]||createGameProgress();const percent=Math.round(p.completedLevels.length/20*100);return <button key={g.id} className={`mg-game-card ${g.color}`} onClick={()=>openGame(g.id)}><div className="mg-card-top"><span className="mg-game-emoji">{g.emoji}</span><span className="mg-game-index">{String(i+1).padStart(2,'0')}</span></div><small>{g.tag}</small><h3>{g.name}</h3><p>{g.desc}</p><div className="mg-card-progress"><div><b>Level {p.unlockedLevel}/20</b><span>{p.completedLevels.length}/20 selesai · Rekor {p.bestScore}</span></div><div className="mg-card-track"><i style={{width:`${percent}%`}}/></div></div><span className="mg-play-link">Pilih level <ArrowRight size={14}/></span></button>})}</div>
  {selected&&<div className="mg-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section className="mg-modal" role="dialog" aria-modal="true" aria-label={selected.name}>
   <header className="mg-modal-head"><div><span className="mg-kicker">{selected.tag} • {selected.genre.toUpperCase()}</span><h2>{selected.emoji} {selected.name}</h2></div><button onClick={close} aria-label="Tutup permainan"><X size={18}/></button></header>
   <div className="mg-modal-content">
    {playingLevel===null?<LevelPicker game={selected} progress={saved} onSelect={startLevel}/>:result?<LevelResult level={result.level} score={result.score} reward={result.reward} onNext={nextLevel} onRetry={retry} onLevels={()=>{setPlayingLevel(null);setResult(null)}}/>:renderGame(selected.id,playingLevel)}
   </div>
   <footer className="mg-modal-foot"><button className="mg-secondary" onClick={()=>{if(playingLevel!==null||result){setPlayingLevel(null);setResult(null);winGuard.current=false}else close()}}><ArrowLeft size={15}/>{playingLevel!==null||result?'Daftar level':'Semua permainan'}</button>{playingLevel!==null&&!result&&<span className="mg-footer-level">LEVEL {playingLevel} / 20</span>}<button className="mg-secondary" onClick={close}>Tutup <X size={14}/></button></footer>
  </section></div>}
 </div>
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
 const [pairs,setPairs]=useState<Pair[]>(()=>shuffle(source).slice(0,pairCount))
 const [rightOrder,setRightOrder]=useState<number[]>(()=>shuffle(Array.from({length:pairCount},(_,i)=>i)))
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

type ObbyChallenge={word:string;prompt:string;correct:string;wrong:string}
const obbyBank:ObbyChallenge[]=[
 {word:'كِتَابٌ',prompt:'Pilih arti kata ini',correct:'Buku',wrong:'Pintu'},
 {word:'مَدْرَسَةٌ',prompt:'Pilih arti kata ini',correct:'Sekolah',wrong:'Masjid'},
 {word:'قَلَمٌ',prompt:'Pilih arti kata ini',correct:'Pulpen',wrong:'Jendela'},
 {word:'طَالِبٌ',prompt:'Pilih arti kata ini',correct:'Murid',wrong:'Guru'},
 {word:'مَسْجِدٌ',prompt:'Pilih arti kata ini',correct:'Masjid',wrong:'Taman'},
 {word:'بَيْتٌ',prompt:'Pilih arti kata ini',correct:'Rumah',wrong:'Sekolah'},
 {word:'فِعْلٌ',prompt:'Kategori kata ini adalah',correct:'Kata kerja',wrong:'Kata benda'},
 {word:'اِسْمٌ',prompt:'Kategori kata ini adalah',correct:'Kata benda',wrong:'Kata kerja'},
]
type ObbyHazard='gap'|'moving'|'low'|'bounce'|'safe'
type ObbyMap={name:string;emoji:string;description:string;hazards:Record<number,ObbyHazard>}
const obbyMaps:ObbyMap[]=[
 {name:'Jalur Taman',emoji:'🌳',description:'Lompati celah dan hindari pagar taman.',hazards:{2:'gap',4:'moving',6:'low'}},
 {name:'Atap Sekolah',emoji:'🏫',description:'Lewati genteng bergerak dan platform rapuh.',hazards:{1:'low',3:'gap',5:'moving',6:'bounce'}},
 {name:'Jembatan Ilmu',emoji:'🌉',description:'Jaga ritme lompatan di atas jembatan.',hazards:{2:'moving',4:'gap',6:'low'}},
 {name:'Menara Buku',emoji:'📚',description:'Naiki platform tinggi dan gunakan bounce pad.',hazards:{1:'gap',3:'bounce',5:'moving',6:'gap'}},
 {name:'Gerbang Bahasa',emoji:'🏁',description:'Lintasan terakhir menuju gerbang kemenangan.',hazards:{2:'low',3:'gap',5:'moving',6:'bounce'}}
]
function ObbyGame({level,onWin}:GameProps){
 const mapLength=7
 const [mapIndex,setMapIndex]=useState(0)
 const [phase,setPhase]=useState<'parkour'|'quiz'>('parkour')
 const [position,setPosition]=useState(0)
 const [checkpoint,setCheckpoint]=useState(0)
 const [lives,setLives]=useState(3)
 const [jumpReady,setJumpReady]=useState(false)
 const [slideReady,setSlideReady]=useState(false)
 const [failed,setFailed]=useState(false)
 const [shake,setShake]=useState(false)
 const [score,setScore]=useState(0)
 const [toast,setToast]=useState('Selesaikan lintasan map pertama. Setelah mencapai finish, jawab kuis untuk membuka map berikutnya.')
 const map=obbyMaps[mapIndex]
 const quiz=useMemo(()=>limitQuestion(questionFor(level,mapIndex+3),3),[level,mapIndex])
 const fall=(reason:string)=>{const nextLives=lives-1;setLives(nextLives);setPosition(checkpoint);setJumpReady(false);setSlideReady(false);setShake(true);window.setTimeout(()=>setShake(false),360);setToast(`${reason} Kamu kembali ke checkpoint ${checkpoint}.`);playFx('bad');if(nextLives<=0)setFailed(true)}
 const advance=()=>{
  if(failed||phase!=='parkour'||position>=mapLength)return
  const next=position+1,hazard=map.hazards[next]||'safe'
  if((hazard==='gap'||hazard==='moving')&&!jumpReady){fall(hazard==='gap'?'Jurang! Kamu harus melompat.':'Platform bergerak menjauh! Lompat pada waktu yang tepat.');return}
  if(hazard==='low'&&!slideReady){fall('Rintangan rendah! Kamu harus slide.');return}
  let landed=next
  if(hazard==='bounce'){landed=Math.min(mapLength,next+1);setToast('BOUNCE PAD! Kamu melompat jauh ke platform berikutnya.');playFx('good')}
  else if(hazard==='moving'){setToast('Moving platform berhasil dilewati!');playFx('good')}
  else if(hazard==='gap'){setToast('Lompatan presisi! Jurang berhasil dilewati.');playFx('good')}
  else if(hazard==='low'){setToast('Slide berhasil! Lintasan rendah dilewati.');playFx('good')}
  else setToast(`Platform ${landed} aman. Teruskan parkour!`)
  setPosition(landed);setJumpReady(false);setSlideReady(false)
  if(landed===4)setCheckpoint(4)
  if(landed>=mapLength){setPhase('quiz');setToast(`MAP ${mapIndex+1} SELESAI! Jawab kuis untuk membuka map selanjutnya.`);playFx('good')}
 }
 const answerQuiz=(answer:number)=>{
  if(answer!==quiz.answer){setToast('Jawaban belum tepat. Coba lagi untuk membuka map berikutnya.');return}
  const nextScore=score+100+level*5;setScore(nextScore);playFx('good')
  if(mapIndex===4){onWin(nextScore+level*20);return}
  const nextMap=mapIndex+1;setMapIndex(nextMap);setPosition(0);setCheckpoint(0);setJumpReady(false);setSlideReady(false);setPhase('parkour');setToast(`Map ${nextMap+1} terbuka! Selesaikan rintangan berikutnya.`)
 }
 const jump=()=>{if(phase!=='parkour'||failed)return;setJumpReady(true);setSlideReady(false);setToast('Lompatan siap. Tekan MAJU untuk melewati jurang atau platform bergerak.');playFx('click')}
 const slide=()=>{if(phase!=='parkour'||failed)return;setSlideReady(true);setJumpReady(false);setToast('Mode slide siap. Tekan MAJU untuk melewati rintangan rendah.');playFx('click')}
 const retry=()=>{setMapIndex(0);setPhase('parkour');setPosition(0);setCheckpoint(0);setLives(3);setJumpReady(false);setSlideReady(false);setFailed(false);setShake(false);setScore(0);setToast('Mulai lagi dari map pertama. Ada lima map dan lima kuis!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="5 map dalam satu level • rintangan parkour • kuis singkat setelah setiap map"/>
  {failed?<FailurePanel title="NYAWA HABIS DI OBBY!" detail={`Kamu mencapai map ${mapIndex+1} dengan skor ${score}. Coba lagi dan gunakan jump atau slide sesuai rintangan.`} onRetry={retry}/>:<>
   <div className="mg-obby-map-stats"><StatChip label="MAP" value={`${mapIndex+1}/5`} icon="🗺️"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PROGRES MAP" value={`${Math.round((mapIndex+(phase==='quiz'?1:position/mapLength))/5*100)}%`} icon="🏁"/></div>
   <div className="mg-obby-map-tabs">{obbyMaps.map((item,i)=><span key={item.name} className={`${i<mapIndex?'done':''} ${i===mapIndex?'active':''}`}>{i<mapIndex?'✓':i+1} {item.emoji}</span>)}</div>
   {phase==='parkour'?<><div className={`mg-obby-world-v2 mg-obby-five-map ${shake?'obby-shake':''}`}><div className="mg-obby-skyline"><span>{map.emoji}</span><b>{map.name.toUpperCase()}</b><span>☁️</span></div><p className="mg-obby-map-description">{map.description}</p><div className="mg-obby-track-v2">{Array.from({length:mapLength+1},(_,n)=><div key={n} className={`mg-obby-platform-v2 ${n===position?'occupied':''} ${n<position?'passed':''} ${n===4?'checkpoint':''} ${map.hazards[n]==='gap'?'gap':''} ${map.hazards[n]==='bounce'?'bounce':''} ${map.hazards[n]==='moving'?'moving':''} ${map.hazards[n]==='low'?'branch':''}`}><small>{n===0?'START':n===mapLength?'FINISH':n===4?'CHECK':`P${n}`}</small><span>{n===position?'🏃':n===mapLength?'🏆':map.hazards[n]==='gap'?'🕳️':map.hazards[n]==='bounce'?'⬆️':map.hazards[n]==='moving'?'🟪':map.hazards[n]==='low'?'🪵':'🟦'}</span>{n===position&&<em>YOU</em>}</div>)}</div><div className="mg-obby-map-hazard-legend"><span>🕳️ Jurang: lompat</span><span>🪵 Rendah: slide</span><span>🟪 Bergerak: lompat</span><span>⬆️ Bounce: bonus maju</span></div></div>
    <div className="mg-obby-controls-v2"><button className={jumpReady?'ready':''} onClick={jump}>⬆️ Lompat</button><button className={slideReady?'ready':''} onClick={slide}>↘ Slide</button><button className="mg-primary" onClick={advance} disabled={position>=mapLength}>Maju <ArrowRight size={15}/></button></div><p className="mg-game-instruction">{toast}</p>
   </>:<div className="mg-obby-quiz-phase"><div className="mg-obby-map-clear"><span>🏁</span><b>MAP {mapIndex+1} SELESAI!</b><small>{map.name} berhasil dilewati. Jawab kuis untuk membuka map selanjutnya.</small></div><QuickQuiz key={`${level}-${mapIndex}-${quiz.id}`} question={quiz} onAnswer={answerQuiz} caption={`KUIS SETELAH MAP ${mapIndex+1}`} variant="platform"/><div className="mg-obby-quiz-progress">{mapIndex+1} dari 5 map · Jawaban benar membuka lintasan berikutnya.</div></div>}
  </>}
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
 const size=9+Math.floor((level-1)/4),count=Math.min(10,4+Math.floor((level-1)/3))
 const pool=level<=5?huntBank.slice(0,10):level<=10?huntBank.slice(0,14):level<=15?huntBank.slice(0,18):huntBank
 const chosen=shuffle(pool).filter(w=>Array.from(stripHarakat(w.word)).length<=size-1).slice(0,count)
 const grid=Array.from({length:size},()=>Array(size).fill(''))
 const dirs:[[number,number],...Array<[number,number]>]=[[0,1],[1,0],[1,1],[0,-1],[-1,0],[-1,-1],[1,-1],[-1,1]]
 const placed:HuntWord[]=[]
 for(const target of chosen){
  const chars=Array.from(stripHarakat(target.word));let success=false
  for(let attempt=0;attempt<250&&!success;attempt++){
   const [dr,dc]=dirs[Math.floor(Math.random()*dirs.length)],r=Math.floor(Math.random()*size),c=Math.floor(Math.random()*size),er=r+dr*(chars.length-1),ec=c+dc*(chars.length-1)
   if(er<0||er>=size||ec<0||ec>=size)continue
   const valid=chars.every((ch,i)=>{const cell=grid[r+dr*i][c+dc*i];return !cell||cell===ch})
   if(valid){const path=chars.map((_,i)=>`${r+dr*i}-${c+dc*i}`);chars.forEach((ch,i)=>{grid[r+dr*i][c+dc*i]=ch});placed.push({...target,path});success=true}
  }
 }
 for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!grid[r][c])grid[r][c]=arabicLetters[Math.floor(Math.random()*arabicLetters.length)]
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
  const match=puzzle.targets.find(t=>!found.includes(t.word)&&(stripHarakat(t.word)===normalized||Array.from(stripHarakat(t.word)).reverse().join('')===normalized))
  if(match){const next=[...found,match.word],path=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`),gained=100+comboBonus(level);setHighlighted(v=>Array.from(new Set([...v,...path])));setFound(next);setScore(v=>v+gained);setFloating(`+${gained} · ${match.meaning}`);setToast(`✨ ${match.word} ditemukan! ${match.meaning} · +${gained} skor.`);playFx('good');if(next.length===puzzle.targets.length)onWin(score+gained+next.length*10);window.setTimeout(()=>setFloating(''),900)}else{setToast('Belum cocok. Coba sapu kata lain sesuai petunjuk.');playFx('bad')}
  setStart(null)
 }
 const choose=(r:number,c:number)=>{if(!start){setStart([r,c]);setToast('Sekarang pilih huruf terakhir pada garis lurus yang sama.');return}completeSelection(start,[r,c])}
 const onPointerDown=(e:ReactPointerEvent<HTMLDivElement>)=>{const target=(e.target as HTMLElement).closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;pointerStart.current=[Number(target.dataset.row),Number(target.dataset.col)]}
 const onPointerUp=(e:ReactPointerEvent<HTMLDivElement>)=>{const from=pointerStart.current;pointerStart.current=null;if(!from)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;const to:[number,number]=[Number(target.dataset.row),Number(target.dataset.col)];if(from[0]!==to[0]||from[1]!==to[1]){skipClick.current=true;completeSelection(from,to);window.setTimeout(()=>{skipClick.current=false},0)}}
 const useHint=()=>{if(!powerups.hint)return;const target=puzzle.targets.find(t=>!found.includes(t.word));if(!target?.path)return;setPowerups(v=>({...v,hint:v.hint-1}));setHinted(target.path);setToast(`💡 Cahaya petunjuk menunjukkan lokasi kata: ${target.meaning}.`);playFx('click')}
 const addTime=()=>{if(!powerups.time)return;setPowerups(v=>({...v,time:v.time-1}));setTime(v=>v+10);setToast('+10 detik bonus!');playFx('good')}
 const expired=time<=0&&found.length<puzzle.targets.length
 const retry=()=>{setFound([]);setHighlighted([]);setHinted([]);setStart(null);setTime(Math.max(45,120-level*3));setScore(0);setPowerups({hint:1,time:1});setToast('Papan baru siap. Sapu kata-kata tersembunyi!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Papan huruf Arab ${puzzle.grid.length} × ${puzzle.grid.length} • swipe/drag • hint cahaya dan bonus waktu`}/>
  {expired?<FailurePanel title="Waktu pencarian habis" detail={`Kamu menemukan ${found.length}/${puzzle.targets.length} kata. Gunakan hint dan bonus waktu pada percobaan berikutnya.`} onRetry={retry}/>:<>
   <div className="mg-hunt-stats"><StatChip label="KATA DITEMUKAN" value={`${found.length}/${puzzle.targets.length}`} icon="🔎"/><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/><StatChip label="SKOR" value={String(score)} icon="⭐"/></div>
   <div className="mg-hunt-powerups"><button disabled={!powerups.hint||found.length===puzzle.targets.length} onClick={useHint}>💡 Hint cahaya {powerups.hint?'· 1':'· habis'}</button><button disabled={!powerups.time} onClick={addTime}>⏳ +10 detik {powerups.time?'· 1':'· habis'}</button></div>
   <div className="mg-hunt-layout"><div className="mg-word-grid" style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} data-hunt-cell="true" data-row={r} data-col={c} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${hinted.includes(`${r}-${c}`)?'hint-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={()=>{if(skipClick.current){skipClick.current=false;return}choose(r,c)}}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">DAFTAR PETUNJUK</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p><b>{t.clue}</b><small className="mg-hunt-sentence" dir="rtl">{t.sentence}</small><small>{found.includes(t.word)?t.word:'Tarik huruf untuk membentuk mufradat'}</small></p></div>)}</div><div className="mg-hint-box">Lengkapi kalimat Arab yang rumpang: pahami petunjuk artinya, lalu tarik garis pada kotak huruf untuk membentuk mufradat yang tepat. Kata bisa mendatar, tegak, atau diagonal.</div></aside></div>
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
function sentenceTiles(spec:SentenceSpec,group:number):string[]{
 const extras=group===0?['الْقَلَمَ','مِنْ']:group===1?['الْبَيْتِ','مُجْتَهِدٌ']:group===2?['الطَّالِبَ','الْمَكْتَبَةِ']:['نَفْسُهُ','وَاسِعَةٌ']
 return [...spec.tokens,...extras.filter(word=>!spec.tokens.includes(word))]
}
function scrambleSentence(tokens:string[]){const base=tokens.map((_,i)=>i);let mixed=shuffle(base);if(mixed.every((n,i)=>n===i)){mixed=[...mixed.slice(1),mixed[0]]}return mixed}
const easySentenceBank:SentenceSpec[]=[
 {tokens:['أَذْهَبُ','إِلَى','الْمَدْرَسَةِ'],roles:['Fi’il mudhari’','Harf jar','Isim majrur'],meaning:'Saya pergi ke sekolah.',note:'أَذْهَبُ adalah fi’il mudhari’ (saya pergi), إِلَى adalah harf jar, dan الْمَدْرَسَةِ adalah isim majrur.'},
 {tokens:['قَرَأَ','الْوَلَدُ','الْكِتَابَ'],roles:['Fi’il madhi','Fa’il','Maf’ul bih'],meaning:'Anak laki-laki itu telah membaca buku.',note:'قَرَأَ adalah fi’il madhi, الْوَلَدُ adalah fa’il, dan الْكِتَابَ adalah maf’ul bih.'},
 {tokens:['الْبَيْتُ','كَبِيرٌ'],roles:['Mubtada','Khabar'],meaning:'Rumah itu besar.',note:'الْبَيْتُ adalah mubtada dan كَبِيرٌ adalah khabar.'}
]
function SentenceBuilderGame({level,onWin}:GameProps){
 const group=Math.floor((level-1)/5),base=group*5+(level-1)%5
 const roundCount=group===0?3:group===1?3:group===2?4:5
 const specs=useMemo(()=>group===0?easySentenceBank:Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+((base-group*5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [order,setOrder]=useState<number[]>(()=>scrambleSentence(sentenceTiles(specs[0],group)))
 const [picked,setPicked]=useState<number[]>([])
 const [checked,setChecked]=useState(false)
 const [wrong,setWrong]=useState(false)
 const [feedback,setFeedback]=useState('Susun kalimat dari kanan ke kiri. Ada balok pengecoh, jadi periksa fungsi setiap kata.')
 const [dragged,setDragged]=useState<number|null>(null)
 const spec=specs[round]
 const tileWords=sentenceTiles(spec,group)
 const isCorrect=picked.length===spec.tokens.length&&picked.every((v,i)=>v===i)
 const choose=(id:number)=>{if(checked)return;setWrong(false);if(picked.includes(id)){setPicked(v=>v.filter(x=>x!==id));return}if(picked.length>=spec.tokens.length)return;setPicked(v=>[...v,id])}
 const insertOrMove=(id:number,toIndex:number)=>{if(checked)return;setWrong(false);setPicked(v=>{const current=[...v],from=current.indexOf(id);if(from>=0){current.splice(from,1);current.splice(Math.min(toIndex,current.length),0,id);return current}if(current.length>=spec.tokens.length)return current;current.splice(Math.min(toIndex,current.length),0,id);return current})}
 const advance=()=>{if(round+1>=roundCount){onWin(150+level*15);return}const nextRound=round+1;setRound(nextRound);setOrder(scrambleSentence(sentenceTiles(specs[nextRound],group)));setPicked([]);setChecked(false);setWrong(false);setFeedback('Ronde baru! Susun kembali potongan kata dari kanan ke kiri.')}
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
  <div className="mg-sentence-card"><div className="mg-sentence-prompt"><span className="mg-kicker">SUSUN JUMLAH MUFIDAH</span><p>{group===0?'Susun kalimat 3–4 unsur dan perhatikan fungsi setiap kata.':group===1?'Susun kalimat fi’liyyah dengan urutan yang benar.':group===2?'Perhatikan amil, zharaf, serta kesesuaian na’t-man’ut.':'Analisis struktur kalimat yang memuat idhafah dan tawaabi.'}</p></div>
   <div className={`mg-sentence-answer ${checked?'sentence-snapped':''} ${wrong?'sentence-shake':''}`} dir="rtl" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragged!==null){insertOrMove(dragged,picked.length);setDragged(null)}}}>{picked.length?picked.map((id,i)=><button key={`${id}-${i}`} draggable={!checked} onDragStart={e=>{setDragged(id);e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'}} onClick={()=>choose(id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();e.stopPropagation();if(dragged!==null){insertOrMove(dragged,i);setDragged(null)}}} className={checked?'role-revealed':''}><b>{tileWords[id]}</b>{checked&&<small>{spec.roles[id]}</small>}</button>):<span>اسحب الكلمات إلى هنا أو انقر عليها بالترتيب</span>}</div>
   <div className="mg-sentence-tile-bank" dir="rtl">{order.filter(id=>!picked.includes(id)).map(id=><button key={id} draggable onDragStart={e=>{setDragged(id);e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'}} onClick={()=>choose(id)}>{tileWords[id]}{id>=spec.tokens.length&&<small>?</small>}</button>)}</div>
   <div className="mg-builder-actions"><button className="mg-secondary" onClick={undo} disabled={!picked.length||checked}>↶ Undo</button><button className="mg-secondary" onClick={clear} disabled={!picked.length||checked}>Clear</button>{checked?<button className="mg-primary" onClick={advance}>Lanjut sekarang <ArrowRight size={15}/></button>:<span className="mg-builder-auto-hint">Susun lengkap tanpa balok pengecoh</span>}</div>
   <div className={`mg-sentence-feedback ${checked?'correct':''} ${wrong?'incorrect':''}`}>{feedback}</div>
   {checked&&<div className="mg-role-analysis"><b>Peran kata terdeteksi</b><div dir="rtl">{spec.tokens.map((word,i)=><span key={i}><strong>{word}</strong><small>{spec.roles[i]}</small></span>)}</div><p>{spec.note} · Ronde berikutnya dimulai otomatis.</p></div>}
  </div>
 </div>
}

/* V16: game implementations aligned to the latest 10-game brief. */

type BoardQuiz = { word:string; prompt:string; options:string[]; correct:number }
type BoardPending = { player:number; tile:number; kind:'ladder'|'snake'; quiz:BoardQuiz }
function makeBoardQuiz(level:number,tile:number,kind:'ladder'|'snake'):BoardQuiz{
 const pool:Pair[]=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs
 const target=pool[(level*7+tile*3)%pool.length]
 const distractors=shuffle(pool.filter(p=>p.ar!==target.ar)).slice(0,2).map(p=>p.id)
 const options=shuffle([target.id,...distractors])
 return {word:target.ar,prompt:kind==='ladder'?'Jawab benar untuk menaiki tangga.':'Jawab benar untuk menghindari ular.',options,correct:options.indexOf(target.id)}
}
function SnakesAdventureGame({level,onWin}:GameProps){
 const size=level<=10?8:10,finish=size*size
 const boardLadders:Record<number,number>=size===8?{3:14,8:19,21:36,40:58}:{4:17,12:31,26:48,43:62,66:89}
 const boardSnakes:Record<number,number>=size===8?{17:7,29:13,50:32,61:44}:{24:9,39:18,57:34,74:52,94:71}
 const [mode,setMode]=useState<'bot'|'duo'>('bot')
 const [positions,setPositions]=useState<[number,number]>([1,1])
 const positionsRef=useRef<[number,number]>([1,1])
 const [turn,setTurn]=useState(0)
 const [dice,setDice]=useState(1)
 const [rolling,setRolling]=useState(false)
 const [pending,setPending]=useState<BoardPending|null>(null)
 const [winner,setWinner]=useState<number|null>(null)
 const [score,setScore]=useState(0)
 const scoreRef=useRef(0)
 const [message,setMessage]=useState('Lempar dadu untuk memulai. Jika berhenti di dasar tangga atau kepala ular, jawab kuis singkat.')
 const turnLock=useRef(false)
 const updatePositions=(next:[number,number])=>{positionsRef.current=next;setPositions(next)}
 const animateMove=(player:number,target:number,done:()=>void)=>{
  let cursor=positionsRef.current[player]
  const step=()=>{
   if(cursor===target){done();return}
   cursor+=cursor<target?1:-1
   const next:[number,number]=[...positionsRef.current]
   next[player]=cursor;updatePositions(next)
   window.setTimeout(step,Math.max(45,72-Math.floor(level/2)))
  }
  step()
 }
 const endTurn=(player:number)=>{turnLock.current=false;setTurn(player===0?1:0);setMessage(player===0?(mode==='bot'?'Giliran Bot. Perhatikan langkahnya.':'Giliran Pemain 2.'):'Giliranmu. Lempar dadu!')}
 const win=(player:number)=>{setWinner(player);setRolling(false);setPending(null);if(player===0){setMessage('FINISH! Kamu mencapai petak terakhir lebih dulu.');onWin(scoreRef.current+150+level*10)}else setMessage(mode==='bot'?'Bot mencapai petak terakhir lebih dulu.':'Pemain 2 mencapai petak terakhir lebih dulu.')}
 const resolveLanding=(player:number,tile:number,kind:'ladder'|'snake',correct:boolean)=>{
  setPending(null)
  const destination=kind==='ladder'?(correct?boardLadders[tile]:Math.max(1,tile-2)):(correct?tile:boardSnakes[tile])
  if(kind==='ladder'){
   if(correct){scoreRef.current+=35;setScore(scoreRef.current);setMessage('Jawaban benar! Tangga membawamu naik. +35 poin.');playFx('good')}
   else{setMessage(`Belum tepat. Bidak mundur ke petak ${destination}.`);playFx('bad')}
  }else{
   if(correct){scoreRef.current+=35;setScore(scoreRef.current);setMessage('Benar! Kamu berhasil menghindari ular. +35 poin.');playFx('good')}
   else{setMessage(`Jawaban salah. Ular meluncurkan bidak ke petak ${destination}.`);playFx('bad')}
  }
  if(destination!==tile){animateMove(player,destination,()=>{if(destination>=finish)win(player);else endTurn(player)})}
  else endTurn(player)
 }
 const land=(player:number,tile:number)=>{
  if(tile>=finish){win(player);return}
  const kind=boardLadders[tile]?'ladder':boardSnakes[tile]?'snake':null
  if(!kind){endTurn(player);return}
  const quiz=makeBoardQuiz(level,tile,kind)
  if(player===0){setPending({player,tile,kind,quiz});setMessage(kind==='ladder'?'Dasar tangga! Jawab kuis untuk naik.':'Kepala ular! Jawab kuis untuk selamat.');return}
  window.setTimeout(()=>resolveLanding(player,tile,kind,Math.random()<.68),650)
 }
 const rollTurn=(player:number)=>{
  if(rolling||pending||winner!==null||turnLock.current)return
  turnLock.current=true;setRolling(true);const n=1+Math.floor(Math.random()*6);setDice(n);playFx('dice')
  window.setTimeout(()=>{
   const start=positionsRef.current[player],target=Math.min(finish,start+n)
   setMessage(`${player===0?'Kamu':'Bot'} mendapat angka ${n}. Bidak bergerak...`)
   animateMove(player,target,()=>{setRolling(false);land(player,target)})
  },430)
 }
 useEffect(()=>{
  if(mode!=='bot'||turn!==1||rolling||pending||winner!==null)return
  const timer=window.setTimeout(()=>rollTurn(1),850)
  return()=>window.clearTimeout(timer)
 },[mode,turn,rolling,pending,winner])
 const board=Array.from({length:size},(_,row)=>{const fromBottom=size-1-row;return Array.from({length:size},(_,col)=>fromBottom%2===0?fromBottom*size+col+1:fromBottom*size+(size-col))}).flat()
 const reset=()=>{updatePositions([1,1]);setTurn(0);setDice(1);setRolling(false);setPending(null);setWinner(null);setScore(0);scoreRef.current=0;turnLock.current=false;setMessage('Lempar dadu untuk memulai petualangan baru.')}
 const answer=(index:number)=>{if(!pending)return;resolveLanding(pending.player,pending.tile,pending.kind,index===pending.quiz.correct)}
 return <div className="mg-game-stage">
  <GameStageHeading level={level} subtitle={`${size}×${size} • Ular Tangga Arab • lawan Bot AI • kuis saat petak tangga dan ular`}/>
  <div className="mg-board-stats"><StatChip label="PAPAN" value={`${size} × ${size}`} icon="🎲"/><StatChip label="GILIRAN" value={mode==='bot'?(turn===0?'Kamu':'Bot AI'):`Pemain ${turn+1}`} icon="👣"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="DADU" value={String(dice)} icon="🎲"/></div>
  <div className="mg-board-layout"><div className="mg-classic-board" style={{gridTemplateColumns:`repeat(${size},minmax(0,1fr))`}}>{board.map(n=>{const p1=positions[0]===n,p2=positions[1]===n;return <div key={n} className={`mg-classic-cell ${(Math.floor((n-1)/size)+(n-1)%size)%2===0?'tone-a':'tone-b'} ${boardLadders[n]?'ladder-base':''} ${boardSnakes[n]?'snake-head':''} ${n===finish?'finish':''}`}><small>{n}</small>{boardLadders[n]&&<span className="board-mark">🪜</span>}{boardSnakes[n]&&<span className="board-mark snake-mark">🐍</span>}{p1&&<b className="board-token player-token">🔵</b>}{p2&&<b className="board-token bot-token">🤖</b>}{n===finish&&<strong>🏁</strong>}</div>})}</div>
   <aside className="mg-board-side"><div className="mg-board-turn"><div><small>PEMAIN</small><b>{mode==='bot'?'Kamu vs Bot AI':'Pemain 1 vs Pemain 2'}</b></div><div className={`mg-board-dice ${rolling?'rolling':''}`}>{rolling?'🎲':dice}</div></div>
    <div className="mg-board-progress"><div><span>🔵 Kamu</span><b>{positions[0]}/{finish}</b></div><i><em style={{width:`${positions[0]/finish*100}%`}}/></i><div><span>🤖 {mode==='bot'?'Bot':'Pemain 2'}</span><b>{positions[1]}/{finish}</b></div><i><em className="bot-fill" style={{width:`${positions[1]/finish*100}%`}}/></i></div>
    <p className="mg-game-instruction">{message}</p>
    {pending?<div className="mg-board-quiz"><span className="mg-kicker">{pending.kind==='ladder'?'🪜 KUIS TANGGA':'🐍 KUIS ULAR'}</span><p>{pending.quiz.prompt}</p><b className="board-quiz-arabic" dir="rtl">{pending.quiz.word}</b><div>{pending.quiz.options.map((option,i)=><button key={option} onClick={()=>answer(i)}>{option}</button>)}</div></div>:<button className="mg-primary mg-roll-button" onClick={()=>rollTurn(turn)} disabled={rolling||winner!==null||(mode==='bot'&&turn===1)}>🎲 {rolling?'Bidak berjalan...':'Lempar dadu'}</button>}
    <div className="mg-board-rules"><span>🪜 Dasar tangga: kuis benar untuk naik.</span><span>🐍 Kepala ular: kuis benar untuk selamat.</span><span>Jawaban salah membuat bidak mundur atau meluncur.</span></div>
    <div className="mg-board-mode"><button className={mode==='bot'?'active':''} onClick={()=>{setMode('bot');reset()}}>Lawan Bot</button><button className={mode==='duo'?'active':''} onClick={()=>{setMode('duo');reset()}}>2 Pemain</button></div>
    {winner===1&&<FailurePanel title={mode==='bot'?'Bot menang kali ini!':'Pemain 2 menang!'} detail="Lawan mencapai petak akhir lebih dulu. Coba lagi dan perhatikan kuis di petak tangga serta ular." onRetry={reset}/>}
    <button className="mg-text-button" onClick={reset}>Mulai ulang</button>
   </aside></div>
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
function ExplorerWorldGame({level,onWin}:GameProps){
 const scene=worldScenes[(level-1)%worldScenes.length]
 const [player,setPlayer]=useState<[number,number]>([6,0])
 const [seen,setSeen]=useState<string[]>(['6-0','5-0','6-1','5-1'])
 const [collected,setCollected]=useState<string[]>([])
 const [activeId,setActiveId]=useState<string|null>(null)
 const [message,setMessage]=useState(`Misi: temukan ${scene.objects[0].meaning}. Jelajahi peta ${scene.name.toLowerCase()} dan dekati objeknya.`)
 const [steps,setSteps]=useState(0)
 const playerKey=`${player[0]}-${player[1]}`
 const nearby=scene.objects.find(o=>!collected.includes(o.id)&&Math.abs(o.row-player[0])+Math.abs(o.col-player[1])<=1)
 const active=scene.objects.find(o=>o.id===activeId)
 useEffect(()=>{const keys:string[]=[];for(let r=Math.max(0,player[0]-1);r<=Math.min(6,player[0]+1);r++)for(let c=Math.max(0,player[1]-1);c<=Math.min(6,player[1]+1);c++)keys.push(`${r}-${c}`);setSeen(prev=>Array.from(new Set([...prev,...keys])))},[player])
 const move=(r:number,c:number)=>{if(r<0||r>6||c<0||c>6||Math.abs(player[0]-r)+Math.abs(player[1]-c)!==1||active)return;setPlayer([r,c]);setSteps(v=>v+1);setMessage('Kamu bergerak. Dekati objek yang ditandai untuk mempelajari mufradat.')}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{const d:Record<string,[number,number]>={ArrowUp:[-1,0],KeyW:[-1,0],ArrowDown:[1,0],KeyS:[1,0],ArrowLeft:[0,-1],KeyA:[0,-1],ArrowRight:[0,1],KeyD:[0,1]};const delta=d[e.code];if(delta){e.preventDefault();move(player[0]+delta[0],player[1]+delta[1])}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[player,active])
 const interact=()=>{if(!nearby){setMessage('Belum ada objek di dekatmu. Bergeraklah ke petak yang memiliki tanda objek.');return}setActiveId(nearby.id);setMessage(`Kamu menemukan ${nearby.meaning}. Pelajari kata Arabnya, lalu masukkan ke koleksi.`);playFx('click')}
 const collect=()=>{if(!active)return;const next=[...collected,active.id];setCollected(next);setActiveId(null);setMessage(`${active.emoji} ${active.arabic} berarti ${active.meaning}. Kosakata masuk ke koleksi!`);speakArabic(active.arabic);playFx('good');if(next.length===scene.objects.length)onWin(150+level*12+next.length*20)}
 const reset=()=>{setPlayer([6,0]);setSeen(['6-0','5-0','6-1','5-1']);setCollected([]);setActiveId(null);setSteps(0);setMessage(`Misi: temukan ${scene.objects[0].meaning}. Jelajahi peta ${scene.name.toLowerCase()}.`)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`TREASURE MAP • ${scene.name} • berjalan, dekati objek, interaksi, dan kumpulkan mufradat`}/>
  <div className="mg-world-stats"><StatChip label="LOKASI" value={scene.name} icon={scene.emoji}/><StatChip label="TEMUAN" value={`${collected.length}/${scene.objects.length}`} icon="📚"/><StatChip label="LANGKAH" value={String(steps)} icon="👣"/></div>
  <div className="mg-world-layout"><div className={`mg-world-map ${scene.name.toLowerCase()}`}><div className="mg-world-map-heading"><span>{scene.emoji}</span><div><b>{scene.name} ADVENTURE</b><small>{scene.description}</small></div></div><div className="mg-world-grid">{Array.from({length:49},(_,i)=>{const r=Math.floor(i/7),c=i%7,key=`${r}-${c}`,obj=scene.objects.find(o=>o.row===r&&o.col===c),visible=seen.includes(key),isPlayer=playerKey===key,found=obj&&collected.includes(obj.id);return <button key={key} className={`mg-world-tile ${visible?'visible':'fog'} ${isPlayer?'player':''} ${obj?'object':''} ${found?'found':''}`} onClick={()=>move(r,c)} disabled={!visible||Math.abs(player[0]-r)+Math.abs(player[1]-c)!==1||!!active}>{isPlayer?<span className="world-player">🧭</span>:visible&&obj?<><span>{found?'✨':obj.emoji}</span><small>{found?obj.arabic:'?'}</small></>:visible?<span>{(r+c)%4===0?'🌿':(r+c)%4===1?'🟫':(r+c)%4===2?'🪨':'🌱'}</span>:<span>?</span>}</button>})}</div><div className="mg-world-legend"><span>🧭 Posisi kamu</span><span>❔ Area belum dijelajahi</span><span>📍 Objek yang ditemukan</span></div></div>
   <aside className="mg-world-side"><div className="mg-world-mission"><span>🎯 MISI SEKARANG</span><b>{scene.objects.find(o=>!collected.includes(o.id))?.meaning||'Semua objek terkumpul!'}</b><small>{scene.objects.find(o=>!collected.includes(o.id))?.clue||'Eksplorasi selesai.'}</small></div><p className="mg-game-instruction">{message}</p><div className="mg-world-controls"><button onClick={()=>move(player[0]-1,player[1])}>↑</button><div><button onClick={()=>move(player[0],player[1]-1)}>←</button><button onClick={()=>move(player[0]+1,player[1])}>↓</button><button onClick={()=>move(player[0],player[1]+1)}>→</button></div></div><button className="mg-primary mg-world-interact" disabled={!nearby||!!active} onClick={interact}>🔎 Interaksi dengan objek</button>
    {active&&<div className="mg-world-object-card"><div>{active.emoji}</div><small>OBJEK DITEMUKAN</small><b className="arabic" dir="rtl">{active.arabic}</b><strong>{active.meaning}</strong><p>{active.clue}</p><button className="mg-primary" onClick={collect}>Pelajari & kumpulkan</button></div>}
    <div className="mg-world-collection"><b>KOLEKSI KOSAKATA</b>{scene.objects.map(o=><div key={o.id} className={collected.includes(o.id)?'found':''}><span>{collected.includes(o.id)?'✓':'◇'}</span><p><b>{collected.includes(o.id)?o.arabic:o.meaning}</b><small>{collected.includes(o.id)?o.meaning:'Belum ditemukan'}</small></p></div>)}</div><button className="mg-text-button" onClick={reset}>Mulai ulang peta</button></aside></div>
 </div>
}

function WordMatchPairsGame({level,onWin}:GameProps){
 const pairCount=Math.min(10,4+Math.floor((level-1)/2))
 const source=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs
 const [pairs,setPairs]=useState<Pair[]>(()=>shuffle(source).slice(0,pairCount))
 const [rightOrder,setRightOrder]=useState<number[]>(()=>shuffle(Array.from({length:pairCount},(_,i)=>i)))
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
 const reset=()=>{setPairs(shuffle(source).slice(0,pairCount));setRightOrder(shuffle(Array.from({length:pairCount},(_,i)=>i)));setLeft(null);setMatched([]);setScore(0);setMoves(0);setWrongLeft(null);setWrongRight(null);setComplete(false);setToast('Papan baru siap. Cocokkan seluruh kata dan artinya!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan mufradat • dua kolom kartu • salah hanya merah sebentar • tanpa game over`}/>
  <div className="mg-match-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🧩"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PILIHAN" value={String(moves)} icon="👆"/><StatChip label="SISA" value={String(pairCount-matched.length)} icon="📚"/></div>
  <div className="mg-match-progress"><i style={{width:`${matched.length/pairCount*100}%`}}/></div>
  <div className="mg-match-arena mg-match-no-timer"><div className="mg-match-side"><h4>مُفْرَدَاتٌ — KATA ARAB</h4>{pairs.map((p,i)=><button key={i} draggable={!matched.includes(i)} className={`mg-pair-card arabic ${left===i?'selected':''} ${matched.includes(i)?'matched':''} ${wrongLeft===i?'wrong':''}`} disabled={matched.includes(i)||complete} onClick={()=>setLeft(i)} onDragStart={e=>{setLeft(i);e.dataTransfer.setData('text/plain',String(i))}}>{p.ar}</button>)}</div><div className="mg-match-connector">{pairs.map((p,i)=><span key={i} className={matched.includes(i)?'connected':''}>{matched.includes(i)?'✓':'↔'}</span>)}</div><div className="mg-match-side"><h4>ARTI BAHASA INDONESIA</h4>{rightOrder.map(i=><button key={i} className={`mg-pair-card ${matched.includes(i)?'matched':''} ${wrongRight===i?'wrong':''}`} disabled={matched.includes(i)||complete} onClick={()=>matchRight(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));if(Number.isFinite(id))resolvePair(id,i)}}>{pairs[i].id}</button>)}</div></div>
  <p className="mg-game-instruction">{toast}</p>{complete&&<div className="mg-match-complete"><b>Semua pasangan ditemukan!</b><span>Skor akhir: {score}</span><button className="mg-primary" onClick={()=>onWin(score+level*5)}>Selesaikan level <ArrowRight size={14}/></button></div>}<button className="mg-text-button" onClick={reset}>Acak ulang papan</button>
 </div>
}

function StickmanJumpRunnerGame({level,onWin}:GameProps){
 const totalQuestions=Math.min(9,5+Math.floor((level-1)/5))
 const [round,setRound]=useState(0)
 const [question,setQuestion]=useState<Question>(()=>limitQuestion(questionFor(level,1),3))
 const [lane,setLane]=useState(1)
 const [jumping,setJumping]=useState(false)
 const [lives,setLives]=useState(3)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [flash,setFlash]=useState<{lane:number;kind:'correct'|'wrong'}|null>(null)
 const [failed,setFailed]=useState(false)
 const [finished,setFinished]=useState(false)
 const [toast,setToast]=useState('Pilih jalur jawaban dengan tombol kiri/kanan. Tekan lompat untuk mendarat di platform.')
 const jumpLock=useRef(false)
 const laneRef=useRef(1)
 const setLaneSafe=(next:number)=>{const value=Math.max(0,Math.min(2,next));laneRef.current=value;setLane(value)}
 const moveLane=(delta:number)=>{if(jumping||failed||finished)return;setLaneSafe(laneRef.current+delta);playFx('click')}
 const jump=()=>{
  if(jumpLock.current||failed||finished)return
  jumpLock.current=true;setJumping(true);playFx('click')
  const chosen=laneRef.current
  window.setTimeout(()=>{
   const correct=chosen===question.answer
   if(correct){const gained=100+Math.min(5,combo)*20;setScore(v=>v+gained);setCombo(v=>v+1);setFlash({lane:chosen,kind:'correct'});setToast(`Mendarat tepat! +${gained} poin • combo ×${combo+1}`);playFx('good')}
   else{setLives(v=>v-1);setCombo(0);setFlash({lane:chosen,kind:'wrong'});setToast(`Platform salah! Jawaban benar: ${question.options[question.answer]}. Nyawa berkurang.`);playFx('bad')}
   window.setTimeout(()=>{
    setFlash(null);setJumping(false);jumpLock.current=false
    if(!correct&&lives-1<=0){setFailed(true);return}
    if(round+1>=totalQuestions){setFinished(true);onWin(score+(correct?100+Math.min(5,combo)*20:0));return}
    const next=round+1;setRound(next);setQuestion(limitQuestion(questionFor(level,next+1),3));setLaneSafe(1);setToast('Pertanyaan berikutnya! Lompat ke platform dengan jawaban yang benar.')
   },700)
  },420)
 }
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(['ArrowLeft','KeyA'].includes(e.code)){e.preventDefault();moveLane(-1)}else if(['ArrowRight','KeyD'].includes(e.code)){e.preventDefault();moveLane(1)}else if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();jump()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[lane,jumping,failed,finished,question,round])
 const retry=()=>{jumpLock.current=false;laneRef.current=1;setRound(0);setQuestion(limitQuestion(questionFor(level,1),3));setLane(1);setJumping(false);setLives(3);setScore(0);setCombo(0);setFlash(null);setFailed(false);setFinished(false);setToast('Mulai lagi! Pilih platform dengan bergerak ke kiri/kanan lalu lompat.')}
 const platformHeights=[78+((round*13)%24),95+((round*17)%28),84+((round*11)%30)]
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`PARTY CHALLENGE • pertanyaan ${round+1}/${totalQuestions} • pilih jawaban dengan lompatan, bukan klik kartu`}/>
  {failed?<FailurePanel title="STICKMAN TERJATUH!" detail={`Skor ${score} · combo ${combo}. Nyawa habis karena mendarat di platform yang salah.`} onRetry={retry}/>:finished?<div className="mg-runner-finish"><div>🏁</div><h3>Finish! Semua platform terlewati.</h3><p>Skor akhir {score}. Hadiah +20 XP akan ditambahkan.</p><button className="mg-primary" onClick={()=>onWin(score)}>Selesaikan level <ArrowRight size={15}/></button></div>:<>
   <div className="mg-runner-stats"><StatChip label="RONDE" value={`${round+1}/${totalQuestions}`} icon="📘"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="COMBO" value={`×${combo}`} icon="🔥"/></div>
   <div className="mg-jump-question"><span>SOAL • PILIH DENGAN MELOMPAT</span><p>{question.prompt}</p><b dir="rtl">{question.arabic}</b></div>
   <div className="mg-stickman-runway"><div className="mg-runner-sky"><span>☁️</span><b>JUMP TO THE CORRECT ANSWER</b><span>☁️</span></div><div className="mg-runner-track-scene"><div className="mg-runner-ground"><i/></div><div className="mg-stickman-avatar" style={{left:`${12+lane*34}%`}}><span className={`mg-stickman-figure ${jumping?'jumping':'running'}`}><i className="head"/><i className="body"/><i className="arm arm-left"/><i className="arm arm-right"/><i className="leg leg-left"/><i className="leg leg-right"/></span></div><div className="mg-answer-platform-row">{question.options.map((option,i)=><div key={`${round}-${i}`} className={`mg-answer-platform ${lane===i?'selected':''} ${flash?.lane===i?flash.kind:''} ${flash?.kind==='wrong'&&i===question.answer?'reveal-correct':''}`} style={{height:`${platformHeights[i]}px`}}><small>{['JALUR KIRI','JALUR TENGAH','JALUR KANAN'][i]}</small><b>{option}</b>{lane===i&&<em>POSISI KAMU</em>}</div>)}</div></div><p className="mg-runner-feedback">{toast}</p></div>
   <div className="mg-jump-controls"><button onClick={()=>moveLane(-1)} disabled={lane===0||jumping}>← Kiri</button><button className="jump-main" onClick={jump} disabled={jumping}>⬆ LOMPAT!</button><button onClick={()=>moveLane(1)} disabled={lane===2||jumping}>Kanan →</button></div><div className="mg-hint-box">Keyboard: A / ← ke kiri, D / → ke kanan, SPACE untuk melompat. HP: gunakan tombol di bawah.</div>
  </>}
 </div>
}

type BlastBlock={id:string;word:string;target:boolean}
function buildBlastBlocks(spec:SentenceSpec,round:number):BlastBlock[]{
 const decoys=shuffle([...vocabPairs.map(p=>p.ar),...sentenceBank.flatMap(s=>s.tokens)]).filter(w=>!spec.tokens.includes(w)).filter((w,i,a)=>a.indexOf(w)===i).slice(0,4)
 return shuffle([...spec.tokens.map((word,i)=>({id:`r${round}-t${i}-${word}`,word,target:true})),...decoys.map((word,i)=>({id:`r${round}-d${i}-${word}`,word,target:false}))])
}
function emptyBlastBoard(): (BlastBlock|null)[][] {return Array.from({length:8},()=>Array.from({length:8},()=>null))}
function BlockBlastArabicGame({level,onWin}:GameProps){
 const group=Math.floor((level-1)/5),roundCount=group===0?2:group===1?3:group===2?4:5
 const specs=useMemo(()=>Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+(((level-1)%5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [board,setBoard]=useState<(BlastBlock|null)[][]>(()=>emptyBlastBoard())
 const [tray,setTray]=useState<BlastBlock[]>(()=>buildBlastBlocks(specs[0],0))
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
    const nextRound=round+1;setRound(nextRound);setTray(buildBlastBlocks(specs[nextRound],nextRound));setFeedback('Ronde berikutnya! Susun balok kata menjadi kalimat baru.')
   },850);return}
  const fullRow=next.findIndex(r=>r.every(Boolean))
  if(fullRow>=0){lock.current=true;setClearingRow(fullRow);const bonus=35;setScore(v=>v+bonus);setFeedback(`BARIS PENUH MELEDAK! +${bonus} poin. Lanjutkan merangkai kalimat.`);playFx('good');window.setTimeout(()=>{setBoard(prev=>prev.map((r,i)=>i===fullRow?Array.from({length:8},()=>null):r));setClearingRow(null);lock.current=false},480);return}
  if(next.every(r=>r.every(Boolean))){setFailed(true);setFeedback('Papan penuh. Atur ulang dan coba susun kalimat dengan lebih rapi.');playFx('bad')}
 }
 const remove=(row:number,col:number)=>{if(lock.current||failed)return;const block=board[row][col];if(!block)return;const next=board.map(r=>[...r]);next[row][col]=null;setBoard(next);setTray(v=>[...v,block]);setFeedback('Balok dikembalikan ke tempat persediaan.')}
 const retry=()=>{lock.current=false;setRound(0);setBoard(emptyBlastBoard());setTray(buildBlastBlocks(specs[0],0));setSelected(null);setDragged(null);setScore(0);setClearingRow(null);setFailed(false);setFeedback('Mulai lagi. Susun kata Arab dari kanan ke kiri pada papan 8×8.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`BLOCK PUZZLE • papan 8×8 • balok kata Arab • susun kalimat RTL dan ledakkan baris`}/>
  {failed?<FailurePanel title="PAPAN PENUH!" detail={`Skor ${score}. Beberapa balok memenuhi papan sebelum kalimat selesai. Coba susun pada satu baris.`} onRetry={retry}/>:<>
   <div className="mg-block-grid-stats"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="🧱"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="BALOK TRAY" value={String(tray.length)} icon="🔤"/></div>
   <div className="mg-block-grid-prompt"><span>TERJEMAHAN TARGET</span><b>{spec.meaning}</b><small>Letakkan kata pertama di sisi kanan, lalu lanjutkan ke kiri pada satu baris yang sama.</small><div className="mg-block-target" aria-label={`${spec.tokens.length} slot kata`}>{spec.tokens.map((_,i)=><span key={i}>?</span>)}</div></div>
   <div className="mg-blockblast-layout"><div className="mg-blockblast-board" dir="rtl">{board.map((row,r)=><div key={r} className={`mg-blockblast-row ${clearingRow===r?'clearing':''}`}>{row.map((block,c)=><button key={`${r}-${c}`} className={`mg-blockblast-cell ${block?'filled':''} ${block?(block.target?'target-block':'decoy-block'):''}`} onClick={()=>block?remove(r,c):selected?place(selected,r,c):setFeedback('Pilih balok dari tray, lalu ketuk sel kosong.') } onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain')||dragged;if(id)place(id,r,c)}}>{block?.word||''}</button>)}</div>)}</div>
    <aside className="mg-blockblast-side"><b>PERSEDIAAN BALOK</b><p>{feedback}</p><div className="mg-blockblast-tray" dir="rtl">{tray.map(block=><button key={block.id} draggable onDragStart={e=>{setDragged(block.id);e.dataTransfer.setData('text/plain',block.id)}} className={selected===block.id?'selected':''} onClick={()=>setSelected(v=>v===block.id?null:block.id)}>{block.word}</button>)}</div><div className="mg-blockblast-help">Klik balok lalu klik kotak kosong, atau drag balok ke papan. Jika salah tempat, klik balok di papan untuk mengembalikannya.</div><button className="mg-secondary" onClick={()=>{setBoard(emptyBlastBoard());setTray(buildBlastBlocks(spec,round));setSelected(null);setFeedback('Papan dibersihkan. Coba susun lagi dari sisi kanan.')}}>↶ Reset papan</button></aside></div>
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
 const questions=useMemo(()=>shuffle(pictureSentenceBank).slice(0,roundCount),[level])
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
 const makeCards=()=>{const pool=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs;const chosen=shuffle(pool).slice(0,pairCount);return shuffle(chosen.flatMap((p,i)=>[{id:i*2,pair:i,label:p.ar,kind:'arabic' as const},{id:i*2+1,pair:i,label:p.id,kind:'meaning' as const}]))}
 const [cards,setCards]=useState(makeCards)
 const [flipped,setFlipped]=useState<number[]>([])
 const [matched,setMatched]=useState<number[]>([])
 const [moves,setMoves]=useState(0)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [locked,setLocked]=useState(false)
 const [feedback,setFeedback]=useState('Buka dua kartu. Cocokkan kata Arab dengan arti bahasa Indonesianya.')
 const mismatchTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 useEffect(()=>()=>{if(mismatchTimer.current)clearTimeout(mismatchTimer.current)},[])
 const flip=(id:number)=>{
  if(locked||flipped.includes(id))return
  const card=cards.find(c=>c.id===id);if(!card||matched.includes(card.pair))return
  const next=[...flipped,id];setFlipped(next)
  if(next.length===2){setLocked(true);setMoves(v=>v+1);const a=cards.find(c=>c.id===next[0])!,b=cards.find(c=>c.id===next[1])!
   if(a.pair===b.pair){const done=[...matched,a.pair],streak=combo+1,gained=10*Math.min(6,streak),nextScore=score+gained;setMatched(done);setFlipped([]);setLocked(false);setCombo(streak);setScore(nextScore);setFeedback(`Pasangan cocok! +${gained} poin · streak ×${streak}`);playFx('good');speakArabic(a.kind==='arabic'?a.label:b.label);if(done.length===pairCount)window.setTimeout(()=>onWin(nextScore),450)}
   else{setCombo(0);setFeedback('Belum cocok. Kartu akan tertutup kembali; ingat posisinya!');playFx('bad');mismatchTimer.current=window.setTimeout(()=>{setFlipped([]);setLocked(false)},650)}
  }
 }
 const retry=()=>{if(mismatchTimer.current)clearTimeout(mismatchTimer.current);setCards(makeCards());setFlipped([]);setMatched([]);setMoves(0);setScore(0);setCombo(0);setLocked(false);setFeedback('Papan baru siap. Temukan semua pasangan!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan • buka dua kartu • cocok tetap terbuka • tidak ada batas waktu`}/>
  <div className="mg-memory-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🃏"/><StatChip label="STREAK" value={`×${combo}`} icon="🔥"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="LANGKAH" value={String(moves)} icon="👆"/></div>
  <div className="mg-memory-grid-level" style={{gridTemplateColumns:`repeat(${pairCount<=5?4:pairCount<=8?4:5},minmax(0,1fr))`}}>{cards.map(card=>{const show=flipped.includes(card.id)||matched.includes(card.pair);return <button key={card.id} className={`mg-memory-card-3d ${show?'flipped':''} ${matched.includes(card.pair)?'paired':''}`} onClick={()=>flip(card.id)} disabled={matched.includes(card.pair)||locked}><span className="memory-card-inner"><span className="memory-card-back">✦</span><span className={`memory-card-front ${card.kind==='arabic'?'arabic':''}`} dir={card.kind==='arabic'?'rtl':'ltr'}>{show?card.label:'?'}</span></span></button>})}</div>
  <div className="mg-toast">{feedback}</div><div className="mg-card-track"><i style={{width:`${matched.length/pairCount*100}%`}}/></div><button className="mg-text-button" onClick={retry}>Acak ulang kartu</button>
 </div>
}

function WordHuntGridGame({level,onWin}:GameProps){
 const puzzle=useMemo(()=>makeWordSearch(level),[level])
 const [start,setStart]=useState<[number,number]|null>(null)
 const [found,setFound]=useState<string[]>([])
 const [highlighted,setHighlighted]=useState<string[]>([])
 const [score,setScore]=useState(0)
 const [toast,setToast]=useState('Baca petunjuk dan kalimat rumpang, lalu tarik garis melewati huruf Arab yang membentuk mufradat.')
 const [floating,setFloating]=useState('')
 const pointerStart=useRef<[number,number]|null>(null)
 const skipClick=useRef(false)
 const completeSelection=(from:[number,number],to:[number,number])=>{
  if(found.length===puzzle.targets.length)return
  const [sr,sc]=from,[r,c]=to,dr=r-sr,dc=c-sc,steps=Math.max(Math.abs(dr),Math.abs(dc))
  if(steps===0){setStart(null);return}
  if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){setToast('Tarikan harus lurus: mendatar, menurun, atau diagonal.');setStart(null);return}
  const rr=dr/steps,cc=dc/steps,word=Array.from({length:steps+1},(_,i)=>puzzle.grid[sr+rr*i][sc+cc*i]).join(''),normalized=stripHarakat(word)
  const match=puzzle.targets.find(t=>!found.includes(t.word)&&(stripHarakat(t.word)===normalized||Array.from(stripHarakat(t.word)).reverse().join('')===normalized))
  if(match){const next=[...found,match.word],path=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`),gained=100+comboBonus(level),nextScore=score+gained;setHighlighted(v=>Array.from(new Set([...v,...path])));setFound(next);setScore(nextScore);setFloating(`+${gained} · ${match.meaning}`);setToast(`Kata ditemukan: ${match.word} = ${match.meaning}. +${gained} poin.`);playFx('good');speakArabic(match.word);if(next.length===puzzle.targets.length)window.setTimeout(()=>onWin(nextScore),450);window.setTimeout(()=>setFloating(''),900)}else{setToast('Belum cocok. Periksa kembali petunjuk dan tarik huruf lainnya.');playFx('bad')}
  setStart(null)
 }
 const choose=(r:number,c:number)=>{if(!start){setStart([r,c]);setToast('Huruf awal dipilih. Sekarang pilih huruf akhir pada satu garis lurus.');return}completeSelection(start,[r,c])}
 const onPointerDown=(e:ReactPointerEvent<HTMLDivElement>)=>{const target=(e.target as HTMLElement).closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;pointerStart.current=[Number(target.dataset.row),Number(target.dataset.col)]}
 const onPointerUp=(e:ReactPointerEvent<HTMLDivElement>)=>{const from=pointerStart.current;pointerStart.current=null;if(!from)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hunt-cell]') as HTMLElement|null;if(!target)return;const to:[number,number]=[Number(target.dataset.row),Number(target.dataset.col)];if(from[0]!==to[0]||from[1]!==to[1]){skipClick.current=true;completeSelection(from,to);window.setTimeout(()=>{skipClick.current=false},0)}}
 const retry=()=>{setFound([]);setHighlighted([]);setStart(null);setScore(0);setFloating('');setToast('Mulai lagi. Temukan semua mufradat tersembunyi!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`WORD SEARCH • kotak huruf Arab ${puzzle.grid.length}×${puzzle.grid.length} • drag mendatar, menurun, atau diagonal`}/>
  <div className="mg-hunt-stats"><StatChip label="KATA DITEMUKAN" value={`${found.length}/${puzzle.targets.length}`} icon="🔎"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="PETUNJUK TERSISA" value={String(puzzle.targets.length-found.length)} icon="📚"/></div>
  <div className="mg-hunt-layout"><div className="mg-word-grid" style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} data-hunt-cell="true" data-row={r} data-col={c} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={()=>{if(skipClick.current){skipClick.current=false;return}choose(r,c)}}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">PETUNJUK KALIMAT</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p><b>{t.clue}</b><small className="mg-hunt-sentence" dir="rtl">{t.sentence}</small><small>{found.includes(t.word)?t.word:'Temukan kata yang melengkapi kalimat'}</small></p></div>)}</div><div className="mg-hint-box">Tarik huruf dari awal ke akhir kata. Kata dapat tersusun mendatar, menurun, atau diagonal. Setelah ditemukan, petunjuk akan dicoret.</div></aside></div>
  {floating&&<div className="mg-floating-reward">{floating}</div>}<button className="mg-text-button" onClick={retry}>Ulangi pencarian</button>
 </div>
}

function GameStageHeading({level,subtitle}:{level:number;subtitle:string}){return <div className="mg-stage-heading"><div><span className="mg-kicker">LEVEL {level} / 20</span><h3>{['Easy','Normal','Hard','Expert'][Math.floor((level-1)/5)]} challenge</h3><p>{subtitle}</p></div><span className={`mg-difficulty-pill d${Math.floor((level-1)/5)}`}>{['EASY','NORMAL','HARD','EXPERT'][Math.floor((level-1)/5)]}</span></div>}
function StatChip({label,value,icon}:{label:string;value:string;icon:string}){return <div className="mg-stat-chip">{icon&&<span>{icon}</span>}<div><small>{label}</small><b>{value}</b></div></div>}
function FailurePanel({title,detail,onRetry}:{title:string;detail:string;onRetry:()=>void}){return <div className="mg-failure-panel"><div>💫</div><h3>{title}</h3><p>{detail}</p><button className="mg-primary" onClick={onRetry}><RotateCcw size={14}/> Coba lagi</button></div>}
