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
 {id:'snakes',name:'Ular Tangga Arab',tag:'BOARD CHAOS',emoji:'🐍',desc:'Lawan bot nakal, hindari ranjau, jebakan acak, ular, dan rebut posisi.',color:'mint',genre:'Board game'},
 {id:'map',name:'Explorer Map',tag:'VOCABULARY ADVENTURE',emoji:'🗺️',desc:'Jelajahi rumah dan sekolah, temukan benda, lalu kumpulkan mufradat dan kalimat Arab.',color:'blue',genre:'Exploration'},
 {id:'match',name:'Word Match',tag:'MATCH & SCORE',emoji:'🧩',desc:'Cocokkan kata Arab dan artinya. Jawaban benar menambah poin, jawaban salah ditandai merah.',color:'lavender',genre:'Puzzle'},
 {id:'stickman',name:'Stickman Dash',tag:'JUMP TO ANSWER',emoji:'🏃',desc:'Berlari, baca soal, lalu lompat ke platform jawaban bahasa Arab yang tepat.',color:'coral',genre:'Educational runner'},
 {id:'blast',name:'Block Blast: Susun Kalimat',tag:'ARABIC WORD BLOCKS',emoji:'🧱',desc:'Susun balok kata Arab menjadi kalimat yang benar dari kanan ke kiri.',color:'yellow',genre:'Sentence puzzle'},
 {id:'world',name:'Tebak Gambar',tag:'PICTURE VOCABULARY',emoji:'🖼️',desc:'Amati gambar benda atau tempat, lalu tebak kosakata bahasa Arabnya.',color:'green',genre:'Picture quiz'},
 {id:'obby',name:'Obby Quest',tag:'5 MAPS • 5 QUIZZES',emoji:'🌈',desc:'Selesaikan lima lintasan rintangan dan jawab kuis setelah setiap map.',color:'pink',genre:'Parkour + quiz'},
 {id:'memory',name:'Memory Cards',tag:'MEMORY MATCH',emoji:'🃏',desc:'Flip kartu Arab, bangun streak pasangan, gunakan Peek, dan kejar waktu.',color:'lavender',genre:'Memory puzzle'},
 {id:'hunt',name:'Word Hunt',tag:'SENTENCE WORD SEARCH',emoji:'🔎',desc:'Baca kalimat petunjuk, lalu tarik garis pada kotak huruf untuk membentuk mufradat.',color:'mint',genre:'Word search'},
 {id:'builder',name:'Sentence Builder',tag:'ADVANCED SENTENCE PUZZLE',emoji:'✍️',desc:'Susun kalimat dengan lebih banyak kata, balok pengecoh, dan struktur Nahwu bertahap.',color:'blue',genre:'Sentence puzzle'}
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
   case 'snakes':return <SnakesGame {...props}/>
   case 'map':return <ExplorerMapGame {...props}/>
   case 'match':return <WordMatchGame {...props}/>
   case 'stickman':return <StickmanGame {...props}/>
   case 'blast':return <BlockBlastGame {...props}/>
   case 'world':return <PictureGuessGame {...props}/>
   case 'obby':return <ObbyGame {...props}/>
   case 'memory':return <MemoryGame {...props}/>
   case 'hunt':return <WordHuntGame {...props}/>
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
function SentenceBuilderGame({level,onWin}:GameProps){
 const group=Math.floor((level-1)/5),base=group*5+(level-1)%5
 const roundCount=group===0?2:group===1?3:group===2?4:5
 const specs=useMemo(()=>Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+((base-group*5+i)%5)]),[level])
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

function GameStageHeading({level,subtitle}:{level:number;subtitle:string}){return <div className="mg-stage-heading"><div><span className="mg-kicker">LEVEL {level} / 20</span><h3>{['Easy','Normal','Hard','Expert'][Math.floor((level-1)/5)]} challenge</h3><p>{subtitle}</p></div><span className={`mg-difficulty-pill d${Math.floor((level-1)/5)}`}>{['EASY','NORMAL','HARD','EXPERT'][Math.floor((level-1)/5)]}</span></div>}
function StatChip({label,value,icon}:{label:string;value:string;icon:string}){return <div className="mg-stat-chip">{icon&&<span>{icon}</span>}<div><small>{label}</small><b>{value}</b></div></div>}
function FailurePanel({title,detail,onRetry}:{title:string;detail:string;onRetry:()=>void}){return <div className="mg-failure-panel"><div>💫</div><h3>{title}</h3><p>{detail}</p><button className="mg-primary" onClick={onRetry}><RotateCcw size={14}/> Coba lagi</button></div>}
