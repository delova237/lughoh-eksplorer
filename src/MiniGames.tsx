import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Clock3, Gamepad2, RotateCcw, Star, X } from 'lucide-react'
import { getQuestions, type Question } from './data'

export type GameProgress = {
  unlockedLevel: number
  completedLevels: number[]
  bestScore: number
}
export const MINI_GAME_IDS = ['snakes','map','match','stickman','blast','world','obby','memory','hunt','builder'] as const
export const createGameProgress = ():GameProgress => ({unlockedLevel:1,completedLevels:[],bestScore:0})
type Props = { gameProgress:Record<string,GameProgress>; onProgressChange:(id:string,next:GameProgress,reward:number)=>void }
type GameProps = { level:number; onWin:(score:number)=>void; onExit:()=>void }
type Pair = {ar:string;id:string;kind?:string}
type GameMeta = {id:string;name:string;tag:string;emoji:string;desc:string;color:string;genre:string}

const games:GameMeta[] = [
 {id:'snakes',name:'Ular Tangga Arab',tag:'BOARD ADVENTURE',emoji:'🐍',desc:'Lempar dadu, jawab kuis, panjat tangga, dan hindari ular bersama teman.',color:'mint',genre:'Board game'},
 {id:'map',name:'Explorer Map',tag:'TREASURE MAP',emoji:'🗺️',desc:'Jelajahi hutan dan reruntuhan, pecahkan teka-teki, lalu buka peti harta.',color:'blue',genre:'Adventure'},
 {id:'match',name:'Word Match',tag:'PAIR THE WORDS',emoji:'🧩',desc:'Hubungkan mufradat, arti, bentuk jamak, dan pasangan kaidah sebelum waktu habis.',color:'lavender',genre:'Puzzle'},
 {id:'stickman',name:'Stickman Dash',tag:'PARTY CHALLENGE',emoji:'🏃',desc:'Berlari otomatis, melompati rintangan, dan jawab soal di gerbang checkpoint.',color:'coral',genre:'Endless runner'},
 {id:'blast',name:'Block Blast',tag:'BLOCK BLAST',emoji:'🟦',desc:'Susun tetromino, penuhi baris dan kolom, lalu aktifkan blok misi Nahwu.',color:'yellow',genre:'Block puzzle'},
 {id:'world',name:'Block World',tag:'WORLD EXPLORATION',emoji:'🌳',desc:'Jelajahi pulau voxel, tambang kristal mufradat, dan bangun portal pengetahuan.',color:'green',genre:'Voxel adventure'},
 {id:'obby',name:'Obby Quest',tag:'OBSTACLE COURSE',emoji:'🌈',desc:'Lompati platform, moving block, dan gerbang pilihan untuk mencapai puncak.',color:'pink',genre:'Platformer'},
 {id:'memory',name:'Memory Cards',tag:'MEMORY MATCH',emoji:'🃏',desc:'Buka kartu Arab dan pasangannya. Uji ingatan dengan batas langkah dan waktu.',color:'lavender',genre:'Memory puzzle'},
 {id:'hunt',name:'Word Hunt',tag:'HIDDEN TREASURE',emoji:'🔎',desc:'Temukan kata Arab tersembunyi di papan huruf berdasarkan petunjuk makna.',color:'mint',genre:'Word search'},
 {id:'builder',name:'Sentence Builder',tag:'BUILD A SENTENCE',emoji:'✍️',desc:'Susun kata acak dari kanan ke kiri dan bedah jabatan setiap unsur kalimat.',color:'blue',genre:'Sentence puzzle'}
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
 const sent=useRef(false)
 useEffect(()=>{setRemaining(seconds);setLocked(false);sent.current=false},[question.id,question.prompt,seconds])
 useEffect(()=>{if(!seconds||locked)return;if(remaining<=0){if(!sent.current){sent.current=true;setLocked(true);onAnswer(-1)}return}const timer=window.setTimeout(()=>setRemaining(v=>v-1),1000);return()=>window.clearTimeout(timer)},[remaining,seconds,locked])
 const answer=(idx:number)=>{if(locked||sent.current)return;setLocked(true);if(idx===question.answer){sent.current=true;playFx('good')}else{playFx('bad');window.setTimeout(()=>setLocked(false),650)}onAnswer(idx)}
 return <div className={`mg-quiz-card ${variant==='platform'?'platform-quiz':''}`}>
  <div className="mg-quiz-head"><span>{caption}</span>{seconds>0&&<b className={remaining<=4?'urgent':''}><Clock3 size={13}/>{remaining}s</b>}</div>
  <p>{question.prompt}</p><div className="mg-quiz-arabic" dir="rtl">{question.arabic}</div>
  <div className="mg-quiz-options">{question.options.map((option,i)=><button key={i} disabled={locked} onClick={()=>answer(i)}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div>
  {hint&&<div className="mg-hint">💡 Petunjuk: {hint}</div>}
 </div>
}

function LevelResult({level,score,reward,onNext,onRetry,onLevels}:{level:number;score:number;reward:number;onNext:()=>void;onRetry:()=>void;onLevels:()=>void}){
 return <div className="mg-result-screen"><div className="mg-result-medal">🏆</div><span className="mg-kicker">LEVEL {level} SELESAI</span><h3>Checkpoint berhasil dilewati!</h3><p>Hebat! Kamu menyelesaikan tantangan level ini. {reward>0?'+20 XP berhasil ditambahkan.':'Level ini pernah diselesaikan; XP tidak ditambahkan ulang.'}</p><div className="mg-result-score"><span>SKOR</span><b>{score}</b></div><div className="mg-result-actions">{level<20?<button className="mg-primary" onClick={onNext}>Level berikutnya <ArrowRight size={15}/></button>:<div className="mg-all-done">🌟 Semua 20 level selesai!</div>}<button className="mg-secondary" onClick={onRetry}><RotateCcw size={14}/> Ulangi level</button><button className="mg-secondary" onClick={onLevels}>Pilih level</button></div></div>
}

export default function MiniGames({gameProgress,onProgressChange}:Props){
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
   case 'world':return <BlockWorldGame {...props}/>
   case 'obby':return <ObbyGame {...props}/>
   case 'memory':return <MemoryGame {...props}/>
   case 'hunt':return <WordHuntGame {...props}/>
   case 'builder':return <SentenceBuilderGame {...props}/>
   default:return null
  }
 }
 return <div className="minigames-page">
  <div className="mg-hub-hero"><div><span className="mg-hub-kicker">LATIHAN INTERAKTIF · NAHWU</span><h1>Mini Games <span>Learning Lab</span></h1><p>Sepuluh permainan untuk melatih kosakata dan kaidah Nahwu. Setiap permainan memiliki 20 level dengan tingkat kesulitan bertahap.</p><div className="mg-hub-count"><b>10</b> permainan <span>·</span> <b>200</b> level <span>·</span> <b>+20 XP</b> per level baru</div></div><div className="mg-hub-visual"><div className="mg-hub-visual-icon"><Gamepad2 size={46}/></div><span>PLAY · PRACTICE · REPEAT</span></div></div>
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

function SnakesGame({level,onWin}:GameProps){
 const size=level<=10?8:10,finish=size*size
 const ladders:Record<number,number>=size===8?(level<=5?{5:16,29:42}:{5:16,13:25,29:42,38:55}):{7:23,18:36,31:54,49:77,68:91}
 const snakes:Record<number,number>=size===8?(level<=5?{34:18,59:40}:{22:9,34:18,48:31,59:40}):{27:11,44:21,63:38,82:57,96:72}
 const [mode,setMode]=useState<'solo'|'duo'|null>(null)
 const [positions,setPositions]=useState([0,0])
 const [turn,setTurn]=useState(0)
 const [rollCount,setRollCount]=useState(0)
 const [dice,setDice]=useState(0)
 const [pending,setPending]=useState<number|null>(null)
 const [rolling,setRolling]=useState(false)
 const [botWon,setBotWon]=useState(false)
 const [message,setMessage]=useState('Pilih mode permainan untuk memulai.')
 const q=questionFor(level,rollCount+2)
 const roll=()=>{if(!mode||pending!==null||rolling||botWon)return;setRolling(true);setRollCount(v=>v+1);playFx('dice');const n=1+Math.floor(Math.random()*6);const start=positions[turn],target=Math.min(finish,start+n);window.setTimeout(()=>{setDice(n);const hop=(at:number)=>window.setTimeout(()=>{const next=Math.min(target,at+1);setPositions(old=>{const copy=[...old];copy[turn]=next;return copy});if(next<target)hop(next);else{setPending(target);setRolling(false);setMessage(`Dadu menunjukkan ${n}. Bidak berhenti di petak ${target}. Jawab tantangan untuk mempertahankan langkahmu.`)}},135);if(target===start){setPending(target);setRolling(false)}else hop(start)},420)}
 const resolve=(answer:number)=>{if(pending===null)return;const correct=answer===q.answer;const landed=pending;let destination=correct?(ladders[landed]||landed):Math.max(0,landed-2);if(correct&&snakes[landed])setMessage(`Tepat! Kamu menghindari ular di petak ${landed}.`);else if(correct&&ladders[landed])setMessage(`Tepat! Tangga membawamu ke petak ${destination}.`);else if(!correct)setMessage(`Belum tepat. Bidak mundur dua langkah. ${q.explanation}`);const next=[...positions];next[turn]=destination;setPositions(next);setPending(null);if(destination>=finish){onWin(100+level*10);return}if(mode==='duo')setTurn(turn===0?1:0);else{const botRoll=1+Math.floor(Math.random()*6);const botLanding=Math.min(finish,next[1]+botRoll);const botCorrect=Math.random()<Math.max(.58,.88-level*.015);const botDestination=botCorrect?(ladders[botLanding]||botLanding):Math.max(0,botLanding-2);setRolling(true);setDice(botRoll);setMessage(`Bot AI melempar dadu ${botRoll} dan menjawab tantangan...`);window.setTimeout(()=>{setPositions(old=>{const copy=[...old];copy[1]=botDestination;return copy});setRolling(false);if(botDestination>=finish)setBotWon(true);else setMessage('Bot selesai. Giliranmu lagi!')},850)}}
 const board=Array.from({length:size},(_,row)=>{const fromBottom=size-1-row;return Array.from({length:size},(_,col)=>fromBottom%2===0?fromBottom*size+col+1:fromBottom*size+(size-col))}).flat()
 return <div className="mg-game-stage">
  <GameStageHeading level={level} subtitle={`${size} × ${size} papan • kuis 12 detik • ${mode==='duo'?'2 pemain':'solo vs Bot AI'}`}/>
  {!mode?<div className="mg-mode-select"><h3>Mau bermain bagaimana?</h3><button onClick={()=>{setMode('solo');setMessage('Kamu bermain melawan Bot AI. Lempar dadu!')}}><span>🧑‍🚀</span><b>Main sendiri</b><small>Lawan Bot AI</small></button><button onClick={()=>{setMode('duo');setMessage('Pemain 1 memulai. Lempar dadu!')}}><span>👫</span><b>Berdua</b><small>Dua pemain pada satu perangkat</small></button></div>:botWon?<FailurePanel title="Bot AI mencapai garis finis lebih dulu" detail="Coba strategi baru. Jawaban yang tepat membantumu naik tangga dan menghindari ular." onRetry={()=>{setPositions([0,0]);setTurn(0);setRollCount(0);setDice(0);setPending(null);setRolling(false);setBotWon(false);setMessage('Giliranmu! Lempar dadu untuk memulai.')}}/>:<>
   <div className="mg-snakes-layout"><div className="mg-snakes-board" style={{gridTemplateColumns:`repeat(${size},minmax(0,1fr))`}}>{board.map(n=>{const p1=positions[0]===n||(positions[0]===0&&n===1),p2=mode!==null&&(positions[1]===n||(positions[1]===0&&n===1));return <div key={n} className={`mg-snake-cell ${ladders[n]?'ladder-cell':''} ${snakes[n]?'snake-cell-danger':''} ${n===finish?'finish-cell':''}`}><small>{n}</small>{ladders[n]&&<span>🪜</span>}{snakes[n]&&<span>🐍</span>}{p1&&<b className="snake-player p1">🔵</b>}{p2&&<b className="snake-player p2">🟣</b>}</div>})}</div>
    <aside className="mg-game-side"><div className="mg-score-strip"><div><small>GARIS FINIS</small><b>{finish}</b></div><div><small>GILIRAN</small><b>{mode==='duo'?`Pemain ${turn+1}`:'Kamu'}</b></div><div className={`mg-dice-face ${rolling?'rolling':''}`}>{dice||'🎲'}</div></div><div className="mg-player-progress"><div><span>🔵 Pemain 1</span><b>{positions[0]}/{finish}</b></div><i><em style={{width:`${positions[0]/finish*100}%`}}/></i>{mode!==null&&<><div><span>🟣 {mode==='duo'?'Pemain 2':'Bot AI'}</span><b>{positions[1]}/{finish}</b></div><i><em className="purple-fill" style={{width:`${positions[1]/finish*100}%`}}/></i></>}</div><p className="mg-game-instruction">{message}</p>{pending===null?<button className="mg-primary mg-roll-button" disabled={!mode||rolling} onClick={roll}>🎲 {rolling?'Dadu berputar...':'Lempar dadu'}</button>:<QuickQuiz key={`${level}-${pending}-${turn}`} question={q} seconds={Math.max(7,12-Math.floor((level-1)/4))} onAnswer={resolve} caption={`PETAK ${pending} • JAWAB UNTUK MELANGKAH`}/>}<div className="mg-mini-rules"><span>🪜 Tangga = naik</span><span>🐍 Ular = dihindari jika benar</span><span>❌ Salah = mundur 2 petak</span></div><button className="mg-text-button" onClick={()=>{setMode(null);setPositions([0,0]);setPending(null);setTurn(0);setRollCount(0);setBotWon(false);setMessage('Pilih mode permainan untuk memulai.')}}>Ganti mode</button></aside>
   </div></>}
 </div>
}

function ExplorerMapGame({level,onWin}:GameProps){
 const nodeCount=Math.min(14,6+Math.floor(level*.4))
 const [opened,setOpened]=useState<number[]>([])
 const [hearts,setHearts]=useState(3)
 const [active,setActive]=useState<number|null>(null)
 const [coins,setCoins]=useState(0)
 const [hint,setHint]=useState('')
 const [failed,setFailed]=useState(false)
 const question=questionFor(level,(active||0)+11)
 const positions=Array.from({length:nodeCount},(_,i)=>({x:12+(i%4)*25+(Math.floor(i/4)%2?8:0),y:18+Math.floor(i/4)*24}))
 const chooseNode=(i:number)=>{if(failed||active!==null||opened.includes(i)||i!==opened.length)return;setActive(i);setHint('')}
 const answer=(idx:number)=>{if(active===null)return;if(idx===question.answer){const next=[...opened,active];setOpened(next);setCoins(v=>v+25+level);setHint('Peti terbuka! Jalur berikutnya sudah tersedia. ✨');setActive(null);playFx('good');if(next.length===nodeCount)onWin(coins+25+level)}else{const next=hearts-1;setHearts(next);setHint(`Belum tepat. ${question.explanation}`);playFx('bad');if(next<=0)setFailed(true)}}
 const retry=()=>{setOpened([]);setHearts(3);setActive(null);setCoins(0);setHint('');setFailed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="Jelajahi jalur berbukit, hutan, dan reruntuhan untuk menemukan peti harta."/>
  {failed?<FailurePanel title="Penjelajah kehabisan hati" detail="Kamu masih bisa mencoba jalur ini lagi. Perhatikan petunjuk Nahwu sebelum membuka checkpoint." onRetry={retry}/>:<div className="mg-map-layout"><div className="mg-treasure-map"><div className="mg-map-landmark landmark-one">🌲</div><div className="mg-map-landmark landmark-two">🏛️</div><div className="mg-map-landmark landmark-three">⛰️</div><svg className="mg-map-path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points={positions.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="#fff7c9" strokeWidth="2.8" strokeDasharray="2 2" strokeLinecap="round"/></svg>{positions.map((p,i)=><button key={i} style={{left:`${p.x}%`,top:`${p.y}%`}} className={`mg-map-node ${opened.includes(i)?'opened':''} ${active===i?'current':''} ${i>opened.length?'hidden-node':''}`} disabled={i>opened.length||opened.includes(i)||active!==null} onClick={()=>chooseNode(i)}>{opened.includes(i)?'💎':i===nodeCount-1?'🏆':active===i?'❔':` ${i+1} `}</button>)}<div className="mg-map-caption">🌿 HUTAN ILMU • RERUNTUHAN NAHWU • PETI HARTA</div></div>
   <aside className="mg-game-side"><div className="mg-score-strip"><div><small>CHECKPOINT</small><b>{opened.length}/{nodeCount}</b></div><div><small>NYAWA</small><b>{'❤️'.repeat(hearts)}{'🖤'.repeat(3-hearts)}</b></div><div><small>KOIN</small><b>🪙 {coins}</b></div></div><div className="mg-map-progress"><i><em style={{width:`${opened.length/nodeCount*100}%`}}/></i></div><p className="mg-game-instruction">{active===null?'Pilih simpul berikutnya pada jalur peta.':`Checkpoint ${active+1} ditemukan. Pecahkan teka-teki untuk membuka peti.`}</p>{active!==null&&<QuickQuiz key={`${level}-${active}`} question={question} onAnswer={answer} hint={question.explanation.split('.')[0]} caption={`CHECKPOINT ${active+1} • TEKA-TEKI ARAB`}/>}<div className="mg-hint-box">{hint||'💡 Jawaban tepat membuka jalan. Jawaban salah mengurangi satu hati dan menampilkan petunjuk.'}</div></aside></div>}
 </div>
}

function WordMatchGame({level,onWin}:GameProps){
 const pairCount=Math.min(10,4+Math.floor((level-1)/2))
 const [pairs,setPairs]=useState<Pair[]>(()=>shuffle(level>=11?[...vocabPairs,...grammarPairs]:vocabPairs).slice(0,pairCount))
 const [left,setLeft]=useState<number|null>(null)
 const [matched,setMatched]=useState<number[]>([])
 const [combo,setCombo]=useState(0)
 const [score,setScore]=useState(0)
 const [moves,setMoves]=useState(0)
 const [time,setTime]=useState(Math.max(25,65-level*2))
 const [toast,setToast]=useState('Pilih kata Arab, lalu cari pasangan artinya.')
 const [shake,setShake]=useState<number|null>(null)
 useEffect(()=>{if(time<=0||matched.length===pairs.length)return;const t=window.setTimeout(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,matched.length,pairs.length])
 const rightOrder=useMemo(()=>shuffle(pairs.map((_,i)=>i)),[pairs])
 const chooseRight=(idx:number)=>{if(left===null||matched.includes(idx))return;setMoves(v=>v+1);if(left===idx){const next=[...matched,idx];setMatched(next);setCombo(v=>v+1);const gained=10*Math.min(5,combo+1);setScore(v=>v+gained);setToast(`✨ Cocok! ${pairs[idx].ar} = ${pairs[idx].id} • Combo ×${Math.min(5,combo+1)} (+${gained}). ${pairs[idx].kind||'Ulangi pelafalannya pelan-pelan.'}`);playFx('good');speakArabic(pairs[idx].ar);setLeft(null);if(next.length===pairs.length)onWin(score+gained)}else{setCombo(0);setShake(idx);setToast('Belum cocok. Combo kembali ke nol. Coba teliti harakat dan maknanya.');playFx('bad');window.setTimeout(()=>setShake(null),420);setLeft(null)}}
 const chooseLeft=(idx:number)=>{if(matched.includes(idx))return;setLeft(idx);setToast(`Cari arti yang tepat untuk ${pairs[idx].ar}.`)}
 const expired=time<=0&&matched.length<pairs.length
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasangan • countdown ${Math.max(25,65-level*2)} detik • combo multiplier`}/>
  {expired?<FailurePanel title="Waktu habis!" detail={`Kamu menemukan ${matched.length} dari ${pairs.length} pasangan. Coba lagi dengan fokus lebih cepat.`} onRetry={()=>{setPairs(shuffle(level>=11?[...vocabPairs,...grammarPairs]:vocabPairs).slice(0,pairCount));setMatched([]);setLeft(null);setCombo(0);setScore(0);setMoves(0);setTime(Math.max(25,65-level*2));setToast('Ayo coba lagi!')}}/>:<>
   <div className="mg-match-stats"><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/><StatChip label="COMBO" value={`×${Math.min(5,combo)}`} icon="🔥"/><StatChip label="SKOR" value={String(score)} icon="⭐"/><StatChip label="LANGKAH" value={String(moves)} icon="👆"/></div>
   <div className="mg-match-arena"><div className="mg-match-side"><h4>مُفْرَدَاتٌ</h4>{pairs.map((p,i)=><button key={i} className={`mg-pair-card arabic ${left===i?'selected':''} ${matched.includes(i)?'matched':''}`} disabled={matched.includes(i)} onClick={()=>chooseLeft(i)} draggable onDragStart={e=>{setLeft(i);e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'}}>{p.ar}</button>)}</div><div className="mg-match-connector">{pairs.map((p,i)=><span key={i} className={matched.includes(i)?'connected':''}>{matched.includes(i)?'✦':'↔'}</span>)}</div><div className="mg-match-side"><h4>ARTI / PASANGAN</h4>{rightOrder.map(i=><button key={i} className={`mg-pair-card ${matched.includes(i)?'matched':''} ${shake===i?'shake':''}`} disabled={matched.includes(i)} onClick={()=>chooseRight(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();chooseRight(i)}}>{pairs[i].id}</button>)}</div></div>
   <div className="mg-toast">{toast}</div><div className="mg-game-bottomline"><span>Pasangan ditemukan <b>{matched.length}/{pairs.length}</b></span><span>{Math.round(matched.length/pairs.length*100)}%</span></div><div className="mg-card-track"><i style={{width:`${matched.length/pairs.length*100}%`}}/></div>
  </>}
 </div>
}

function StickmanGame({level,onWin}:GameProps){
 const finishAt=12+Math.floor(level/2)*2
 const checkpointCount=Math.min(7,3+Math.floor(level/4))
 const checkpoints=useMemo(()=>Array.from({length:checkpointCount},(_,i)=>Math.round((i+1)*finishAt/(checkpointCount+1))),[checkpointCount,finishAt])
 const hazards=useMemo(()=>Array.from({length:Math.min(9,3+Math.floor(level/3))},(_,i)=>2+i*3).filter(n=>n<finishAt&&!checkpoints.includes(n)),[level,finishAt,checkpoints])
 const [distance,setDistance]=useState(0)
 const [lives,setLives]=useState(3)
 const [score,setScore]=useState(0)
 const [jumping,setJumping]=useState(false)
 const jumpRef=useRef(false)
 const distanceRef=useRef(0)
 const livesRef=useRef(3)
 const finishedRef=useRef(false)
 const [paused,setPaused]=useState(false)
 const [activeCheckpoint,setActiveCheckpoint]=useState<number|null>(null)
 const [failed,setFailed]=useState(false)
 const [toast,setToast]=useState('Stickman akan berlari otomatis. Tekan Spasi, ↑, atau tombol lompat untuk melewati rintangan.')
 const q=useMemo(()=>limitQuestion(questionFor(level,activeCheckpoint||17),3),[level,activeCheckpoint])
 const jump=()=>{if(failed||paused)return;jumpRef.current=true;setJumping(true);playFx('click');window.setTimeout(()=>{jumpRef.current=false;setJumping(false)},560)}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();jump() } if(e.code==='ShiftLeft'||e.code==='ShiftRight')jump()};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)})
 useEffect(()=>{if(paused||failed||finishedRef.current)return;const timer=window.setInterval(()=>{if(finishedRef.current)return;const next=distanceRef.current+1;if(checkpoints.includes(next)){distanceRef.current=next;setDistance(next);setPaused(true);setActiveCheckpoint(next);setToast(`Gerbang checkpoint ${checkpoints.indexOf(next)+1} terbuka. Jawab cepat untuk lanjut berlari.`);return}if(hazards.includes(next)&&!jumpRef.current){const n=livesRef.current-1;livesRef.current=n;setLives(n);distanceRef.current=Math.max(0,next-2);setDistance(distanceRef.current);if(n<=0)setFailed(true);setToast('Aduh, menabrak rintangan! Kehilangan satu nyawa dan mundur dua langkah.');playFx('bad');return}distanceRef.current=next;setDistance(next);if(next>=finishAt){finishedRef.current=true;setPaused(true);window.setTimeout(()=>onWin(score+100+level*10),120)}},Math.max(380,720-level*16));return()=>window.clearInterval(timer)},[paused,failed,checkpoints,hazards,finishAt,level,score,onWin])
 const answer=(idx:number)=>{if(activeCheckpoint===null)return;if(idx===q.answer){setScore(v=>v+50);setToast('Gerbang terbuka! Kecepatan lari bertambah.');playFx('good');setActiveCheckpoint(null);setPaused(false)}else{setLives(v=>{const n=v-1;if(n<=0)setFailed(true);return n});setDistance(v=>Math.max(0,v-1));setToast(`Jawaban belum tepat. ${q.explanation}`);playFx('bad');setActiveCheckpoint(null);setPaused(false)}}
 const retry=()=>{distanceRef.current=0;livesRef.current=3;finishedRef.current=false;jumpRef.current=false;setDistance(0);setLives(3);setScore(0);setPaused(false);setActiveCheckpoint(null);setFailed(false);setJumping(false);setToast('Ayo berlari lagi!')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="Runner otomatis • Spasi / ↑ / W atau tap untuk melompat • checkpoint Nahwu"/>
  {failed?<FailurePanel title="Lari terhenti!" detail="Nyawamu habis sebelum mencapai garis akhir. Atur waktu lompatan dan perhatikan rintangan." onRetry={retry}/>:<>
   <div className="mg-runner-stats"><StatChip label="JARAK" value={`${distance}/${finishAt}`} icon="🏁"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/><StatChip label="SKOR" value={String(score)} icon="⭐"/></div>
   <div className="mg-runner-world"><div className="mg-runner-sky"><span>☁️</span><span>☁️</span><span>🌤️</span></div><div className="mg-runner-trackline"><div className={`mg-stickman ${jumping?'jumping':''}`}>🏃‍♂️</div>{Array.from({length:finishAt},(_,i)=>{const n=i+1;return <div key={n} className={`mg-runner-marker ${hazards.includes(n)?'hazard':''} ${checkpoints.includes(n)?'gate':''} ${n<=distance?'passed':''}`} style={{left:`${n/finishAt*100}%`}}>{hazards.includes(n)?'🪨':checkpoints.includes(n)?'🚩':n===finishAt?'🏁':''}</div>})}</div><div className="mg-runner-distance"><i style={{width:`${distance/finishAt*100}%`}}/></div></div>
   <div className="mg-runner-controls"><button className="mg-jump-button" onClick={jump} disabled={paused||distance>=finishAt}>⬆️ LOMPAT / DASH</button><span>{toast}</span></div>
   {activeCheckpoint!==null&&<QuickQuiz key={activeCheckpoint} question={q} seconds={Math.max(8,15-Math.floor(level/2))} onAnswer={answer} caption={`GERBANG CHECKPOINT • POS ${activeCheckpoint}`}/>}
  </>}
 </div>
}

type BlockCell={tone:number;label?:string;mission?:boolean}
type Shape={name:string;cells:[number,number][]}
const blockShapes:Shape[]=[
 {name:'Kotak',cells:[[0,0],[0,1],[1,0],[1,1]]},{name:'Garis',cells:[[0,0],[0,1],[0,2]]},{name:'Garis panjang',cells:[[0,0],[0,1],[0,2],[0,3]]},
 {name:'L',cells:[[0,0],[1,0],[2,0],[2,1]]},{name:'T',cells:[[0,0],[0,1],[0,2],[1,1]]},{name:'Z',cells:[[0,0],[0,1],[1,1],[1,2]]},
 {name:'Mini L',cells:[[0,0],[1,0],[1,1]]},{name:'Titik',cells:[[0,0]]},{name:'Dobel',cells:[[0,0],[1,0]]}
]
function BlockBlastGame({level,onWin}:GameProps){
 const [board,setBoard]=useState<(BlockCell|null)[]>(()=>Array(64).fill(null))
 const [rack,setRack]=useState<Shape[]>(()=>shuffle(blockShapes).slice(0,3))
 const [rackIndex,setRackIndex]=useState(0)
 const [selected,setSelected]=useState<number|null>(0)
 const [turns,setTurns]=useState(0)
 const [score,setScore]=useState(0)
 const [missions,setMissions]=useState(0)
 const [lineFlash,setLineFlash]=useState(false)
 const [pending,setPending]=useState<{rows:number[];cols:number[]}|null>(null)
 const [missionOpen,setMissionOpen]=useState(false)
 const [toast,setToast]=useState('Pilih bentuk blok, lalu klik petak awal untuk meletakkannya.')
 const [failed,setFailed]=useState(false)
 const target=100+level*35
 const q=questionFor(level,turns+23)
 const clearLines=(grid:(BlockCell|null)[],rows:number[],cols:number[])=>{const next=[...grid];for(const r of rows)for(let c=0;c<8;c++)next[r*8+c]=null;for(const c of cols)for(let r=0;r<8;r++)next[r*8+c]=null;return next}
 const place=(index:number)=>{if(selected===null||missionOpen||failed)return;const shape=rack[selected];if(!shape)return;const row=Math.floor(index/8),col=index%8;const coords=shape.cells.map(([r,c])=>[row+r,col+c] as [number,number]);if(coords.some(([r,c])=>r<0||r>=8||c<0||c>=8||board[r*8+c]!==null)){setToast('Bentuk tidak muat di sini. Pilih petak lain.');playFx('bad');return}
  const next=[...board];coords.forEach(([r,c],i)=>{const special=(turns%3===2&&i===0);next[r*8+c]={tone:(turns+i)%5,label:special?['اِسْم','فِعْل','حَرْف','مُبْتَدَأ','خَبَر'][Math.floor(turns/3)%5]:undefined,mission:special}})
  const fullRows=Array.from({length:8},(_,r)=>r).filter(r=>next.slice(r*8,r*8+8).every(Boolean));const fullCols=Array.from({length:8},(_,c)=>c).filter(c=>Array.from({length:8},(_,r)=>next[r*8+c]).every(Boolean));const lines=fullRows.length+fullCols.length
  setBoard(next);setTurns(v=>v+1);if(rackIndex>=2){setRack(shuffle(blockShapes).slice(0,3));setRackIndex(0)}else setRackIndex(rackIndex+1);setSelected(null)
  if(lines){const hasMission=fullRows.some(r=>next.slice(r*8,r*8+8).some(cell=>cell?.mission))||fullCols.some(c=>Array.from({length:8},(_,r)=>next[r*8+c]).some(cell=>cell?.mission));if(hasMission){setPending({rows:fullRows,cols:fullCols});setMissionOpen(true);setToast('Baris/kolom memuat blok misi. Jawab tantangan untuk mengaktifkan line clear.')}else{const cleared=clearLines(next,fullRows,fullCols);setBoard(cleared);setLineFlash(true);window.setTimeout(()=>setLineFlash(false),360);const gained=lines*100+Math.max(0,lines-1)*40;const nextScore=score+gained;setScore(nextScore);setToast(`Line clear! ${lines} baris/kolom hilang (+${gained} skor).`);playFx('good');if(nextScore>=target)onWin(nextScore)}}
  else if((turns+1)%3===0){setPending({rows:[],cols:[]});setMissionOpen(true);setToast('Blok misi aktif! Jawab tantangan singkat untuk mengisi energi portal.')}
  else setToast('Blok berhasil ditempatkan. Cari peluang memenuhi satu baris atau kolom.')
 }
 const answer=(idx:number)=>{if(!missionOpen)return;if(idx===q.answer){const cleared=pending?clearLines(board,pending.rows,pending.cols):board;setBoard(cleared);if(pending&&(pending.rows.length||pending.cols.length)){setLineFlash(true);window.setTimeout(()=>setLineFlash(false),360)}const gained=pending&&pending.rows.length+pending.cols.length?((pending.rows.length+pending.cols.length)*100+50):50;const nextScore=score+gained;setScore(nextScore);setMissions(v=>v+1);setToast(`Misi berhasil! Blok khusus aktif (+${gained} skor).`);setMissionOpen(false);setPending(null);playFx('good');if(nextScore>=target||missions+1>=Math.max(3,Math.ceil(level/5)+2))onWin(nextScore)}else{setScore(v=>Math.max(0,v-15));setToast(`Belum tepat. ${q.explanation} Blok misi tetap tertahan.`);setMissionOpen(false);setPending(null);playFx('bad')}}
 const hasAnyFit=(grid:(BlockCell|null)[],shape:Shape)=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(shape.cells.every(([dr,dc])=>r+dr<8&&c+dc<8&&grid[(r+dr)*8+c+dc]===null))return true;return false}
 useEffect(()=>{if(turns>5&&!missionOpen&&rack.every(shape=>!hasAnyFit(board,shape)))setFailed(true)},[board,rack,turns,missionOpen])
 const retry=()=>{setBoard(Array(64).fill(null));setRack(shuffle(blockShapes).slice(0,3));setRackIndex(0);setSelected(0);setTurns(0);setScore(0);setMissions(0);setLineFlash(false);setPending(null);setMissionOpen(false);setToast('Pilih bentuk blok untuk memulai.');setFailed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Grid 8 × 8 • target ${target} skor atau ${Math.max(3,Math.ceil(level/5)+2)} misi • susun baris dan kolom`}/>
  {failed?<FailurePanel title="Papan penuh!" detail={`Skor akhir ${score}. Tidak ada bentuk yang dapat ditempatkan lagi. Susun blok lebih strategis.`} onRetry={retry}/>:<>
   <div className="mg-block-stats"><StatChip label="SKOR" value={`${score}/${target}`} icon="⭐"/><StatChip label="MISI AKTIF" value={String(missions)} icon="🔤"/><StatChip label="GILIRAN" value={String(turns+1)} icon="🧱"/></div>
   <div className="mg-blast-layout"><div className={`mg-blast-board ${lineFlash?'clearing':''}`}>{board.map((cell,i)=><button key={i} className={`mg-blast-cell ${cell?'filled tone-'+cell.tone:''} ${cell?.mission?'mission-block':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();place(i)}} onClick={()=>place(i)} aria-label={`Baris ${Math.floor(i/8)+1}, kolom ${i%8+1}`}>{cell?.label||''}</button>)}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">PILIH BENTUK BLOK</b><div className="mg-shape-rack">{rack.map((shape,i)=><button key={`${shape.name}-${i}`} draggable={i>=rackIndex} onDragStart={e=>{setSelected(i);e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'}} disabled={i<rackIndex} className={`mg-shape-choice ${selected===i?'active':''}`} onClick={()=>setSelected(i)}><span className="mg-shape-preview">{shape.cells.map(([r,c],j)=><i key={j} style={{gridRow:r+1,gridColumn:c+1}}/>)}</span><small>{shape.name}</small></button>)}</div><div className="mg-blast-hint">💡 Blok berlabel Arab adalah blok misi. Baris yang memuatnya perlu diaktifkan dengan menjawab kuis.</div><div className="mg-card-track"><i style={{width:`${Math.min(100,score/target*100)}%`}}/></div></aside></div>
   {missionOpen&&<div className="mg-mission-overlay"><QuickQuiz key={`${level}-${turns}`} question={q} onAnswer={answer} caption="BLOCK MISSION • AKTIFKAN BLOK ARAB" hint="Kenali fungsi kata dan kedudukan i'rabnya."/></div>}
  </>}
 </div>
}

function BlockWorldGame({level,onWin}:GameProps){
 const size=7,target=Math.min(8,4+Math.floor(level/4)),portal=Math.floor(size/2)*size+Math.floor(size/2)
 const resources=useMemo(()=>{const pool=shuffle(Array.from({length:size*size},(_,i)=>i).filter(i=>i!==0&&i!==portal));return pool.slice(0,target)},[level])
 const [player,setPlayer]=useState(0)
 const [collected,setCollected]=useState<number[]>([])
 const [activeResource,setActiveResource]=useState<number|null>(null)
 const [portalActive,setPortalActive]=useState(false)
 const [portalQuiz,setPortalQuiz]=useState(false)
 const [hearts,setHearts]=useState(3)
 const [toast,setToast]=useState('Gerakkan penjelajah di pulau. Dekati kristal untuk menambangnya.')
 const [failed,setFailed]=useState(false)
 const q=questionFor(level,(activeResource??0)+31)
 const portalQuestion=questionFor(level,41)
 const move=(index:number)=>{if(failed||activeResource!==null||portalQuiz)return;const r=Math.floor(player/size),c=player%size,nr=Math.floor(index/size),nc=index%size;if(Math.abs(r-nr)+Math.abs(c-nc)!==1)return;setPlayer(index);if(resources.includes(index)&&!collected.includes(index)){setActiveResource(index);setToast('Kristal ditemukan! Jawab tantangan untuk menambangnya.')}else if(index===portal){if(collected.length>=target){setPortalQuiz(true);setToast('Portal menyala! Susun pengetahuanmu untuk membuka gerbang akhir.')}else setToast(`Portal masih terkunci. Kumpulkan ${target-collected.length} kristal lagi.`)}}
 const answer=(idx:number)=>{if(activeResource===null)return;if(idx===q.answer){const next=[...collected,activeResource];setCollected(next);setActiveResource(null);setToast(`Kristal ${["Ism","Fi'il","Harf","Mufradat"][next.length%4]} berhasil ditambang!`);playFx('good');if(next.length>=target)setPortalActive(true)}else{setHearts(v=>{const n=v-1;if(n<=0)setFailed(true);return n});setToast(`Belum tepat. ${q.explanation}`);playFx('bad')}}
 const finalAnswer=(idx:number)=>{if(idx===portalQuestion.answer){playFx('good');onWin(120+collected.length*25)}else{setToast(`Portal belum terbuka. ${portalQuestion.explanation}`);playFx('bad')}}
 const retry=()=>{setPlayer(0);setCollected([]);setActiveResource(null);setPortalActive(false);setPortalQuiz(false);setHearts(3);setToast('Mulai lagi dari dermaga!');setFailed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="Pulau voxel • kumpulkan kristal Ism, Fi'il, Harf, dan Mufradat • aktifkan portal"/>
  {failed?<FailurePanel title="Energi penjelajah habis" detail="Kamu kehilangan seluruh hati saat menambang. Coba pahami petunjuk lalu jelajahi pulau kembali." onRetry={retry}/>:<>
   <div className="mg-world-stats"><StatChip label="KRISTAL" value={`${collected.length}/${target}`} icon="💎"/><StatChip label="NYAWA" value={'❤️'.repeat(hearts)} icon=""/><StatChip label="PORTAL" value={portalActive?'AKTIF':'TERKUNCI'} icon="🌀"/></div>
   <div className="mg-world-layout"><div className="mg-voxel-island" style={{gridTemplateColumns:`repeat(${size},1fr)`}}>{Array.from({length:size*size},(_,i)=>{const resource=resources.includes(i);const done=collected.includes(i);return <button key={i} className={`mg-voxel-tile ${i===player?'player-tile':''} ${resource?'resource-tile':''} ${done?'mined':''} ${i===portal?'portal-tile':''}`} onClick={()=>move(i)}>{i===player?'🧑‍🚀':i===portal?(portalActive?'🌀':'🔒'):resource?(done?'✨':['💎','🟩','🟨','🔷'][resources.indexOf(i)%4]):['🌿','🪨','🌱','🟫','🌼'][i%5]}</button>})}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><div className="mg-resource-list">{resources.map((r,i)=><span key={r} className={collected.includes(r)?'collected':''}>{collected.includes(r)?'✓':'◇'} {['اِسْم','فِعْل','حَرْف','مُفْرَدَات','نَحْو','مَعْنًى','إِعْرَاب','جُمْلَة'][i%8]}</span>)}</div><div className="mg-world-controls"><button onClick={()=>move(player-size)} disabled={player<size}>⬆</button><div><button onClick={()=>move(player-1)} disabled={player%size===0}>⬅</button><button onClick={()=>move(player+1)} disabled={player%size===size-1}>➡</button></div><button onClick={()=>move(player+size)} disabled={player>=size*(size-1)}>⬇</button></div><small className="mg-muted">Klik petak yang bersebelahan atau gunakan tombol arah.</small></aside></div>
   {activeResource!==null&&<QuickQuiz key={activeResource} question={q} onAnswer={answer} hint="Perhatikan kategori kata dan fungsi unsur dalam kalimat." caption="TAMBANG KRISTAL • JAWAB UNTUK MENGAMBIL"/>}
   {portalQuiz&&<QuickQuiz key="portal-final" question={portalQuestion} onAnswer={finalAnswer} caption="CRAFT STATION • AKTIFKAN PORTAL" hint="Tantangan akhir menguji kaidah dari bab yang sedang dipelajari."/>}
  </>}
 </div>
}

function ObbyGame({level,onWin}:GameProps){
 const length=10+Math.floor(level/2)
 const gates=useMemo(()=>Array.from({length:Math.floor(length/4)},(_,i)=>3+i*4).filter(n=>n<length),[length])
 const gaps=useMemo(()=>Array.from({length:Math.min(5,1+Math.floor(level/4))},(_,i)=>2+i*4).filter(n=>n<length&&!gates.includes(n)),[level,length,gates])
 const jumpPads=useMemo(()=>Array.from({length:Math.floor(length/6)},(_,i)=>5+i*6).filter(n=>n<length&&!gates.includes(n)&&!gaps.includes(n)),[length,gates,gaps])
 const [position,setPosition]=useState(0)
 const [checkpoint,setCheckpoint]=useState(0)
 const [lives,setLives]=useState(3)
 const [jumpReady,setJumpReady]=useState(false)
 const [activeGate,setActiveGate]=useState<number|null>(null)
 const [toast,setToast]=useState('Tekan Maju untuk berjalan. Gunakan Lompat saat akan melewati jurang atau moving block.')
 const [failed,setFailed]=useState(false)
 const q=questionFor(level,(activeGate??0)+47)
 const advance=()=>{if(failed||activeGate!==null||position>=length)return;const next=position+1;if(gaps.includes(next)&&!jumpReady){setLives(v=>{const n=v-1;if(n<=0)setFailed(true);return n});setPosition(checkpoint);setToast('Platform runtuh! Kamu jatuh dan kembali ke checkpoint terakhir.');playFx('bad');return}setJumpReady(false);if(gates.includes(next)){setActiveGate(next);setToast(`Gerbang ${gates.indexOf(next)+1} menutup jalan. Pilih jawaban pada platform yang benar.`);return}setPosition(next);if(next%5===0)setCheckpoint(next);if(next>=length)onWin(150+level*12)}
 const answer=(idx:number)=>{if(activeGate===null)return;if(idx===q.answer){const next=activeGate;setPosition(next);if(next%5===0)setCheckpoint(next);setActiveGate(null);setToast('Platform jawaban tepat! Jembatan terbuka.');playFx('good');if(next>=length)onWin(150+level*12)}else{setLives(v=>{const n=v-1;if(n<=0)setFailed(true);return n});setPosition(checkpoint);setActiveGate(null);setToast(`Platform jebakan runtuh. ${q.explanation}`);playFx('bad')}}
 const retry=()=>{setPosition(0);setCheckpoint(0);setLives(3);setJumpReady(false);setActiveGate(null);setToast('Mulai lagi dari awal.');setFailed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="Side-scrolling obby • moving block • jump pad • checkpoint bendera"/>
  {failed?<FailurePanel title="Terjatuh dari lintasan" detail="Nyawa habis sebelum sampai ke puncak. Gunakan lompatan untuk melewati celah dan pilih platform yang benar." onRetry={retry}/>:<>
   <div className="mg-obby-stats"><StatChip label="POSISI" value={`${position}/${length}`} icon="🏁"/><StatChip label="CHECKPOINT" value={String(checkpoint)} icon="🚩"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/></div>
   <div className="mg-obby-world"><div className="mg-obby-clouds">☁️　　　　　　　　　　　☁️　　　　　　　　　🌤️</div><div className="mg-obby-track">{Array.from({length:length+1},(_,i)=><div key={i} className={`mg-obby-platform ${i===position?'occupied':''} ${gates.includes(i)?'gate-platform':''} ${gaps.includes(i)?'gap-platform':''} ${i%6===4?'moving-platform':''} ${jumpPads.includes(i)?'jump-pad-platform':''} ${i<=position?'passed':''}`}><small>{i===0?'START':i===length?'FINISH':gates.includes(i)?'GATE':gaps.includes(i)?'GAP':`P${i}`}</small><span>{i===position?'🧍':i===length?'🏆':gates.includes(i)?'🚪':gaps.includes(i)?'🕳️':jumpPads.includes(i)?'⬆️':i%6===4?'🟪':'🟦'}</span></div>)}</div></div>
   <div className="mg-obby-controls"><button className="mg-secondary" onClick={()=>setJumpReady(true)} disabled={jumpReady}>⬆️ {jumpReady?'Lompatan siap':'Lompat'}</button><button className="mg-primary" onClick={advance} disabled={activeGate!==null||position>=length}>Maju satu platform <ArrowRight size={15}/></button></div><p className="mg-game-instruction">{toast}</p>
   {activeGate!==null&&<QuickQuiz key={activeGate} question={q} onAnswer={answer} caption={`PILIH PLATFORM GERBANG ${gates.indexOf(activeGate)+1}`} hint="Hanya platform dengan jawaban benar yang akan membentuk jembatan." variant="platform"/>}
  </>}
 </div>
}

function MemoryGame({level,onWin}:GameProps){
 const pairCount=Math.min(12,4+Math.floor((level-1)/2))
 const makeCards=()=>{const pool=level>=11?[...vocabPairs,...grammarPairs]:vocabPairs;const chosen=shuffle(pool).slice(0,pairCount);return shuffle(chosen.flatMap((p,i)=>[{id:i*2,pair:i,label:p.ar,kind:'arabic'},{id:i*2+1,pair:i,label:p.id,kind:'meaning'}]))}
 const [cards,setCards]=useState(makeCards)
 const [flipped,setFlipped]=useState<number[]>([])
 const [matched,setMatched]=useState<number[]>([])
 const [moves,setMoves]=useState(0)
 const [time,setTime]=useState(Math.max(35,100-level*3))
 const [hint,setHint]=useState('Balik dua kartu. Cari kata Arab dan pasangan makna atau kaidahnya.')
 const [locked,setLocked]=useState(false)
 const movesLimit=pairCount*3+4
 useEffect(()=>{if(time<=0||matched.length===pairCount)return;const t=window.setTimeout(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,matched.length,pairCount])
 const flip=(id:number)=>{if(locked||flipped.includes(id)||matched.includes(cards.find(c=>c.id===id)?.pair??-1)||time<=0)return;const next=[...flipped,id];setFlipped(next);if(next.length===2){setLocked(true);setMoves(v=>v+1);const a=cards.find(c=>c.id===next[0])!,b=cards.find(c=>c.id===next[1])!;if(a.pair===b.pair){const done=[...matched,a.pair];setMatched(done);setFlipped([]);setLocked(false);setHint(`Pasangan tepat: ${a.label} — ${b.label}. ${level>=11?'Perhatikan hubungan istilah Nahwunya.':'Bagus, lanjutkan mengingat kosakata.'}`);playFx('good');if(done.length===pairCount)onWin(120+done.length*20)}else{setHint(`Belum cocok. Ingat pasangan ${a.label} dengan ${cards.find(c=>c.pair===a.pair&&c.id!==a.id)?.label||'kartu pasangannya'}. Coba lagi setelah kartu tertutup.`);playFx('bad');window.setTimeout(()=>{setFlipped([]);setLocked(false)},900)}}}
 const expired=time<=0||moves>movesLimit
 const retry=()=>{setCards(makeCards());setFlipped([]);setMatched([]);setMoves(0);setTime(Math.max(35,100-level*3));setHint('Ayo coba lagi!');setLocked(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${pairCount} pasang kartu • maksimal ${movesLimit} langkah • timer ${Math.max(35,100-level*3)} detik`}/>
  {expired&&matched.length<pairCount?<FailurePanel title="Waktu atau langkah habis" detail={`Kamu menemukan ${matched.length}/${pairCount} pasangan. Gunakan petunjuk untuk mengingat pasangan yang tersisa.`} onRetry={retry}/>:<>
   <div className="mg-memory-stats"><StatChip label="PASANGAN" value={`${matched.length}/${pairCount}`} icon="🃏"/><StatChip label="LANGKAH" value={`${moves}/${movesLimit}`} icon="👆"/><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/></div>
   <div className="mg-memory-grid-level" style={{gridTemplateColumns:`repeat(${pairCount<=5?4:pairCount<=8?4:6},minmax(0,1fr))`}}>{cards.map(card=>{const show=flipped.includes(card.id)||matched.includes(card.pair);return <button key={card.id} className={`mg-memory-card-3d ${show?'flipped':''} ${matched.includes(card.pair)?'paired':''}`} onClick={()=>flip(card.id)} disabled={matched.includes(card.pair)||locked}><span className="memory-card-inner"><span className="memory-card-back">✦</span><span className={`memory-card-front ${card.kind==='arabic'?'arabic':''}`} dir={card.kind==='arabic'?'rtl':'ltr'}>{show?card.label:'?'}</span></span></button>})}</div>
   <div className="mg-toast">{hint}</div><div className="mg-card-track"><i style={{width:`${matched.length/pairCount*100}%`}}/></div>
  </>}
 </div>
}

type HuntWord={word:string;clue:string;meaning:string}
const huntBank:HuntWord[]=[
 {word:'مبتدأ',clue:'Pokok pembicaraan dalam jumlah ismiyyah.',meaning:'Mubtada'},{word:'خبر',clue:'Informasi yang menyempurnakan makna mubtada.',meaning:'Khabar'},
 {word:'فاعل',clue:'Pelaku yang melakukan pekerjaan.',meaning:'Fa’il'},{word:'مفعول',clue:'Objek yang dikenai pekerjaan.',meaning:'Maf’ul bih'},
 {word:'اسم',clue:'Jenis kata yang menunjukkan nama atau benda.',meaning:'Isim'},{word:'فعل',clue:'Jenis kata yang menunjukkan pekerjaan.',meaning:'Fi’il'},
 {word:'حرف',clue:'Kata tugas yang maknanya berkaitan dengan kata lain.',meaning:'Harf'},{word:'كان',clue:'Amil yang menjadikan khabarnya manshub.',meaning:'Kana'},
 {word:'إن',clue:'Amil yang menjadikan isimnya manshub.',meaning:'Inna'},{word:'ظرف',clue:'Unsur keterangan waktu atau tempat.',meaning:'Zharaf'},
 {word:'نعت',clue:'Kata sifat yang mengikuti man’ut.',meaning:'Na’t'},{word:'منعوت',clue:'Isim yang diterangkan oleh na’t.',meaning:'Man’ut'},
 {word:'مضاف',clue:'Isim pertama dalam susunan idhafah.',meaning:'Mudhaf'},{word:'بدل',clue:'Salah satu jenis tawaabi yang menjelaskan unsur sebelumnya.',meaning:'Badal'},
 {word:'عطف',clue:'Tawaabi yang menghubungkan dua unsur.',meaning:'Athaf'},{word:'توكيد',clue:'Tawaabi yang memberikan penegasan.',meaning:'Taukid'},
 {word:'زمان',clue:'Bagian dari zharaf yang menerangkan kapan.',meaning:'Zaman'},{word:'مكان',clue:'Bagian dari zharaf yang menerangkan di mana.',meaning:'Makan'},
 {word:'طالب',clue:'Mufradat yang berarti murid laki-laki.',meaning:'Thalib'},{word:'كتاب',clue:'Mufradat yang berarti buku.',meaning:'Kitab'},
 {word:'مدرسة',clue:'Mufradat yang berarti sekolah.',meaning:'Madrasah'},{word:'معلم',clue:'Mufradat yang berarti guru laki-laki.',meaning:'Mu’allim'}
]
const arabicLetters=Array.from('ابتثجحخدذرزسشصضطظعغفقكلمنهوي')
const stripHarakat=(s:string)=>s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')
function makeWordSearch(level:number){
 const size=9+Math.floor((level-1)/4)
 const count=Math.min(10,4+Math.floor((level-1)/3))
 const pool=level<=5?huntBank.slice(0,10):level<=10?huntBank.slice(0,14):level<=15?huntBank.slice(0,18):huntBank
 const chosen=shuffle(pool).filter(w=>Array.from(stripHarakat(w.word)).length<=size-1).slice(0,count)
 const grid=Array.from({length:size},()=>Array(size).fill(''))
 const dirs:[[number,number],...Array<[number,number]>]=[[0,1],[1,0],[1,1],[0,-1],[-1,0],[-1,-1],[1,-1],[-1,1]]
 const placed:HuntWord[]=[]
 for(const target of chosen){
  const chars=Array.from(stripHarakat(target.word));let success=false
  for(let attempt=0;attempt<250&&!success;attempt++){
   const [dr,dc]=dirs[Math.floor(Math.random()*dirs.length)],r=Math.floor(Math.random()*size),c=Math.floor(Math.random()*size)
   const er=r+dr*(chars.length-1),ec=c+dc*(chars.length-1)
   if(er<0||er>=size||ec<0||ec>=size)continue
   const valid=chars.every((ch,i)=>{const cell=grid[r+dr*i][c+dc*i];return !cell||cell===ch})
   if(valid){chars.forEach((ch,i)=>{grid[r+dr*i][c+dc*i]=ch});success=true}
  }
  if(success)placed.push(target)
 }
 for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!grid[r][c])grid[r][c]=arabicLetters[Math.floor(Math.random()*arabicLetters.length)]
 return {grid,targets:placed}
}
function WordHuntGame({level,onWin}:GameProps){
 const puzzle=useMemo(()=>makeWordSearch(level),[level])
 const [start,setStart]=useState<[number,number]|null>(null)
 const [found,setFound]=useState<string[]>([])
 const [highlighted,setHighlighted]=useState<string[]>([])
 const [time,setTime]=useState(Math.max(45,120-level*3))
 const [toast,setToast]=useState('Pilih huruf pertama, lalu pilih huruf terakhir pada garis lurus yang sama.')
 const [failed,setFailed]=useState(false)
 useEffect(()=>{if(time<=0||found.length===puzzle.targets.length)return;const t=window.setTimeout(()=>setTime(v=>v-1),1000);return()=>window.clearTimeout(t)},[time,found.length,puzzle.targets.length])
 const choose=(r:number,c:number)=>{if(failed||found.length===puzzle.targets.length)return;if(!start){setStart([r,c]);setToast('Sekarang pilih huruf terakhir dari kata yang kamu cari.');return}
  const [sr,sc]=start,dr=r-sr,dc=c-sc,steps=Math.max(Math.abs(dr),Math.abs(dc));if(steps===0){setStart(null);setToast('Pilihan dibatalkan. Pilih huruf awal lagi.');return}if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){setStart([r,c]);setToast('Garis harus lurus: mendatar, tegak, atau diagonal.');return}
  const rr=dr/steps,cc=dc/steps;const word=Array.from({length:steps+1},(_,i)=>puzzle.grid[sr+rr*i][sc+cc*i]).join('');const normalized=stripHarakat(word)
  const match=puzzle.targets.find(t=>!found.includes(t.word)&&(stripHarakat(t.word)===normalized||Array.from(stripHarakat(t.word)).reverse().join('')===normalized))
  if(match){const next=[...found,match.word];const path=Array.from({length:steps+1},(_,i)=>`${sr+rr*i}-${sc+cc*i}`);setHighlighted(v=>Array.from(new Set([...v,...path])));setFound(next);setToast(`✨ Ditemukan: ${match.word} — ${match.meaning}. ${match.clue}`);playFx('good');if(next.length===puzzle.targets.length)onWin(100+next.length*25)}else{setToast('Belum menemukan kata target. Periksa kembali arah dan jumlah hurufnya.');playFx('bad')}
  setStart(null)
 }
 const expired=time<=0&&found.length<puzzle.targets.length
 const retry=()=>{setFound([]);setHighlighted([]);setStart(null);setTime(Math.max(45,120-level*3));setToast('Papan baru dibuat. Temukan kata-kata tersembunyi!');setFailed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Papan huruf Arab ${puzzle.grid.length} × ${puzzle.grid.length} • ${puzzle.targets.length} kata target • cari mendatar, tegak, atau diagonal`}/>
  {expired?<FailurePanel title="Waktu pencarian habis" detail={`Kamu menemukan ${found.length}/${puzzle.targets.length} kata. Baca petunjuk dan telusuri papan lebih teliti.`} onRetry={retry}/>:<>
   <div className="mg-hunt-stats"><StatChip label="KATA DITEMUKAN" value={`${found.length}/${puzzle.targets.length}`} icon="🔎"/><StatChip label="WAKTU" value={`${time}s`} icon="⏱️"/></div>
   <div className="mg-hunt-layout"><div className="mg-word-grid" style={{gridTemplateColumns:`repeat(${puzzle.grid.length},minmax(0,1fr))`}}>{puzzle.grid.map((row,r)=>row.map((letter,c)=><button key={`${r}-${c}`} className={`mg-word-cell ${highlighted.includes(`${r}-${c}`)?'found-letter':''} ${start?.[0]===r&&start?.[1]===c?'selected':''}`} onClick={()=>choose(r,c)}>{letter}</button>))}</div><aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><b className="mg-side-label">DAFTAR PETUNJUK</b><div className="mg-hunt-clues">{puzzle.targets.map(t=><div key={t.word} className={found.includes(t.word)?'found':''}><span>{found.includes(t.word)?'✓':'◇'}</span><p>{t.clue}<small>{found.includes(t.word)?t.word:'Kata tersembunyi'}</small></p></div>)}</div><div className="mg-hint-box">💡 Klik satu huruf sebagai awal, lalu klik ujung kata. Kata bisa berjalan ke delapan arah.</div></aside></div>
  </>}
 </div>
}

type SentenceSpec={tokens:string[];roles:string[];meaning:string;note:string}
const sentenceBank:SentenceSpec[]=[
 {tokens:['الطَّالِبُ','مُجْتَهِدٌ'],roles:['Mubtada','Khabar'],meaning:'Murid itu rajin.',note:'Jumlah ismiyyah: mubtada dan khabar sama-sama marfu’ pada susunan dasar.'},
 {tokens:['الْبَيْتُ','كَبِيرٌ'],roles:['Mubtada','Khabar'],meaning:'Rumah itu besar.',note:'الْبَيْتُ adalah mubtada, sedangkan كَبِيرٌ adalah khabar.'},
 {tokens:['الْمُعَلِّمَةُ','نَشِيطَةٌ'],roles:['Mubtada','Khabar'],meaning:'Guru perempuan itu aktif.',note:'Khabar نَشِيطَةٌ sesuai dengan mubtada muannats mufrad.'},
 {tokens:['الطَّالِبَانِ','حَاضِرَانِ'],roles:['Mubtada mutsanna','Khabar mutsanna'],meaning:'Dua murid itu hadir.',note:'Kedua unsur berbentuk mutsanna dan marfu’ dengan alif.'},
 {tokens:['الْحَدِيقَةُ','وَاسِعَةٌ'],roles:['Mubtada','Khabar'],meaning:'Taman itu luas.',note:'Khabar muannats mengikuti mubtada الْحَدِيقَةُ.'},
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
function scrambleSentence(tokens:string[]){const base=tokens.map((_,i)=>i);let mixed=shuffle(base);if(mixed.every((n,i)=>n===i)){mixed=[...mixed.slice(1),mixed[0]]}return mixed}
function SentenceBuilderGame({level,onWin}:GameProps){
 const group=Math.floor((level-1)/5),base=group*5+(level-1)%5
 const roundCount=level<=5?1:level<=15?2:3
 const specs=useMemo(()=>Array.from({length:roundCount},(_,i)=>sentenceBank[group*5+((base-group*5+i)%5)]),[level])
 const [round,setRound]=useState(0)
 const [order,setOrder]=useState<number[]>(()=>scrambleSentence(specs[0].tokens))
 const [picked,setPicked]=useState<number[]>([])
 const [checked,setChecked]=useState(false)
 const [feedback,setFeedback]=useState('Susun semua potongan kata menjadi jumlah mufidah. Urutan awal sudah diacak setiap kali level dibuka.')
 const [dragged,setDragged]=useState<number|null>(null)
 const spec=specs[round]
 const isCorrect=picked.length===spec.tokens.length&&picked.every((v,i)=>v===i)
 const choose=(id:number)=>{if(checked)return;if(picked.includes(id)){setPicked(v=>v.filter(x=>x!==id));return}setPicked(v=>[...v,id])}
 const check=()=>{if(picked.length!==spec.tokens.length)return;if(isCorrect){setChecked(true);setFeedback(`Tepat! ${spec.meaning} ${spec.note}`);playFx('good')}else{setFeedback('Susunan belum tepat. Perhatikan posisi fi’il, fa’il, maf’ul, mubtada, dan khabar. Kamu masih boleh mengatur ulang kata.');playFx('bad')}}
 const next=()=>{if(round+1>=roundCount){onWin(150+level*15);return}const n=round+1;setRound(n);setOrder(scrambleSentence(specs[n].tokens));setPicked([]);setChecked(false);setFeedback('Ronde baru! Kata-kata diacak kembali. Susun dari kanan ke kiri.')}
 const movePicked=(from:number,to:number)=>{setPicked(v=>{const a=[...v];const [item]=a.splice(from,1);a.splice(to,0,item);return a})}
 const reset=()=>{setPicked([]);setChecked(false);setFeedback('Susunan dikosongkan. Mulai kembali dari kata pertama.')}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`${roundCount} ronde kalimat • urutan kata diacak • analisis jabatan kata setelah diperiksa`}/>
  <div className="mg-builder-progress"><StatChip label="RONDE" value={`${round+1}/${roundCount}`} icon="✍️"/><StatChip label="JUMLAH KATA" value={String(spec.tokens.length)} icon="🔤"/><StatChip label="TINGKAT" value={['Dasar','Menengah','Lanjut','Kompleks'][group]} icon="📚"/></div>
  <div className="mg-sentence-card"><div className="mg-sentence-prompt"><span className="mg-kicker">SUSUN JUMLAH MUFIDAH</span><p>{group===0?'Susun dua unsur jumlah ismiyyah.':group===1?'Susun kalimat fi’liyyah dengan urutan yang benar.':group===2?'Perhatikan amil, zharaf, serta kesesuaian na’t-man’ut.':'Analisis struktur kalimat yang memuat idhafah dan tawaabi.'}</p></div>
   <div className="mg-sentence-answer" dir="rtl" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragged!==null){setPicked(v=>[...v,dragged].filter((x,i,a)=>a.indexOf(x)===i));setDragged(null)}}}>{picked.length?picked.map((id,i)=><button key={`${id}-${i}`} draggable={!checked} onDragStart={e=>{setDragged(id);e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'}} onClick={()=>choose(id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();e.stopPropagation();if(dragged!==null){const from=picked.indexOf(dragged);if(from>=0)movePicked(from,i);else setPicked(v=>[...v,dragged]);setDragged(null)}}} className={checked?'role-revealed':''}><b>{spec.tokens[id]}</b>{checked&&<small>{spec.roles[id]}</small>}</button>):<span>اسحب الكلمات إلى هنا أو انقر عليها بالترتيب</span>}</div>
   <div className="mg-sentence-tile-bank" dir="rtl">{order.filter(id=>!picked.includes(id)).map(id=><button key={id} draggable onDragStart={e=>{setDragged(id);e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move'}} onClick={()=>choose(id)}>{spec.tokens[id]}</button>)}</div>
   <div className="mg-builder-actions"><button className="mg-secondary" onClick={reset} disabled={checked}>Kosongkan</button>{checked?<button className="mg-primary" onClick={next}>{round+1===roundCount?'Selesaikan level':'Ronde berikutnya'} <ArrowRight size={15}/></button>:<button className="mg-primary" onClick={check} disabled={picked.length!==spec.tokens.length}>Periksa susunan <Check size={15}/></button>}</div>
   <div className={`mg-sentence-feedback ${checked?'correct':''}`}>{feedback}</div>
   {checked&&<div className="mg-role-analysis"><b>Bedah jabatan kata</b><div dir="rtl">{spec.tokens.map((word,i)=><span key={i}><strong>{word}</strong><small>{spec.roles[i]}</small></span>)}</div><p>{spec.note}</p></div>}
  </div>
 </div>
}

function GameStageHeading({level,subtitle}:{level:number;subtitle:string}){return <div className="mg-stage-heading"><div><span className="mg-kicker">LEVEL {level} / 20</span><h3>{['Easy','Normal','Hard','Expert'][Math.floor((level-1)/5)]} challenge</h3><p>{subtitle}</p></div><span className={`mg-difficulty-pill d${Math.floor((level-1)/5)}`}>{['EASY','NORMAL','HARD','EXPERT'][Math.floor((level-1)/5)]}</span></div>}
function StatChip({label,value,icon}:{label:string;value:string;icon:string}){return <div className="mg-stat-chip">{icon&&<span>{icon}</span>}<div><small>{label}</small><b>{value}</b></div></div>}
function FailurePanel({title,detail,onRetry}:{title:string;detail:string;onRetry:()=>void}){return <div className="mg-failure-panel"><div>💫</div><h3>{title}</h3><p>{detail}</p><button className="mg-primary" onClick={onRetry}><RotateCcw size={14}/> Coba lagi</button></div>}
