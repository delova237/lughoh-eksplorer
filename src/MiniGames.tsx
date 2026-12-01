import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Blocks, BookOpen, Check, Compass, Crown, Dice5, Footprints, Gamepad2, Grid3X3, Map, RotateCcw, Search, Sparkles, Star, Trophy, Volume2 } from 'lucide-react'
import { scrambleLevels } from './data'

type Props={onReward:(points:number)=>void;mascot:ReactNode}
type Challenge={prompt:string;arabic:string;options:string[];answer:number;why:string}
const challenges:Challenge[]=[
 {prompt:"Apa arti الْمَدْرَسَةُ?",arabic:"الْمَدْرَسَةُ",options:["Sekolah","Rumah","Perpustakaan","Pasar"],answer:0,why:"الْمَدْرَسَةُ berarti sekolah."},
 {prompt:"Kata yang berarti 'guru' adalah ...",arabic:"مَنْ هُوَ الْمُعَلِّمُ؟",options:["طَبِيبٌ","مُعَلِّمٌ","طَالِبٌ","مُهَنْدِسٌ"],answer:1,why:"مُعَلِّمٌ berarti guru."},
 {prompt:"Apa arti الْكِتَابُ الْجَدِيدُ?",arabic:"الْكِتَابُ الْجَدِيدُ",options:["Buku baru","Rumah besar","Pintu sekolah","Murid rajin"],answer:0,why:"الْكِتَابُ berarti buku dan الْجَدِيدُ berarti baru."},
 {prompt:"Manakah fi'il madhi?",arabic:"اخْتَرِ الْفِعْلَ الْمَاضِيَ",options:["يَكْتُبُ","اُكْتُبْ","كَتَبَ","كِتَابٌ"],answer:2,why:"كَتَبَ adalah fi'il madhi: telah menulis."},
 {prompt:"Apa arti أَمَامَ الْبَيْتِ?",arabic:"أَمَامَ الْبَيْتِ",options:["Di belakang rumah","Di depan rumah","Di dalam rumah","Di atas rumah"],answer:1,why:"أَمَامَ berarti di depan."},
 {prompt:"Pilih bentuk jamak dari طَالِبٌ.",arabic:"طَالِبٌ",options:["طَالِبَةٌ","طَالِبَانِ","طُلَّابٌ","طَالِبًا"],answer:2,why:"طُلَّابٌ merupakan bentuk jamak dari طَالِبٌ."},
 {prompt:"Apa arti نَافِذَةٌ?",arabic:"نَافِذَةٌ",options:["Jendela","Pintu","Kursi","Meja"],answer:0,why:"نَافِذَةٌ berarti jendela."},
 {prompt:"Manakah kata sifat yang berarti 'besar'?",arabic:"اخْتَرِ الصِّفَةَ",options:["صَغِيرٌ","جَمِيلٌ","كَبِيرٌ","قَرِيبٌ"],answer:2,why:"كَبِيرٌ berarti besar."}
]
const pairs=[
 {ar:"كِتَابٌ",id:"Buku"},{ar:"قَلَمٌ",id:"Pulpen"},{ar:"مَدْرَسَةٌ",id:"Sekolah"},{ar:"مُعَلِّمٌ",id:"Guru"}
]
const games=[
 {id:"snakes",name:"Ular Tangga Arab",tag:"BOARD ADVENTURE",emoji:"🐍",desc:"Lempar dadu, naik tangga, hindari ular, dan jawab tantangan mufrodat.",color:"mint"},
 {id:"map",name:"Explorer Map",tag:"TREASURE MAP",emoji:"🗺️",desc:"Jelajahi petak peta, temukan peti harta, dan pecahkan teka-teki Arab.",color:"blue"},
 {id:"match",name:"Word Match",tag:"PAIR THE WORDS",emoji:"🧩",desc:"Pasangkan mufrodat Arab dengan arti bahasa Indonesianya.",color:"lavender"},
 {id:"stickman",name:"Stickman Dash",tag:"PARTY CHALLENGE",emoji:"🏃",desc:"Lompati rintangan dan lewati checkpoint dengan menjawab soal.",color:"coral"},
 {id:"blast",name:"Block Blast",tag:"BLOCK PUZZLE",emoji:"🟦",desc:"Buka blok-blok warna dengan menyelesaikan misi bahasa Arab.",color:"yellow"},
 {id:"world",name:"Block World",tag:"BUILD & EXPLORE",emoji:"🌳",desc:"Bangun dunia mini, kumpulkan bahan, dan kenali kosakata setiap lokasi.",color:"green"},
 {id:"obby",name:"Obby Quest",tag:"OBSTACLE COURSE",emoji:"🌈",desc:"Susuri jalur rintangan dan buka gerbang dengan jawaban yang tepat.",color:"pink"},
 {id:"memory",name:"Memory Cards",tag:"MEMORY MATCH",emoji:"🃏",desc:"Buka kartu dan temukan pasangan kata Arab dengan artinya.",color:"lavender"},
 {id:"hunt",name:"Word Hunt",tag:"HIDDEN TREASURE",emoji:"🔎",desc:"Cari peti kata tersembunyi, lalu pilih makna mufrodat yang benar.",color:"mint"},
 {id:"builder",name:"Sentence Builder",tag:"BUILD A SENTENCE",emoji:"✍️",desc:"Susun potongan kata menjadi kalimat Arab yang benar.",color:"blue"}
]
const memoryCards=[
 {id:0,pair:0,label:"كِتَابٌ",sub:""},{id:1,pair:0,label:"Buku",sub:""},{id:2,pair:1,label:"قَلَمٌ",sub:""},{id:3,pair:1,label:"Pulpen",sub:""},
 {id:4,pair:2,label:"مَدْرَسَةٌ",sub:""},{id:5,pair:2,label:"Sekolah",sub:""},{id:6,pair:3,label:"مُعَلِّمٌ",sub:""},{id:7,pair:3,label:"Guru",sub:""}
]
export default function MiniGames({onReward,mascot}:Props){
 const [active,setActive]=useState<string|null>(null)
 const [step,setStep]=useState(0)
 const [feedback,setFeedback]=useState("")
 const [dice,setDice]=useState(0)
 const [position,setPosition]=useState(0)
 const [pending,setPending]=useState(0)
 const [opened,setOpened]=useState<number[]>([])
 const [matched,setMatched]=useState<number[]>([])
 const [pairPick,setPairPick]=useState<number|null>(null)
 const [flipped,setFlipped]=useState<number[]>([])
 const [memoryDone,setMemoryDone]=useState<number[]>([])
 const [blocks,setBlocks]=useState<number[]>([])
 const [selectedTile,setSelectedTile]=useState<number>(0)
 const [wordPick,setWordPick]=useState<string[]>([])
 const [builderLevel,setBuilderLevel]=useState(0)
 const [rewarded,setRewarded]=useState<string[]>([])
 const challenge=challenges[step%challenges.length]
 const selectedGame=games.find(g=>g.id===active)
 const complete=(id:string)=>{setFeedback("Misi selesai! Kamu hebat! 🎉");if(!rewarded.includes(id)){setRewarded(v=>[...v,id]);onReward(20)}}
 const reset=(id:string)=>{setActive(id);setStep(0);setFeedback("");setDice(0);setPosition(0);setPending(0);setOpened([]);setMatched([]);setPairPick(null);setFlipped([]);setMemoryDone([]);setBlocks([]);setSelectedTile(0);setWordPick([]);setBuilderLevel(0)}
 const back=()=>{setActive(null);setFeedback("")}
 const answerChallenge=(idx:number,success:()=>void)=>{if(idx===challenge.answer){setFeedback("Benar! "+challenge.why);success()}else setFeedback("Belum tepat. "+challenge.why+" Coba pahami petunjuknya, lalu ulangi tantangan ini.")}
 const challengePanel=(label:string,success:()=>void)=><div className="mg-question"><span className="mg-kicker">{label}</span><p>{challenge.prompt}</p><div className="mg-arabic" dir="rtl">{challenge.arabic}</div><div className="mg-options">{challenge.options.map((o,i)=><button key={i} onClick={()=>answerChallenge(i,success)}>{String.fromCharCode(65+i)}. {o}</button>)}</div>{feedback&&<div className="mg-feedback">{feedback}</div>}</div>
 const finishStep=(limit:number,after?:()=>void)=>{const next=step+1;if(next>=limit){complete(active||"");after?.()}else{setStep(next);setFeedback("");after?.()}}
 const renderActive=()=>{
  if(!active)return null
  if(active==="snakes")return <div className="mg-play-layout"><div className="mg-board snakes-board">{Array.from({length:25},(_,i)=>{const n=25-i;return <div className={`snake-cell ${position===n?'player':''} ${[4,9,15,21].includes(n)?'ladder':''} ${[7,13,19,24].includes(n)?'snake':''}`} key={n}><small>{n}</small>{position===n&&<b>🧑‍🚀</b>}{[4,9,15,21].includes(n)&&<i>🪜</i>}{[7,13,19,24].includes(n)&&<i>🐍</i>}</div>})}</div><div className="mg-side"><div className="mg-game-score"><span>POSISI</span><b>{position}/25</b><span className="mg-dice">{dice?`🎲 ${dice}`:"🎲 ?"}</span></div><p>Lempar dadu. Setiap langkah membuka tantangan bahasa Arab.</p>{pending===0&&feedback&&<div className="mg-feedback">{feedback}</div>}<button className="mg-primary" onClick={()=>{const d=1+Math.floor(Math.random()*6);setDice(d);setPending(d);setFeedback("Dadu menunjukkan "+d+". Jawab soal untuk bergerak!")}}>Lempar dadu 🎲</button>{pending>0&&challengePanel("JAWAB UNTUK MELANGKAH",()=>{const next=Math.min(25,position+pending);const ladder:Record<number,number>={4:9,9:17,15:22};const snake:Record<number,number>={7:3,13:6,19:11,24:16};const landed=ladder[next]||snake[next]||next;setPosition(landed);setPending(0);if(landed>=25)complete("snakes");else{setStep(v=>v+1);setFeedback(landed>next?"Naik tangga! Kamu maju lebih jauh.":landed<next?"Ups, terkena ular. Tetap semangat!":"Langkah aman. Lempar dadu lagi!")}})}</div></div>
  if(active==="map")return <div className="mg-play-layout"><div className="mg-map-board">{Array.from({length:16},(_,i)=><button key={i} className={`map-tile ${opened.includes(i)?'opened':''}`} onClick={()=>{if(!opened.includes(i)&&opened.length<8){setOpened(v=>[...v,i]);setStep(i%challenges.length);setFeedback("Peti ditemukan! Jawab teka-tekinya.")}}}>{opened.includes(i)?"💎":i===0?"🏕️":i===15?"🏁":"🌿"}</button>)}</div><div className="mg-side"><div className="mg-game-score"><span>PETI DITEMUKAN</span><b>{opened.length}/8</b></div><p>Jelajahi petak hutan. Beberapa petak menyimpan peti kosakata.</p>{opened.length>0&&challengePanel("HARTA KOSAKATA",()=>{setMatched(v=>v.includes(step)?v:[...v,step]);if(matched.length>=7)complete("map");setFeedback("Tepat! Peti berhasil dibuka. ✨")})}</div></div>
  if(active==="match")return <div className="mg-match-layout"><div className="mg-match-column"><h4>مُفْرَدَاتٌ</h4>{pairs.map((p,i)=><button key={i} className={`mg-match-word ${pairPick===i?'picked':''} ${matched.includes(i)?'matched':''}`} disabled={matched.includes(i)} onClick={()=>setPairPick(i)}>{p.ar}</button>)}</div><div className="mg-match-column"><h4>ARTI KATA</h4>{[2,0,3,1].map(i=><button key={i} className={`mg-match-word ${matched.includes(i)?'matched':''}`} disabled={matched.includes(i)} onClick={()=>{if(pairPick===null)return;if(pairPick===i){setMatched(v=>[...v,i]);setFeedback("Pasangan tepat!");if(matched.length===3)complete("match")}else setFeedback("Belum cocok. Coba cari pasangan yang sesuai.");setPairPick(null)}}>{pairs[i].id}</button>)}</div><div className="mg-match-status">Pasangan ditemukan: {matched.length}/4 {feedback}</div></div>
  if(active==="stickman"||active==="obby")return <div className="mg-runner"><div className="mg-runner-track">{Array.from({length:6},(_,i)=><div className={`runner-point ${i<=step?'passed':''}`} key={i}><span>{i===step?"🏃":i===5?"🏁":"🧱"}</span><small>CP {i+1}</small></div>)}</div><div className="mg-runner-banner"><div className="runner-avatar">{active==="stickman"?"🏃‍♂️":"🧍"}</div><div><b>{active==="stickman"?"Stickman Party Dash":"Obby Quest"}</b><p>{active==="stickman"?"Lewati rintangan dan kumpulkan bintang.":"Lompati platform untuk mencapai gerbang akhir."}</p></div></div>{challengePanel("CHECKPOINT "+(step+1),()=>finishStep(6))}</div>
  if(active==="blast"||active==="world")return <div className="mg-play-layout"><div className={`mg-block-grid ${active==="world"?'world-grid':''}`}>{Array.from({length:25},(_,i)=><button key={i} className={`block-tile ${blocks.includes(i)?'collected':''} ${active==='world'&&i%5===0?'tree-tile':''}`} onClick={()=>{if(!blocks.includes(i)){setSelectedTile(i);setStep(i%challenges.length);setFeedback("Blok dipilih. Jawab tantangan untuk membuka!")}}}>{blocks.includes(i)?"✨":active==="world"?["🌳","🪨","🌼","🟩","💧"][i%5]:["🟦","🟪","🟨","🟩"][i%4]}</button>)}</div><div className="mg-side"><div className="mg-game-score"><span>{active==="world"?"BAHAN TERKUMPUL":"BLOK TERBUKA"}</span><b>{blocks.length}/8</b></div><p>{active==="world"?"Kumpulkan bahan untuk membangun dunia mini.":"Buka blok dengan menyelesaikan tantangan mufrodat."}</p>{challengePanel(active==="world"?"BUILD & LEARN":"CLEAR THE BLOCK",()=>{const cell=selectedTile;setBlocks(v=>v.includes(cell)?v:[...v,cell]);if(blocks.length>=7)complete(active);else setFeedback("Blok berhasil dibuka! 🎉")})}</div></div>
  if(active==="memory")return <div className="mg-memory-wrap"><p>Buka dua kartu untuk menemukan kata Arab dan artinya.</p><div className="mg-memory-grid">{memoryCards.map(card=><button key={card.id} className={`memory-card ${flipped.includes(card.id)||memoryDone.includes(card.pair)?'revealed':''} ${memoryDone.includes(card.pair)?'paired':''}`} onClick={()=>{if(memoryDone.includes(card.pair)||flipped.includes(card.id)||flipped.length>=2)return;const next=[...flipped,card.id];setFlipped(next);if(next.length===2){const a=memoryCards[next[0]],b=memoryCards[next[1]];if(a.pair===b.pair){setMemoryDone(v=>v.includes(a.pair)?v:[...v,a.pair]);setFlipped([]);setFeedback("Pasangan ditemukan!");if(memoryDone.length===3)complete("memory")}else setTimeout(()=>setFlipped([]),800)}}}>{flipped.includes(card.id)||memoryDone.includes(card.pair)?<><b>{card.label}</b><small>{card.pair%2===0?"مفردات":"Mufrodat"}</small></>:<span>✦</span>}</button>)}</div><div className="mg-match-status">Pasangan benar: {memoryDone.length}/4 {feedback}</div></div>
  if(active==="hunt")return <div className="mg-play-layout"><div className="mg-treasure-grid">{Array.from({length:12},(_,i)=><button key={i} className={opened.includes(i)?'opened':''} onClick={()=>{if(!opened.includes(i)&&opened.length<5){setOpened(v=>[...v,i]);setStep(i%challenges.length);setFeedback("Kamu menemukan petunjuk! Pilih arti yang tepat.")}}}>{opened.includes(i)?"📜":"🎁"}</button>)}</div><div className="mg-side"><div className="mg-game-score"><span>PETUNJUK DITEMUKAN</span><b>{opened.length}/5</b></div>{opened.length>0&&challengePanel("TEBAK MUFRODAT",()=>{if(matched.length>=4)complete("hunt");setMatched(v=>[...v,step]);setFeedback("Tepat! Kamu menemukan mufrodat.")})}</div></div>
  if(active==="builder"){const level=scrambleLevels[builderLevel%scrambleLevels.length];return <div className="mg-builder"><div className="mg-game-score"><span>LEVEL KALIMAT</span><b>{builderLevel+1}/5</b></div><p>Susun potongan kata hingga menjadi kalimat yang tepat.</p><div className="mg-builder-answer" dir="rtl">{wordPick.length?wordPick.map((w,i)=><button key={i} onClick={()=>setWordPick(v=>v.filter((_,j)=>j!==i))}>{w} ×</button>):"Letakkan kata di sini..."}</div><div className="mg-builder-words" dir="rtl">{[...level.words].reverse().map((w,i)=><button key={i} disabled={wordPick.includes(w)} onClick={()=>setWordPick(v=>[...v,w])}>{w}</button>)}</div><div className="mg-match-status">{feedback}</div><div className="mg-builder-actions"><button className="mg-secondary" onClick={()=>setWordPick([])}>Ulangi susunan</button><button className="mg-primary" disabled={wordPick.length!==level.words.length} onClick={()=>{if(wordPick.join(" ")===level.answer){if(builderLevel>=4)complete("builder");else{setBuilderLevel(v=>v+1);setWordPick([]);setFeedback("Benar! "+level.meaning)}}else setFeedback("Susunan belum tepat. Coba lagi.")}}>Periksa jawaban <Check size={15}/></button></div></div>}
  return null
 }
 return <div className="minigames-page">
  <div className="mg-hub-hero"><div><span className="mg-hub-kicker">🎮 PLAY & LEARN</span><h1>Mini Games <span>Adventure!</span></h1><p>Pilih permainan favoritmu. Sambil bermain, kamu juga mengumpulkan kosakata dan menguatkan pemahaman Nahwu.</p><div className="mg-hub-count"><b>10</b> permainan seru <span>•</span> <b>20 XP</b> hadiah tiap permainan</div></div><div className="mg-hub-mascot">{mascot}<span>Nouri siap bermain!</span></div></div>
  <div className="mg-games-grid">{games.map((g,i)=><button key={g.id} className={`mg-game-card ${g.color}`} onClick={()=>reset(g.id)}><div className="mg-card-top"><span className="mg-game-emoji">{g.emoji}</span><span className="mg-game-index">0{i+1}</span></div><small>{g.tag}</small><h3>{g.name}</h3><p>{g.desc}</p><span className="mg-play-link">Main sekarang <ArrowRight size={14}/></span></button>)}</div>
  {active&&<div className="mg-modal-backdrop"><section className="mg-modal"><header className="mg-modal-head"><div><span className="mg-kicker">{selectedGame?.tag}</span><h2>{selectedGame?.emoji} {selectedGame?.name}</h2></div><button onClick={back} aria-label="Tutup permainan">✕</button></header><div className="mg-modal-content">{renderActive()}</div><footer className="mg-modal-foot"><button className="mg-secondary" onClick={back}><ArrowLeft size={15}/> Semua permainan</button><button className="mg-secondary" onClick={()=>reset(active)}><RotateCcw size={15}/> Mulai ulang</button></footer></section></div>}
 </div>
}
