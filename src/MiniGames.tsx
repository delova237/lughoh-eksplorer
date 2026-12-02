import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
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
 {id:'snakes',name:'Ular Tangga Arab',tag:'BOARD ADVENTURE',emoji:'🐍',desc:'Dadu hidup, bidak melompat, petak Turbo, Magnet, Tangga, dan Ular.',color:'mint',genre:'Board game'},
 {id:'map',name:'Explorer Map',tag:'TREASURE MAP',emoji:'🗺️',desc:'Jelajahi hutan dan reruntuhan, pecahkan teka-teki, lalu buka peti harta.',color:'blue',genre:'Adventure'},
 {id:'match',name:'Word Match',tag:'PAIR THE WORDS',emoji:'🧩',desc:'Hubungkan mufradat, arti, bentuk jamak, dan pasangan kaidah sebelum waktu habis.',color:'lavender',genre:'Puzzle'},
 {id:'stickman',name:'Stickman Dash',tag:'PARTY CHALLENGE',emoji:'🏃',desc:'Lari cepat, pindah jalur, double jump, slide, dan dash melewati rintangan.',color:'coral',genre:'Endless runner'},
 {id:'blast',name:'Block Blast',tag:'BLOCK BLAST',emoji:'🟦',desc:'Drag blok ke grid 8×8, clear line, kumpulkan combo, dan aktifkan power-up.',color:'yellow',genre:'Block puzzle'},
 {id:'world',name:'Block World',tag:'WORLD EXPLORATION',emoji:'🌳',desc:'Jelajahi pulau voxel, tambang kristal mufradat, dan bangun portal pengetahuan.',color:'green',genre:'Voxel adventure'},
 {id:'obby',name:'Obby Quest',tag:'OBSTACLE COURSE',emoji:'🌈',desc:'Parkour di platform bergerak, bounce pad, checkpoint, dan jembatan pilihan.',color:'pink',genre:'Platformer'},
 {id:'memory',name:'Memory Cards',tag:'MEMORY MATCH',emoji:'🃏',desc:'Flip kartu Arab, bangun streak pasangan, gunakan Peek, dan kejar waktu.',color:'lavender',genre:'Memory puzzle'},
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
   case 'world':return <BlockWorldGame {...props}/>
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

type SnakeActionCard={tile:number;kind:'turbo'|'swap'|'magnet'|'shield';title:string;prompt:string;word:string;options:string[];correct:number;fallback?:number}
function SnakesGame({level,onWin}:GameProps){
 const size=level<=10?8:10,finish=size*size
 const ladders:Record<number,number>=size===8?(level<=5?{5:16,29:42}:{5:16,13:25,29:42,38:55}):{7:23,18:36,31:54,49:77,68:91}
 const snakes:Record<number,number>=size===8?(level<=5?{34:18,59:40}:{22:9,34:18,48:31,59:40}):{27:11,44:21,63:38,82:57,96:72}
 const actionCards:SnakeActionCard[]=size===8?[
  {tile:8,kind:'turbo',title:'TURBO BOOST',prompt:'Pilih arti kata berikut',word:'مَدْرَسَةٌ',options:['Sekolah','Rumah','Masjid'],correct:0},
  {tile:20,kind:'swap',title:'TUKAR POSISI',prompt:'مُعَلِّمٌ artinya ...',word:'مُعَلِّمٌ',options:['Murid','Guru','Dokter'],correct:1},
  {tile:45,kind:'magnet',title:'MAGNET',prompt:'كِتَابٌ termasuk kategori ...',word:'كِتَابٌ',options:['فِعْلٌ','حَرْفٌ','اِسْمٌ'],correct:2},
 ]:[
  {tile:10,kind:'turbo',title:'TURBO BOOST',prompt:'Pilih arti kata berikut',word:'مَكْتَبَةٌ',options:['Perpustakaan','Jendela','Taman'],correct:0},
  {tile:35,kind:'swap',title:'TUKAR POSISI',prompt:'طَالِبٌ artinya ...',word:'طَالِبٌ',options:['Guru','Murid laki-laki','Dokter'],correct:1},
  {tile:73,kind:'magnet',title:'MAGNET',prompt:'فِعْلٌ adalah ...',word:'فِعْلٌ',options:['Kata benda','Kata kerja','Kata tugas'],correct:1},
 ]
 const actionTiles=actionCards.filter(a=>!ladders[a.tile]&&!snakes[a.tile])
 const [mode,setMode]=useState<'solo'|'duo'|null>(null)
 const [positions,setPositions]=useState([0,0])
 const positionsRef=useRef([0,0])
 const [turn,setTurn]=useState(0)
 const [dice,setDice]=useState(0)
 const [rolling,setRolling]=useState(false)
 const [action,setAction]=useState<SnakeActionCard|null>(null)
 const [actionTime,setActionTime]=useState(5)
 const [effectCell,setEffectCell]=useState<number|null>(null)
 const [message,setMessage]=useState('Pilih mode, lalu lempar dadu. Tidak ada kuis di setiap giliran!')
 const [winner,setWinner]=useState<number|null>(null)
 const actionResolved=useRef(false)
 const actionTimer=useRef<ReturnType<typeof setInterval>|null>(null)
 const board=Array.from({length:size},(_,row)=>{const fromBottom=size-1-row;return Array.from({length:size},(_,col)=>fromBottom%2===0?fromBottom*size+col+1:fromBottom*size+(size-col))}).flat()
 const updatePositions=(next:number[])=>{positionsRef.current=next;setPositions(next)}
 const moveToken=(player:number,target:number,done:()=>void)=>{
  let cursor=positionsRef.current[player]
  if(target<=cursor){done();return}
  const step=()=>{cursor=Math.min(target,cursor+1);const next=[...positionsRef.current];next[player]=cursor;updatePositions(next);setEffectCell(cursor);if(cursor<target)window.setTimeout(step,105);else done()}
  step()
 }
 function completeTurn(player:number){
  if(winner!==null)return
  if(mode==='duo'){setTurn(player===0?1:0);setMessage(`Giliran Pemain ${player===0?2:1}. Lempar dadu!`);return}
  if(player===0){setTurn(1);setMessage('Bot sedang menyiapkan langkah...');window.setTimeout(runBotTurn,650)}
  else{setTurn(0);setMessage('Bot selesai. Giliranmu lagi!')}
 }
 function win(player:number){setRolling(false);setAction(null);if(player===0){setMessage('FINISH! Kamu menang!');onWin(120+level*12)}else{setWinner(1);setMessage('Bot mencapai garis finis lebih dulu. Coba lagi!')}}
 function landAt(player:number,square:number,isBot=false){
  if(square>=finish){win(player);return}
  if(ladders[square]){const destination=ladders[square];setEffectCell(square);setMessage(`🪜 Tangga! Bidak naik dari ${square} ke ${destination}.`);window.setTimeout(()=>{const next=[...positionsRef.current];next[player]=destination;updatePositions(next);setEffectCell(destination);if(destination>=finish)win(player);else completeTurn(player)},620);return}
  if(snakes[square]){const destination=snakes[square];if(!isBot){actionResolved.current=false;setAction({tile:square,kind:'shield',title:'TANGKIS ULAR',prompt:'Pilih kategori kata untuk mengaktifkan perisai',word:'كِتَابٌ',options:['فِعْلٌ','حَرْفٌ','اِسْمٌ'],correct:2,fallback:destination});setActionTime(5);setMessage('Kepala ular! Pilih token yang tepat dalam 5 detik untuk menangkisnya.');return}setEffectCell(square);setMessage(`🐍 Ular menggeliat! Bidak bot meluncur ke petak ${destination}.`);window.setTimeout(()=>{const next=[...positionsRef.current];next[player]=destination;updatePositions(next);setEffectCell(destination);completeTurn(player)},820);return}
  const special=actionTiles.find(a=>a.tile===square)
  if(special){
   if(isBot){const next=[...positionsRef.current];if(special.kind==='turbo')next[player]=Math.min(finish,square+2);if(special.kind==='swap'){const temp=next[0];next[0]=next[1];next[1]=temp}if(special.kind==='magnet')next[0]=Math.max(0,next[0]-2);updatePositions(next);setMessage(`Bot mengaktifkan ${special.title.toLowerCase()} secara otomatis.`);if(next[player]>=finish)win(player);else completeTurn(player);return}
   actionResolved.current=false;setAction(special);setActionTime(5);setMessage(`Petak khusus: ${special.title}. Pilih token bahasa Arab dalam 5 detik!`);return
  }
  setMessage(`Petak ${square}. Siap untuk lemparan berikutnya.`);completeTurn(player)
 }
 function runBotTurn(){
  if(!mode||mode!=='solo'||winner!==null)return
  const n=1+Math.floor(Math.random()*6);setDice(n);setRolling(true);setMessage(`🤖 Bot melempar dadu ${n}...`)
  const start=positionsRef.current[1],raw=start+n,target=raw>finish?start:raw
  if(target===start){setRolling(false);completeTurn(1);return}
  moveToken(1,target,()=>{setRolling(false);landAt(1,target,true)})
 }
 const roll=()=>{
  if(!mode||rolling||action||winner!==null)return
  const player=turn,n=1+Math.floor(Math.random()*6);setDice(n);setRolling(true);playFx('dice')
  const start=positionsRef.current[player],raw=start+n,target=raw>finish?start:raw
  window.setTimeout(()=>{if(target===start){setRolling(false);setMessage('Butuh angka yang pas untuk mencapai FINISH.');completeTurn(player);return}moveToken(player,target,()=>{setRolling(false);landAt(player,target)})},280)
 }
 function resolveAction(index:number){
  if(!action||actionResolved.current)return
  actionResolved.current=true
  const currentPlayer=turn,next=[...positionsRef.current]
  if(index===action.correct){
   if(action.kind==='turbo'){next[currentPlayer]=Math.min(finish,next[currentPlayer]+3);setMessage('🚀 Turbo aktif! Maju 3 petak ekstra!');playFx('good')}
   if(action.kind==='swap'){const temp=next[0];next[0]=next[1];next[1]=temp;setMessage('🔁 Posisi kedua bidak berhasil ditukar!');playFx('good')}
   if(action.kind==='magnet'){const rival=currentPlayer===0?1:0;next[rival]=Math.max(0,next[rival]-3);setMessage('🧲 Magnet menarik bidak lawan mundur 3 petak!');playFx('good')}
   if(action.kind==='shield'){setMessage('🛡️ Perisai aktif! Ular berhasil ditangkis.');playFx('good')}
  }else{if(action.kind==='shield'){next[currentPlayer]=action.fallback??Math.max(0,next[currentPlayer]-3);setMessage('🐍 Ular meluncur! Bidak turun ke petak aman, permainan tetap lanjut.')}else setMessage('Tidak apa-apa! Bidak tetap di petak ini dan permainan lanjut.');playFx('bad')}
  updatePositions(next);setAction(null)
  if(next[currentPlayer]>=finish)win(currentPlayer);else if(action.kind==='turbo'&&(ladders[next[currentPlayer]]||snakes[next[currentPlayer]]||actionTiles.some(tile=>tile.tile===next[currentPlayer])))landAt(currentPlayer,next[currentPlayer]);else completeTurn(currentPlayer)
 }
 const reset=()=>{if(actionTimer.current)clearInterval(actionTimer.current);updatePositions([0,0]);setTurn(0);setDice(0);setRolling(false);setAction(null);setActionTime(5);setEffectCell(null);setWinner(null);setMessage('Pilih mode, lalu lempar dadu. Tidak ada kuis di setiap giliran!')}
 useEffect(()=>{
  if(!action)return
  setActionTime(5)
  actionTimer.current=window.setInterval(()=>setActionTime(t=>{if(t<=1){if(actionTimer.current)clearInterval(actionTimer.current);window.setTimeout(()=>resolveAction(-1),0);return 0}return t-1}),1000)
  return()=>{if(actionTimer.current)clearInterval(actionTimer.current)}
 },[action?.tile])
 const activePlayerName=mode==='solo'?(turn===0?'Kamu':'Bot AI'):`Pemain ${turn+1}`
 return <div className="mg-game-stage">
  <GameStageHeading level={level} subtitle={`${size} × ${size} papan hidup • dadu animasi • petak aksi Arab • +20 XP saat finis`}/>
  {!mode?<div className="mg-mode-select"><h3>Pilih mode permainan</h3><button onClick={()=>{setMode('solo');setMessage('Kamu melawan Bot AI. Lempar dadu untuk memulai!')}}><span>🧑‍🚀</span><b>1 Pemain vs Bot</b><small>Bot bergerak otomatis setelah giliranmu</small></button><button onClick={()=>{setMode('duo');setMessage('Pemain 1 memulai. Lempar dadu!')}}><span>👫</span><b>2 Pemain</b><small>Main bergantian di satu perangkat</small></button></div>:winner===1?<FailurePanel title="Bot menang kali ini!" detail="Ayo coba lagi. Manfaatkan petak Turbo, Tukar Posisi, dan Magnet untuk mengejar bot." onRetry={reset}/>:<>
   <div className="mg-snakes-layout"><div className="mg-snakes-board" style={{gridTemplateColumns:`repeat(${size},minmax(0,1fr))`}}>{board.map(n=>{const p1=positions[0]===n||(positions[0]===0&&n===1),p2=mode!==null&&(positions[1]===n||(positions[1]===0&&n===1));const card=actionTiles.find(a=>a.tile===n);return <div key={n} className={`mg-snake-cell ${ladders[n]?'ladder-cell':''} ${snakes[n]?'snake-cell-danger':''} ${card?.kind==='turbo'?'turbo-cell':''} ${card?.kind==='swap'?'swap-cell':''} ${card?.kind==='magnet'?'magnet-cell':''} ${n===finish?'finish-cell':''} ${effectCell===n?'effect-active':''}`}><small>{n}</small>{ladders[n]&&<span>🪜</span>}{snakes[n]&&<span className="snake-wiggle">🐍</span>}{card&&<span className="snake-special-icon">{card.kind==='turbo'?'⚡':card.kind==='swap'?'🔁':'🧲'}</span>}{p1&&<b className="snake-player p1">🔵</b>}{p2&&<b className="snake-player p2">🤖</b>}{n===finish&&<strong>🏁</strong>}</div>})}</div>
    <aside className="mg-game-side"><div className="mg-score-strip"><div><small>FINISH</small><b>{finish}</b></div><div><small>GILIRAN</small><b>{activePlayerName}</b></div><div className={`mg-dice-face ${rolling?'rolling':''}`}>{dice||'🎲'}</div></div><div className="mg-player-progress"><div><span>🔵 {mode==='solo'?'Kamu':'Pemain 1'}</span><b>{positions[0]}/{finish}</b></div><i><em style={{width:`${positions[0]/finish*100}%`}}/></i><div><span>🤖 {mode==='solo'?'Bot AI':'Pemain 2'}</span><b>{positions[1]}/{finish}</b></div><i><em className="purple-fill" style={{width:`${positions[1]/finish*100}%`}}/></i></div><p className="mg-game-instruction">{message}</p>
     {action?<div className="mg-snake-action-card"><div className="mg-snake-action-top"><b>{action.kind==='turbo'?'⚡':action.kind==='swap'?'🔁':action.kind==='shield'?'🛡️':'🧲'} {action.title}</b><strong>{actionTime}s</strong></div><p>{action.prompt}</p><div className="mg-snake-action-word arabic" dir="rtl">{action.word}</div><div className="mg-snake-action-options">{action.options.map((option,i)=><button key={option} onClick={()=>resolveAction(i)}>{option}</button>)}</div><small>Salah atau kehabisan waktu? Bidak tetap lanjut tanpa penalti.</small></div>:<button className="mg-primary mg-roll-button" disabled={rolling||winner!==null||turn===1&&mode==='solo'} onClick={roll}>🎲 {rolling?'Bidak bergerak...':'Lempar dadu'}</button>}
     <div className="mg-mini-rules"><span>⚡ Turbo = +3 langkah</span><span>🔁 Tukar = posisi bertukar</span><span>🧲 Magnet = lawan −3</span><span>🪜 Tangga naik • 🐍 Ular turun</span></div><button className="mg-text-button" onClick={reset}>Mulai ulang</button>
    </aside></div>
  </>}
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

type RunnerState={distance:number;lane:number;lives:number;score:number;combo:number;jumpTicks:number;jumpUsed:number;slideTicks:number;dashTicks:number;finished:boolean}
type RunnerEvent={kind:'gate'|'obstacle'|'coin';lane:number;obstacle?:'low'|'high'|'wall';word?:string;meaning?:string;correctLane?:number}
const runnerGateBank=[
 {word:'كِتَابٌ',meaning:'Buku',wrong:'Pintu'},
 {word:'مَدْرَسَةٌ',meaning:'Sekolah',wrong:'Rumah'},
 {word:'قَلَمٌ',meaning:'Pulpen',wrong:'Jendela'},
 {word:'مَسْجِدٌ',meaning:'Masjid',wrong:'Taman'},
 {word:'طَالِبٌ',meaning:'Murid',wrong:'Guru'},
]
function runnerEvent(step:number,level:number):RunnerEvent|null{
 if(step<=0)return null
 if(step%13===7){const gateIndex=Math.floor(step/13);return {kind:'gate',lane:gateIndex%2===0?0:2,correctLane:gateIndex%2===0?0:2,word:runnerGateBank[(gateIndex+level)%runnerGateBank.length].word,meaning:runnerGateBank[(gateIndex+level)%runnerGateBank.length].meaning}}
 if(step%6===3){const types:RunnerEvent['obstacle'][]=['low','high','wall'];return {kind:'obstacle',lane:(Math.floor(step/6)+level)%3,obstacle:types[Math.floor(step/6)%3]}}
 if(step%4===0)return {kind:'coin',lane:(step+level)%3}
 return null
}
function StickmanGame({level,onWin}:GameProps){
 const finishAt=48+level*2
 const initial:RunnerState={distance:0,lane:1,lives:3,score:0,combo:0,jumpTicks:0,jumpUsed:0,slideTicks:0,dashTicks:0,finished:false}
 const [game,setGame]=useState<RunnerState>(initial)
 const gameRef=useRef<RunnerState>(initial)
 const [failed,setFailed]=useState(false)
 const [shake,setShake]=useState(false)
 const [toast,setToast]=useState('Lari otomatis! Pindah jalur, lompat ganda, slide, atau dash untuk menghindari rintangan.')
 const [musicOn,setMusicOn]=useState(false)
 const update=(next:RunnerState)=>{gameRef.current=next;setGame(next)}
 const lane=(delta:number)=>{const g=gameRef.current;if(failed||g.finished)return;update({...g,lane:Math.max(0,Math.min(2,g.lane+delta))});playFx('click')}
 const jump=()=>{const g=gameRef.current;if(failed||g.finished)return;if(g.jumpTicks===0){update({...g,jumpTicks:4,jumpUsed:1});setToast('DOUBLE JUMP siap! Tekan lompat sekali lagi di udara.')}else if(g.jumpUsed<2){update({...g,jumpTicks:5,jumpUsed:2});setToast('Double jump! ✨');playFx('good')}}
 const slide=()=>{const g=gameRef.current;if(failed||g.finished)return;update({...g,slideTicks:3});setToast('Slide aktif — meluncur di bawah rintangan!');playFx('click')}
 const dash=()=>{const g=gameRef.current;if(failed||g.finished)return;update({...g,dashTicks:2});setToast('DASH! Tembus rintangan di depan!');playFx('dice')}
 const retry=()=>{update({...initial});setFailed(false);setShake(false);setToast('Ayo mulai lagi!')}
 useEffect(()=>{
  if(!musicOn)return
  const AudioCtor=window.AudioContext||(window as typeof window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
  if(!AudioCtor)return
  const context=new AudioCtor(),notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46]
  let note=0
  const playNote=()=>{const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type='triangle';oscillator.frequency.setValueAtTime(notes[note%notes.length],context.currentTime);gain.gain.setValueAtTime(.012,context.currentTime);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.18);oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+.19);note+=1}
  void context.resume();playNote();const musicTimer=window.setInterval(playNote,230)
  return()=>{window.clearInterval(musicTimer);void context.close()}
 },[musicOn])
 useEffect(()=>{
  const timer=window.setInterval(()=>{
   const current=gameRef.current;if(failed||current.finished)return
   const step=current.distance+1;let next:RunnerState={...current,distance:step,jumpTicks:Math.max(0,current.jumpTicks-1),slideTicks:Math.max(0,current.slideTicks-1),dashTicks:Math.max(0,current.dashTicks-1)}
   if(current.jumpTicks===1)next.jumpUsed=0
   const event=runnerEvent(step,level)
   if(event?.kind==='obstacle'&&event.lane===current.lane){const protectedNow=current.dashTicks>0||(event.obstacle==='low'&&current.jumpTicks>0)||(event.obstacle==='high'&&current.slideTicks>0);if(!protectedNow){next.lives=Math.max(0,current.lives-1);next.combo=0;setShake(true);window.setTimeout(()=>setShake(false),260);setToast(event.obstacle==='low'?'Oops! Batu rendah menabrakmu. Lompat untuk melewatinya.':event.obstacle==='high'?'Oops! Rintangan atas mengenai kamu. Gunakan slide.':'Dinding besar! Gunakan dash untuk menembusnya.');playFx('bad')}else{next.score+=15;next.combo+=1;setToast('Nice move! Rintangan berhasil dilewati.');playFx('good')}}
   if(event?.kind==='gate'){if(current.lane===event.correctLane){next.score+=30+Math.min(20,current.combo*3);next.combo+=1;setToast(`Gerbang benar! ${event.word} = ${event.meaning} • combo ×${next.combo}`);playFx('good')}else{next.combo=0;setToast(`Gerbang terlewat. ${event.word} = ${event.meaning}. Combo direset, lari tetap lanjut.`)}}
   if(event?.kind==='coin'&&event.lane===current.lane){next.score+=10;setToast('🪙 Koin didapat! +10 skor.');playFx('click')}
   if(next.distance>=finishAt){next.finished=true;update(next);window.clearInterval(timer);onWin(next.score+100+level*10);return}
   update(next);if(next.lives<=0){setFailed(true);window.clearInterval(timer)}
  },Math.max(155,245-level*4))
  return()=>window.clearInterval(timer)
 },[failed,finishAt,level,onWin])
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();jump()}else if(e.code==='ArrowLeft'||e.code==='KeyA'){e.preventDefault();lane(-1)}else if(e.code==='ArrowRight'||e.code==='KeyD'){e.preventDefault();lane(1)}else if(e.code==='ArrowDown'||e.code==='KeyS'){e.preventDefault();slide()}else if(e.code==='ShiftLeft'||e.code==='ShiftRight'){e.preventDefault();dash()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)})
 const preview=[game.distance+1,game.distance+2,game.distance+3].map(step=>({step,event:runnerEvent(step,level)})).filter(x=>x.event)
 const nextGate=Array.from({length:3},(_,i)=>game.distance+1+i).map(step=>({step,event:runnerEvent(step,level)})).find(x=>x.event?.kind==='gate')
 const progress=Math.min(100,game.distance/finishAt*100)
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="Endless runner • ← → pindah jalur • Spasi lompat ganda • ↓ slide • Shift dash"/>
  {failed?<FailurePanel title="Nyawa habis!" detail={`Kamu berlari sejauh ${game.distance} meter dan mengumpulkan ${game.score} skor. Atur refleks untuk melewati rintangan berikutnya.`} onRetry={retry}/>:<>
   <div className="mg-runner-stats"><StatChip label="JARAK" value={`${game.distance}/${finishAt}`} icon="🏁"/><StatChip label="NYAWA" value={'❤️'.repeat(game.lives)} icon=""/><StatChip label="SKOR" value={String(game.score)} icon="⭐"/><StatChip label="COMBO" value={`×${game.combo}`} icon="🔥"/></div>
   <div className={`mg-runner-world-v2 ${shake?'camera-shake':''}`}>
    <div className="mg-runner-sky-v2"><span>☁️</span><span>🌤️</span><span>☁️</span><b>STICKMAN DASH</b><button onClick={()=>setMusicOn(v=>!v)}>{musicOn?'♫ Musik ON':'♫ Musik OFF'}</button></div>
    {nextGate?.event&&<div className="mg-runner-gate-hint"><small>GERBANG BERIKUTNYA • JALUR {nextGate.event.correctLane===0?'KIRI':'KANAN'}</small><b className="arabic" dir="rtl">{nextGate.event.word}</b><span>Pilih jalur yang berarti “{nextGate.event.meaning}”</span><div><em>← {nextGate.event.correctLane===0?nextGate.event.meaning:runnerGateBank.find(w=>w.word===nextGate.event?.word)?.wrong}</em><em>{nextGate.event.correctLane===2?nextGate.event.meaning:runnerGateBank.find(w=>w.word===nextGate.event?.word)?.wrong} →</em></div></div>}
    <div className="mg-runner-lanes-v2">{[0,1,2].map(l=>{const markers=preview.filter(p=>p.event?.lane===l);return <div key={l} className={`mg-runner-lane ${game.lane===l?'active-lane':''}`}><small>{l===0?'KIRI':l===1?'TENGAH':'KANAN'}</small><div className="mg-runner-markers">{markers.map(m=><span key={m.step} className={`runner-marker-v2 ${m.event?.kind==='gate'?'gate':m.event?.kind==='coin'?'coin':m.event?.obstacle||''}`}>{m.event?.kind==='gate'?'🚪':m.event?.kind==='coin'?'🪙':m.event?.obstacle==='low'?'🪨':m.event?.obstacle==='high'?'🪵':'🧱'}</span>)}</div>{game.lane===l&&<div className={`mg-runner-player-v2 ${game.jumpTicks?'airborne':''} ${game.slideTicks?'sliding':''} ${game.dashTicks?'dashing':''}`}>🏃‍♂️</div>}</div>})}</div>
    <div className="mg-runner-ground"><i style={{width:`${progress}%`}}/></div>
    <div className="mg-runner-state-tags">{game.jumpTicks>0&&<span>⬆️ JUMP</span>}{game.slideTicks>0&&<span>↘ SLIDE</span>}{game.dashTicks>0&&<span>⚡ DASH</span>}</div>
   </div>
   <div className="mg-runner-controls-v2"><button onClick={()=>lane(-1)} disabled={game.lane===0}>← Kiri</button><button className="jump" onClick={jump}>⬆ Lompat / Double</button><button onClick={slide}>↘ Slide</button><button className="dash" onClick={dash}>⚡ Dash</button><button onClick={()=>lane(1)} disabled={game.lane===2}>Kanan →</button></div>
   <div className="mg-toast">{toast}</div><div className="mg-runner-progress-label"><span>FINISH LINE</span><b>{Math.round(progress)}%</b></div>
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
const blockLabels=['اِسْم','فِعْل','حَرْف','مُفْرَدَات','نَعْتٌ','خَبَرٌ']
function BlockBlastGame({level,onWin}:GameProps){
 const [board,setBoard]=useState<(BlockCell|null)[]>(()=>Array(64).fill(null))
 const [rack,setRack]=useState<Shape[]>(()=>shuffle(blockShapes).slice(0,3))
 const [used,setUsed]=useState<boolean[]>([false,false,false])
 const [selected,setSelected]=useState<number|null>(0)
 const [turns,setTurns]=useState(0)
 const [score,setScore]=useState(0)
 const [combo,setCombo]=useState(0)
 const [bestCombo,setBestCombo]=useState(0)
 const [bombCharges,setBombCharges]=useState(0)
 const [rainbowCharges,setRainbowCharges]=useState(0)
 const [powerMode,setPowerMode]=useState<'bomb'|'rainbow'|null>(null)
 const [lineFlash,setLineFlash]=useState(false)
 const [clearingCells,setClearingCells]=useState<number[]>([])
 const [toast,setToast]=useState('Pilih blok, lalu tarik ke grid atau pilih petak tujuan. Penuhi baris/kolom untuk clear!')
 const [failed,setFailed]=useState(false)
 const target=500+level*90
 const clearCells=(grid:(BlockCell|null)[],indices:number[])=>{const next=[...grid];indices.forEach(i=>{next[i]=null});return next}
 const hasAnyFit=(grid:(BlockCell|null)[],shape:Shape)=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(shape.cells.every(([dr,dc])=>r+dr<8&&c+dc<8&&grid[(r+dr)*8+c+dc]===null))return true;return false}
 const usePower=(index:number)=>{
  if(!powerMode)return false
  const row=Math.floor(index/8),col=index%8;let affected:number[]=[]
  if(powerMode==='bomb'){for(let r=Math.max(0,row-1);r<=Math.min(7,row+1);r++)for(let c=Math.max(0,col-1);c<=Math.min(7,col+1);c++)affected.push(r*8+c);setBombCharges(v=>Math.max(0,v-1));const nextScore=score+45;setScore(nextScore);setToast('💣 BOOM! Area 3 × 3 dibersihkan.');if(nextScore>=target)onWin(nextScore)}
  else{affected=[...Array.from({length:8},(_,c)=>row*8+c),...Array.from({length:8},(_,r)=>r*8+col)];setRainbowCharges(v=>Math.max(0,v-1));const nextScore=score+100;setScore(nextScore);setToast('🌈 RAINBOW LINE! Baris dan kolom langsung bersih.');if(nextScore>=target)onWin(nextScore)}
  const unique=Array.from(new Set(affected));setClearingCells(unique);setLineFlash(true);window.setTimeout(()=>{setBoard(old=>clearCells(old,unique));setClearingCells([]);setLineFlash(false)},340);setPowerMode(null);playFx('good');return true
 }
 const place=(index:number,pieceIndex:number|null=selected)=>{
  if(lineFlash)return
  if(powerMode){usePower(index);return}
  if(pieceIndex===null||used[pieceIndex]||failed)return
  const shape=rack[pieceIndex];if(!shape)return
  const row=Math.floor(index/8),col=index%8,coords=shape.cells.map(([r,c])=>[row+r,col+c] as [number,number])
  if(coords.some(([r,c])=>r<0||r>=8||c<0||c>=8||board[r*8+c]!==null)){setToast('Blok tidak muat di posisi ini. Coba area lain.');playFx('bad');return}
  const label=blockLabels[Math.floor(turns/2)%blockLabels.length]
  const next=[...board];coords.forEach(([r,c],i)=>{const tagged=i===0;next[r*8+c]={tone:(turns+i)%5,label:tagged?label:undefined,mission:tagged}})
  const fullRows=Array.from({length:8},(_,r)=>r).filter(r=>next.slice(r*8,r*8+8).every(Boolean))
  const fullCols=Array.from({length:8},(_,c)=>c).filter(c=>Array.from({length:8},(_,r)=>next[r*8+c]).every(Boolean))
  const lines=fullRows.length+fullCols.length
  const clearSet=new Set<number>()
  fullRows.forEach(r=>Array.from({length:8},(_,c)=>clearSet.add(r*8+c)))
  fullCols.forEach(c=>Array.from({length:8},(_,r)=>clearSet.add(r*8+c)))
  let labelBonus=0,bombGain=0,rainbowGain=0
  if(lines){const counts=new Map<string,number>();clearSet.forEach(i=>{const tag=next[i]?.label;if(tag)counts.set(tag,(counts.get(tag)||0)+1)});const maxSame=Math.max(0,...counts.values());if(maxSame>=2){labelBonus=150+maxSame*25;bombGain=1;if(maxSame>=3)rainbowGain=1}}
  const cleared=clearCells(next,[...clearSet]);if(lines){setClearingCells([...clearSet]);setLineFlash(true);window.setTimeout(()=>{setBoard(cleared);setClearingCells([]);setLineFlash(false)},360)}else setBoard(next);setTurns(v=>v+1)
  const nextCombo=lines?combo+1:0;setCombo(nextCombo);setBestCombo(v=>Math.max(v,nextCombo));setBombCharges(v=>v+bombGain);setRainbowCharges(v=>v+rainbowGain)
  const gained=lines?lines*100+Math.max(0,lines-1)*50+Math.max(0,nextCombo-1)*35+labelBonus:0
  const nextScore=score+gained;setScore(nextScore)
  if(lines){playFx('good');setToast(`CLEAR ${lines} LINE${lines>1?'S':''}! ${labelBonus?`Label Arab cocok +${labelBonus} bonus dan power-up terbuka!`:`Combo ×${nextCombo} • +${gained} skor.`}`)}else{setToast('Blok menempel! Cari susunan yang bisa membersihkan baris atau kolom.');if(combo>0)setCombo(0)}
  const nextUsed=[...used];nextUsed[pieceIndex]=true
  if(nextUsed.every(Boolean)){setRack(shuffle(blockShapes).slice(0,3));setUsed([false,false,false]);setSelected(0)}else{setUsed(nextUsed);setSelected(nextUsed.findIndex(v=>!v))}
  if(nextScore>=target){onWin(nextScore);return}
 }
 useEffect(()=>{if(turns>4&&!powerMode&&!lineFlash&&bombCharges===0&&rainbowCharges===0){const available=rack.filter((_,i)=>!used[i]);if(available.length&&available.every(shape=>!hasAnyFit(board,shape)))setFailed(true)}},[board,rack,used,turns,powerMode,bombCharges,rainbowCharges,lineFlash])
 const retry=()=>{setBoard(Array(64).fill(null));setRack(shuffle(blockShapes).slice(0,3));setUsed([false,false,false]);setSelected(0);setTurns(0);setScore(0);setCombo(0);setBestCombo(0);setBombCharges(0);setRainbowCharges(0);setPowerMode(null);setLineFlash(false);setClearingCells([]);setToast('Pilih blok untuk memulai lagi.');setFailed(false)}
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle={`Puzzle grid 8 × 8 • target ${target} skor • drag, snap, clear line, dan combo`} />
  {failed?<FailurePanel title="Tidak ada ruang untuk blok!" detail={`Skor akhir ${score}. Susun blok lebih efisien dan gunakan power-up untuk membuka ruang.`} onRetry={retry}/>:<>
   <div className="mg-block-stats"><StatChip label="SKOR" value={`${score}/${target}`} icon="⭐"/><StatChip label="COMBO" value={`×${combo}`} icon="🔥"/><StatChip label="GILIRAN" value={String(turns+1)} icon="🧱"/></div>
   <div className="mg-blast-layout"><div className={`mg-blast-board ${lineFlash?'clearing':''} ${powerMode?'power-target':''}`}>{board.map((cell,i)=><button key={i} className={`mg-blast-cell ${cell?'filled tone-'+cell.tone:''} ${cell?.mission?'mission-block':''} ${clearingCells.includes(i)?'clear-pop':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const picked=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(picked)&&picked>=0&&picked<3)place(i,picked);else place(i)}} onClick={()=>place(i)} aria-label={`Baris ${Math.floor(i/8)+1}, kolom ${i%8+1}${cell?.label?`, ${cell.label}`:''}`}>{cell?.label||''}</button>)}</div>
    <aside className="mg-game-side"><p className="mg-game-instruction">{toast}</p><div className="mg-blast-powerups"><button className={powerMode==='bomb'?'active':''} disabled={bombCharges<=0} onClick={()=>setPowerMode(powerMode==='bomb'?null:'bomb')}>💣 Bomb <b>×{bombCharges}</b></button><button className={powerMode==='rainbow'?'active':''} disabled={rainbowCharges<=0} onClick={()=>setPowerMode(powerMode==='rainbow'?null:'rainbow')}>🌈 Rainbow <b>×{rainbowCharges}</b></button></div><b className="mg-side-label">TARIK BLOK KE PAPAN</b><div className="mg-shape-rack">{rack.map((shape,i)=><button key={`${shape.name}-${i}`} draggable={!used[i]} onDragStart={e=>{setSelected(i);e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'}} disabled={used[i]} className={`mg-shape-choice ${selected===i?'active':''} ${used[i]?'used':''}`} onClick={()=>setSelected(i)}><span className="mg-shape-preview">{shape.cells.map(([r,c],j)=><i key={j} style={{gridRow:r+1,gridColumn:c+1}}/>)}</span><small>{shape.name}</small></button>)}</div><div className="mg-blast-hint">🔤 Blok berlabel Arab: samakan label pada garis yang dihancurkan untuk membuka Bomb atau Rainbow.</div><div className="mg-card-track"><i style={{width:`${Math.min(100,score/target*100)}%`}}/></div></aside></div>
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
function ObbyGame({level,onWin}:GameProps){
 const length=18+Math.floor(level/2)
 const branchSteps=useMemo(()=>Array.from({length:Math.floor(length/5)},(_,i)=>3+i*5).filter(n=>n<length),[length])
 const gaps=useMemo(()=>Array.from({length:Math.min(5,2+Math.floor(level/5))},(_,i)=>6+i*5).filter(n=>n<length&&!branchSteps.includes(n)),[level,length,branchSteps])
 const bouncePads=useMemo(()=>Array.from({length:Math.floor(length/6)},(_,i)=>5+i*6).filter(n=>n<length&&!branchSteps.includes(n)&&!gaps.includes(n)),[length,branchSteps,gaps])
 const movingSteps=useMemo(()=>Array.from({length:Math.floor(length/6)},(_,i)=>4+i*6).filter(n=>n<length&&!branchSteps.includes(n)),[length,branchSteps])
 const [position,setPosition]=useState(0)
 const [checkpoint,setCheckpoint]=useState(0)
 const [lives,setLives]=useState(3)
 const [jumpReady,setJumpReady]=useState(false)
 const [activeBranch,setActiveBranch]=useState<number|null>(null)
 const [failed,setFailed]=useState(false)
 const [shake,setShake]=useState(false)
 const [wrongChoice,setWrongChoice]=useState<'left'|'right'|null>(null)
 const [toast,setToast]=useState('Lompat melewati jurang, injak bounce pad, dan pilih platform yang tepat di jembatan bercabang.')
 const challenge=activeBranch!==null?obbyBank[(activeBranch+level)%obbyBank.length]:null
 const land=(step:number)=>{const boosted=bouncePads.includes(step)?Math.min(length,step+2):step;setPosition(boosted);setJumpReady(false);if(step>0&&step%5===0)setCheckpoint(step);if(bouncePads.includes(step)){setToast('BOUNCE PAD! Melompat jauh dua platform!');playFx('good')}else if(movingSteps.includes(step)){setToast('Moving platform berhasil diinjak. Terus bergerak!');playFx('click')}else setToast(`Mendarat di platform ${boosted}. Lanjutkan parkour!`);if(boosted>=length)onWin(160+level*15)}
 const fall=()=>{const nextLives=lives-1;setLives(nextLives);setPosition(checkpoint);setJumpReady(false);setActiveBranch(null);setShake(true);window.setTimeout(()=>setShake(false),420);setToast(`Ups, jatuh! Kembali ke checkpoint ${checkpoint}. Coba lagi!`);playFx('bad');if(nextLives<=0)setFailed(true)}
 const advance=()=>{if(failed||activeBranch!==null||position>=length)return;const next=position+1;if(gaps.includes(next)&&!jumpReady){fall();return}if(branchSteps.includes(next)){setActiveBranch(next);setToast('Jembatan bercabang! Pilih platform dengan arti atau kategori yang tepat.');return}land(next)}
 const choosePlatform=(choice:'left'|'right')=>{if(activeBranch===null||!challenge||wrongChoice)return;const correctSide=(activeBranch+level)%2===0?'left':'right';const correct=choice===correctSide;if(correct){const step=activeBranch;setActiveBranch(null);setToast('Platform benar! Jembatan terbuka.');playFx('good');land(step)}else{setWrongChoice(choice);setToast('Platform rapuh! Bidang mulai runtuh...');playFx('bad');window.setTimeout(()=>{setWrongChoice(null);fall()},360)}}
 const jump=()=>{if(failed)return;setJumpReady(true);setToast('Lompatan siap! Sekarang maju untuk melewati celah.');playFx('click')}
 const retry=()=>{setPosition(0);setCheckpoint(0);setLives(3);setJumpReady(false);setActiveBranch(null);setFailed(false);setShake(false);setWrongChoice(null);setToast('Mulai lagi dari garis start!')}
 const visibleStart=Math.max(0,position-3),visibleEnd=Math.min(length,position+7)
 return <div className="mg-game-stage"><GameStageHeading level={level} subtitle="Parkour platform • lompat • moving platform • bounce pad • checkpoint bendera"/>
  {failed?<FailurePanel title="Nyawa habis di lintasan!" detail="Kamu bisa mencoba lagi dari awal. Perhatikan celah dan pilih platform yang tepat di jembatan bercabang." onRetry={retry}/>:<>
   <div className="mg-obby-stats"><StatChip label="POSISI" value={`${position}/${length}`} icon="🏁"/><StatChip label="CHECKPOINT" value={String(checkpoint)} icon="🚩"/><StatChip label="NYAWA" value={'❤️'.repeat(lives)} icon=""/></div>
   <div className={`mg-obby-world-v2 ${shake?'obby-shake':''}`}><div className="mg-obby-skyline"><span>☁️</span><span>☁️</span><b>OBBY QUEST</b><span>🌤️</span></div><div className="mg-obby-track-v2">{Array.from({length:visibleEnd-visibleStart+1},(_,i)=>visibleStart+i).map(n=><div key={n} className={`mg-obby-platform-v2 ${n===position?'occupied':''} ${gaps.includes(n)?'gap':''} ${bouncePads.includes(n)?'bounce':''} ${movingSteps.includes(n)?'moving':''} ${branchSteps.includes(n)?'branch':''} ${n>0&&n%5===0?'checkpoint':''} ${n<position?'passed':''}`}><small>{n===0?'START':n===length?'FINISH':n%5===0?'CHECK':`P${n}`}</small><span>{n===position?'🧍':n===length?'🏆':gaps.includes(n)?'🕳️':bouncePads.includes(n)?'⬆️':movingSteps.includes(n)?'🟪':branchSteps.includes(n)?'↔️':'🟦'}</span>{n===position&&<em>YOU</em>}</div>)}</div>
    {activeBranch!==null&&challenge&&<div className="mg-obby-bridge-choice"><div><small>JEMBATAN BERCABANG • PLATFORM {activeBranch}</small><b className="arabic" dir="rtl">{challenge.word}</b><span>{challenge.prompt}</span></div><div className="mg-obby-choice-platforms"><button className={wrongChoice==='left'?'wrong-platform':''} onClick={()=>choosePlatform('left')}><small>PLATFORM KIRI</small><b>{(activeBranch+level)%2===0?challenge.correct:challenge.wrong}</b><span>↖</span></button><button className={wrongChoice==='right'?'wrong-platform':''} onClick={()=>choosePlatform('right')}><small>PLATFORM KANAN</small><b>{(activeBranch+level)%2===0?challenge.wrong:challenge.correct}</b><span>↗</span></button></div></div>}
   </div>
   <div className="mg-obby-controls-v2"><button className={jumpReady?'ready':''} onClick={jump}>⬆️ {jumpReady?'Lompatan siap':'Lompat'}</button><button className="mg-primary" onClick={advance} disabled={activeBranch!==null||position>=length}>Maju / Lompat platform <ArrowRight size={15}/></button></div>
   <p className="mg-game-instruction">{toast}</p>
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
