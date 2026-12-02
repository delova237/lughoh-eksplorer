import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, ArrowLeft, ArrowRight, BookOpen, BookOpenCheck, Check, ChevronRight, CircleHelp, Clock3, Compass, Crown, Flame, GraduationCap, Headphones, Home, LogOut, Menu, Play, Presentation, RotateCcw, ShieldCheck, Sparkles, Star, Trophy, Volume2, X, Zap } from 'lucide-react'
import { getQuestions, themes } from './data'
import { qiraahLessons } from './qiraahData'
import MiniGames, { type GameProgress } from './MiniGames'
import Istima from './Istima'
import { isCloudEnabled, supabase } from './supabase'

type User={id:string;name:string;email:string;role:'student'|'teacher'}
type Progress={schemaVersion:number;lastActiveDate:string;xp:number;completed:number[];istimaCompleted:number[];answers:Record<string,number>;earned:string[];activeTheme:number|null;activeQuestion:number;gameLevel:number;gameDone:number[];streak:number;gameProgress:Record<string,GameProgress>}
const defaultProgress:Progress={schemaVersion:2,lastActiveDate:'',xp:0,completed:[],istimaCompleted:[],answers:{},earned:[],activeTheme:null,activeQuestion:0,gameLevel:0,gameDone:[],streak:1,gameProgress:{}}
const STORE='al-lughah-explorer-v2'
const readProgress=():Progress=>{try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');return saved?.schemaVersion===2?{...defaultProgress,...saved,istimaCompleted:saved.istimaCompleted||[],gameProgress:saved.gameProgress||{}}:defaultProgress}catch{return defaultProgress}}
const saveProgress=(p:Progress)=>localStorage.setItem(STORE,JSON.stringify(p))
const localDateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const touchStreak=(p:Progress):Progress=>{const today=localDateKey();if(p.lastActiveDate===today)return p;const yesterday=localDateKey(new Date(Date.now()-86400000));return {...p,lastActiveDate:today,streak:p.lastActiveDate===yesterday?p.streak+1:1}}
const demoUsers:User[]=[{id:'demo-student',name:'Aisyah Putri',email:'murid@allughah.id',role:'student'},{id:'demo-teacher',name:'Ustaz Ahmad',email:'guru@allughah.id',role:'teacher'}]

export default function App(){
 const [user,setUser]=useState<User|null>(()=>{try{return JSON.parse(localStorage.getItem('al-lughah-user')||'null')}catch{return null}})
 const [progress,setProgress]=useState<Progress>(readProgress)
 const [page,setPage]=useState(user?(user.role==='teacher'?'teacher':'dashboard'):'home'); const [authOpen,setAuthOpen]=useState(false); const [authRole,setAuthRole]=useState<'student'|'teacher'>('student'); const [authMode,setAuthMode]=useState<'login'|'register'>('login'); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [fullName,setFullName]=useState(''); const [authError,setAuthError]=useState(''); const [busy,setBusy]=useState(false); const [mobileNav,setMobileNav]=useState(false); const [qiraahReturnTo,setQiraahReturnTo]=useState<'dashboard'|'curriculum'>('dashboard')
 const [themeId,setThemeId]=useState(1); const [questionIndex,setQuestionIndex]=useState(0); const [selected,setSelected]=useState<number|null>(null); const [gamePick,setGamePick]=useState<string[]>([]); const [gameFeedback,setGameFeedback]=useState(''); const [listening,setListening]=useState(false); const [teacherRows,setTeacherRows]=useState<any[]>([]); const [cloudReady,setCloudReady]=useState(!isCloudEnabled||!user||user.role!=='student');
 useEffect(()=>saveProgress(progress),[progress]); useEffect(()=>{if(user)localStorage.setItem('al-lughah-user',JSON.stringify(user));else localStorage.removeItem('al-lughah-user')},[user]);
 useEffect(()=>{if(user?.role!=='student')return;setProgress(p=>touchStreak(p))},[user?.id]);
 useEffect(()=>{const client=supabase;if(!client||!user||user.role!=='student'){setCloudReady(true);return}let alive=true;setCloudReady(false);client.from('student_progress').select('progress').eq('user_id',user.id).maybeSingle().then(({data,error})=>{if(!alive)return;if(!error){if(data?.progress?.schemaVersion===2)setProgress(touchStreak({...defaultProgress,...data.progress,istimaCompleted:data.progress.istimaCompleted||[],gameProgress:data.progress.gameProgress||{}}));else setProgress(touchStreak(defaultProgress))}setCloudReady(true)});return()=>{alive=false}},[user?.id]);
 useEffect(()=>{const client=supabase;if(!client||!user||user.role!=='student'||!cloudReady)return;const timer=window.setTimeout(()=>{client.from('student_progress').upsert({user_id:user.id,progress,updated_at:new Date().toISOString()},{onConflict:'user_id'}).then(({error})=>{if(error)console.warn('Progress sync:',error.message)})},500);return()=>window.clearTimeout(timer)},[progress,user,cloudReady]);
 useEffect(()=>{const client=supabase;if(!client||!user||user.role!=='teacher')return;let alive=true;const load=async()=>{const {data,error}=await client.from('student_progress').select('user_id,progress,updated_at,profiles(full_name,email)').order('updated_at',{ascending:false});if(!error&&alive)setTeacherRows(data||[])};load();const channel=client.channel('teacher-progress-live').on('postgres_changes',{event:'*',schema:'public',table:'student_progress'},load).subscribe();return()=>{alive=false;client.removeChannel(channel)}},[user]);
 const activeTheme=themes.find(t=>t.id===themeId)!; const qiraahLesson=qiraahLessons.find(t=>t.id===themeId)!; const questions=useMemo(()=>getQuestions(themeId),[themeId]); const question=questions[questionIndex];
 const updateProgress=(fn:(p:Progress)=>Progress)=>setProgress(p=>fn(p))
 const enterQuiz=(id:number)=>{const answered=Array.from({length:20},(_,i)=>progress.answers[`${id}-${i+1}`]!==undefined);const firstOpen=answered.findIndex(v=>!v);const next=firstOpen<0?19:firstOpen;setThemeId(id);setQuestionIndex(next);setSelected(progress.answers[`${id}-${next+1}`]??null);setPage('quiz')}
 const restartChapter=(id:number)=>{if(!window.confirm(`Mulai ulang Bab ${id}? Jawaban pada percobaan ini akan direset, tetapi XP yang pernah diperoleh tetap tersimpan.`))return;updateProgress(p=>{const answers={...p.answers};Object.keys(answers).forEach(k=>{if(k.startsWith(`${id}-`))delete answers[k]});return {...p,answers,completed:p.completed.filter(x=>x!==id),activeTheme:id,activeQuestion:0}});setThemeId(id);setQuestionIndex(0);setSelected(null);setPage('quiz')}
 const login=async(e:FormEvent)=>{e.preventDefault();setAuthError('');setBusy(true);try{
   const client=supabase;
   if(client){if(authMode==='login'){const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;const {data:profile}=await client.from('profiles').select('full_name,role').eq('id',data.user.id).maybeSingle();const {data:remoteProgress}=await client.from('student_progress').select('progress').eq('user_id',data.user.id).maybeSingle();if(remoteProgress?.progress?.schemaVersion===2)setProgress(touchStreak({...defaultProgress,...remoteProgress.progress,istimaCompleted:remoteProgress.progress.istimaCompleted||[],gameProgress:remoteProgress.progress.gameProgress||{}}));const role=(profile?.role||authRole) as 'student'|'teacher';setCloudReady(role!=='student');const u={id:data.user.id,name:profile?.full_name||data.user.email?.split('@')[0]||'Pengguna',email:data.user.email||email,role};setUser(u);setPage(role==='teacher'?'teacher':'dashboard')}
    else{if(authRole==='teacher')throw new Error('Pendaftaran guru tidak dibuka secara mandiri. Minta administrator membuat akun guru.');const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:fullName,role:'student'}}});if(error)throw error;if(data.user&&data.session){await client.from('profiles').upsert({id:data.user.id,full_name:fullName,role:'student'});setCloudReady(false);setUser({id:data.user.id,name:fullName,email,role:'student'});setPage('dashboard')}else if(data.user){throw new Error('Pendaftaran berhasil. Periksa email untuk konfirmasi sebelum masuk.')}}
   }else{const demo=demoUsers.find(u=>u.email===email&&password==='belajar123');if(demo){setUser(demo);setPage(demo.role==='teacher'?'teacher':'dashboard')}else if(authMode==='register'){const u={id:`local-${Date.now()}`,name:fullName||email.split('@')[0],email,role:authRole};setUser(u);setPage(authRole==='teacher'?'teacher':'dashboard')}else throw new Error('Email atau kata sandi tidak cocok. Coba akun demo yang tersedia.')}}catch(err){setAuthError(err instanceof Error?err.message:'Terjadi kesalahan.')}finally{setBusy(false)}}
 const logout=async()=>{const client=supabase;if(client)await client.auth.signOut();setUser(null);setCloudReady(true);setPage('home')}
 const chooseAnswer=(idx:number)=>{const key=`${themeId}-${question.id}`;if(progress.answers[key]!==undefined)return;setSelected(idx);updateProgress(p=>{if(p.answers[key]!==undefined)return p;const answers={...p.answers,[key]:idx};const earned=[...p.earned];let xp=p.xp;if(idx===question.answer&&!earned.includes(key)){earned.push(key);xp+=10}return {...p,answers,earned,xp,activeTheme:themeId,activeQuestion:questionIndex}})}
 const nextQuestion=()=>{if(questionIndex<19){setQuestionIndex(i=>i+1);setSelected(null);updateProgress(p=>({...p,activeTheme:themeId,activeQuestion:questionIndex+1}))}else{updateProgress(p=>({...p,completed:p.completed.includes(themeId)?p.completed:[...p.completed,themeId],activeTheme:null,activeQuestion:0,xp:p.xp+(p.completed.includes(themeId)?0:25)}));setPage('result')}}
 const prevQuestion=()=>{if(questionIndex>0){setQuestionIndex(i=>i-1);setSelected(null)}}
 const currentAnswer=progress.answers[`${themeId}-${question?.id}`];
 const playArabic=(text:string)=>{if(!('speechSynthesis'in window)){alert('Fitur suara otomatis tidak tersedia di browser ini.');return}window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='ar-SA';utter.rate=.82;window.speechSynthesis.speak(utter)}
 const navItems=[{id:'dashboard',label:'Beranda',icon:Home},{id:'curriculum',label:'Peta Kuis',icon:Compass},{id:'istima',label:'Istima',icon:Headphones},{id:'game',label:'Mini Games',icon:Sparkles}]
 const go=(p:string)=>{setPage(p);setMobileNav(false)}; const openQiraah=(id:number,from:'dashboard'|'curriculum')=>{setThemeId(id);setQiraahReturnTo(from);go('qiraah')}
 const progressPercent=Math.round(progress.completed.length/8*100)
 const renderNav=()=> <><div className="brand"><div className="brand-mark">ل</div><div><b>Al-Lughah</b><small>EXPLORER</small></div></div><div className="nav-caption">MENU BELAJAR</div>{navItems.map(n=><button key={n.id} className={`nav-link ${page===n.id?'active':''}`} onClick={()=>go(n.id)}><n.icon size={18}/><span>{n.label}</span>{n.id==='game'&&<span className="nav-new">NEW</span>}</button>)}{user?.role==='teacher'&&<button className={`nav-link ${page==='teacher'?'active':''}`} onClick={()=>go('teacher')}><GraduationCap size={18}/>Panel Guru</button>}<div className="sidebar-bottom"><div className="sidebar-mini"><div className="mini-icon"><Zap size={16}/></div><div><b>{progress.xp} XP</b><small>Terus tingkatkan!</small></div></div><button className="nav-link" onClick={()=>{if(window.confirm("Hapus progres belajar yang tersimpan di perangkat ini? Data cloud Supabase tidak ikut terhapus.")){localStorage.removeItem(STORE);window.location.reload();}}}><RotateCcw size={18}/>Reset data lokal</button><button className="nav-link" onClick={logout}><LogOut size={18}/>Keluar</button></div></>
 if(!user)return <LoginPortal {...{authRole,setAuthRole,authMode,setAuthMode,email,setEmail,password,setPassword,fullName,setFullName,login,authError,busy}}/>

 return <div className="app-shell"><aside className={`sidebar ${mobileNav?'mobile-open':''}`}>{renderNav()}</aside>{mobileNav&&<div className="mobile-scrim" onClick={()=>setMobileNav(false)}/>}<div className="app-main"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">{page==='dashboard'?'Dashboard':page==='curriculum'?'Peta Kuis':page==='qiraah'?'Qira’ah':page==='quiz'?'Evaluasi':page==='game'?'Mini Game':page==='istima'?'Maharah Istima':page==='teacher'?'Panel Guru':page==='result'?'Hasil Evaluasi':'Pembelajaran'}</div><div className="topbar-right"><div className="top-xp"><Zap size={16}/><b>{progress.xp}</b><small>XP</small></div><div className="user-chip"><div className="user-avatar">{user?.name?.slice(0,1).toUpperCase()}</div><div><b>{user?.name}</b><small>{user?.role==='teacher'?'Guru':'Murid'}</small></div></div></div></header><main className="content">
 {page==='dashboard'&&<div className="home-page">
  <section className="home-welcome">
   <div className="home-welcome-copy"><div className="home-greeting-chip"><span className="greeting-spark">✦</span>{new Date().getHours()<11?'SELAMAT PAGI':new Date().getHours()<15?'SELAMAT SIANG':new Date().getHours()<18?'SELAMAT SORE':'SELAMAT MALAM'}</div>
    <h1>Halo, {user?.name?.split(' ')[0]}! <span>🌈</span></h1>
    <p>Nouri sudah menyiapkan petualangan kecil untukmu hari ini.</p>
    <button className="home-continue-btn" onClick={()=>go('curriculum')}>Lihat Peta Kuis <ArrowRight size={17}/></button>
   </div>
   <div className="home-nouri"><div className="home-nouri-glow"/><FireflyMascot/><div className="home-nouri-bubble">Semangat belajar! ✨</div></div>
  </section>
  <section className="home-stat-grid">
   <div className="home-stat streak-stat"><span>🔥</span><div><small>STREAK BELAJAR</small><b>{progress.streak} hari</b><em>Terus jaga semangatmu!</em></div></div>
   <div className="home-stat xp-stat"><span>⭐</span><div><small>TOTAL XP</small><b>{progress.xp} XP</b><em>Setiap latihan berarti</em></div></div>
   <div className="home-stat chapter-stat"><span>📚</span><div><small>BAB SELESAI</small><b>{progress.completed.length}/8</b><em>Dari 8 bab aktif</em></div></div>
   <div className="home-stat answer-stat"><span>🏅</span><div><small>JAWABAN BENAR</small><b>{progress.earned.filter(k=>/^\d+-\d+$/.test(k)).length}</b><em>Terus kumpulkan bintang</em></div></div>
  </section>
  <section className="home-section-heading"><div><span className="section-kicker">CATATAN BELAJARMU</span><h2>Ulasan materi Nahwu</h2><p>Kenali kembali inti setiap bab sebelum mengerjakan kuis.</p></div><span className="home-heading-sticker">💡</span></section>
  <div className="review-grid">
   {themes.map(t=><article className={`review-card review-${t.color}`} key={t.id}>
    <div className="review-card-top"><span className="review-emoji">{t.icon}</span><span className="review-bab">BAB {["I","II","III","IV","V","VI","VII","VIII"][t.id-1]}</span></div>
    <h3>{t.title}</h3><div className="review-arabic arabic">{t.arabic}</div>
    <p>{t.summary}</p><div className="review-example"><small>CONTOH</small><span className="arabic">{t.example}</span></div>
    <button onClick={()=>openQiraah(t.id,'dashboard')}>Buka bab ini <ArrowRight size={14}/></button>
   </article>)}
  </div>
  <section className="home-bottom-row">
   <div className="home-resume-card"><div className="resume-sticker">🧭</div><div><span className="section-kicker">LANJUTKAN PETUALANGAN</span><h3>{progress.activeTheme?themes.find(t=>t.id===progress.activeTheme)?.title:'Siap memulai bab pertamamu?'}</h3><p>{progress.activeTheme?`Kuis terakhir tersimpan. Lanjutkan dari soal ${progress.activeQuestion+1}.`:'Pilih satu bab di Peta Kuis atau baca pendalaman materinya terlebih dahulu.'}</p></div><button onClick={()=>{if(progress.activeTheme){setThemeId(progress.activeTheme);const qs=getQuestions(progress.activeTheme);const next=qs.findIndex(q=>progress.answers[`${progress.activeTheme}-${q.id}`]===undefined);setQuestionIndex(next<0?19:next);setSelected(null);go('quiz')}else go('curriculum')}}>{progress.activeTheme?'Lanjutkan kuis':'Mulai belajar'} <ArrowRight size={15}/></button></div>
   <div className="home-progress-card"><div className="progress-card-head"><div><span className="section-kicker">PROGRES BAB</span><h3>Perjalananmu</h3></div><b>{progressPercent}%</b></div><div className="home-progress-track"><span style={{width:`${progressPercent}%`}}/></div><small>{progress.completed.length} dari 8 bab telah diselesaikan</small></div>
  </section>
 </div>}
 {page==='curriculum'&&<div className="atlas-page">
  <div className="atlas-hero"><div><span className="atlas-kicker">🗺️ YOUR NAHWU ADVENTURE MAP</span><h1>Peta <span>Kuis Nahwu</span></h1><p>Pilih bab yang ingin kamu latih. Setiap bab memiliki 20 soal pilihan ganda, pembahasan jawaban, dan progres belajarmu sendiri.</p><div className="atlas-hero-meta"><span>📘 8 bab aktif</span><span>✏️ 160 soal</span><span>⭐ +10 XP jawaban benar</span></div></div><div className="atlas-hero-art"><FireflyMascot/><div className="atlas-map-bubble">Pilih misi, yuk!</div></div></div>
  <div className="atlas-progress-row"><div><b>Peta perjalananmu</b><small>{progress.completed.length} dari 8 bab aktif selesai</small></div><div className="atlas-progress-number">{progressPercent}%</div><div className="atlas-progress-track"><span style={{width:`${progressPercent}%`}}/></div></div>
  <div className="atlas-chapter-grid">
   {themes.map((t,i)=>{const answered=Object.keys(progress.answers).filter(k=>k.startsWith(`${t.id}-`)).length;const done=progress.completed.includes(t.id);return <article className={`atlas-chapter atlas-${t.color}`} key={t.id}>
    <div className="atlas-chapter-top"><span className="atlas-chapter-number">BAB {["I","II","III","IV","V","VI","VII","VIII"][i]}</span><span className={`atlas-state ${done?'done':''}`}>{done?'✓ SELESAI':answered?`${answered}/20 DIKERJAKAN`:'BELUM DIMULAI'}</span></div>
    <div className="atlas-chapter-icon">{t.icon}</div><h3>{t.title}</h3><div className="atlas-chapter-arabic arabic">{t.arabic}</div><p>{t.subtitle}</p>
    <div className="atlas-chapter-footer"><span>📝 20 soal</span><span>🎯 4 opsi</span><span>🔎 Analisis</span></div>
    <div className="atlas-card-actions"><button className="atlas-start" onClick={()=>enterQuiz(t.id)}>{answered?'Lanjutkan kuis':'Mulai kuis'} <ArrowRight size={15}/></button>{answered>0&&<button className="atlas-restart" title="Mulai ulang jawaban bab ini" onClick={()=>restartChapter(t.id)}><RotateCcw size={15}/></button>}</div><button className="atlas-read-link" onClick={()=>openQiraah(t.id,'curriculum')}><BookOpen size={13}/> Baca pendalaman materi</button>
   </article>})}
  </div>
  <div className="atlas-note"><span>💙</span><p><b>Belajar bertahap, bukan terburu-buru.</b> Setiap soal hanya dapat dijawab satu kali. Jika belum tepat, pelajari analisis jawaban yang benar sebelum melanjutkan.</p></div>
 </div>}
 {page==='qiraah'&&<div className="qiraah-page">
   <button className="back-link" onClick={()=>go(qiraahReturnTo)}><ArrowLeft size={16}/> Kembali ke {qiraahReturnTo==='dashboard'?'Beranda':'Peta Kuis'}</button>
   <section className="qiraah-hero">
    <div className="qiraah-hero-copy">
     <span className="qiraah-kicker">مَهَارَةُ الْقِرَاءَةِ • QIRA'AH • BAB {["I","II","III","IV","V","VI","VII","VIII"][themeId-1]}</span>
     <h1>Pendalaman <span>{activeTheme.title}</span></h1>
     <p>{qiraahLesson.intro}</p>
     <div className="qiraah-hero-meta"><span>📖 Bacaan berharakat</span><span>🔎 Bedah kaidah</span><span>💡 Rangkuman materi</span></div>
    </div>
    <div className="qiraah-hero-art"><div className="qiraah-hero-icon">{activeTheme.icon}</div><span>اقْرَأْ وَافْهَمْ</span></div>
   </section>
   <div className="qiraah-reading-layout">
    <article className="qiraah-reading-card">
     <div className="qiraah-card-heading"><div><span className="qiraah-step">01 • BACAAN</span><h2>اقْرَأْ النَّصَّ الْآتِيَ</h2><p>Baca teks berikut secara perlahan dan perhatikan susunan katanya.</p></div><button className="qiraah-audio-btn" onClick={()=>playArabic(qiraahLesson.passage)}><Volume2 size={15}/> Dengarkan</button></div>
     <div className="qiraah-passage arabic" dir="rtl">{qiraahLesson.passage}</div>
     <div className="qiraah-translation"><span>MAKNA BACAAN</span><p>{qiraahLesson.translation}</p></div>
    </article>
    <aside className="qiraah-focus-card">
     <span className="qiraah-step">FOKUS BAB</span>
     <div className={`qiraah-focus-icon ${activeTheme.color}`}>{activeTheme.icon}</div>
     <h2>{activeTheme.title}</h2>
     <div className="qiraah-focus-arabic arabic" dir="rtl">{activeTheme.arabic}</div>
     <p>{activeTheme.summary}</p>
     <div className="qiraah-focus-pill"><Sparkles size={14}/> {qiraahLesson.focus}</div>
    </aside>
   </div>
   <section className="qiraah-analysis-section">
    <div className="qiraah-section-heading"><div><span className="qiraah-step">02 • PENDALAMAN</span><h2>Bedah kaidah satu per satu</h2><p>Perhatikan fungsi kata dan hubungan antarkata pada bacaan.</p></div><span className="qiraah-heading-mark">✦</span></div>
    <div className="qiraah-analysis-grid">{qiraahLesson.analysis.map((item,i)=><article className="qiraah-analysis-card" key={item.title}><span className="qiraah-analysis-number">{String(i+1).padStart(2,'0')}</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div>
   </section>
   <section className="qiraah-example-card">
    <div className="qiraah-example-heading"><span className="qiraah-step">03 • CONTOH KUNCI</span><h2>{qiraahLesson.exampleTitle}</h2></div>
    <div className="qiraah-example-content"><div className="qiraah-example-arabic arabic" dir="rtl">{qiraahLesson.example}</div><p>{qiraahLesson.exampleExplanation}</p></div>
   </section>
   <section className="qiraah-takeaway-card">
    <div><span className="qiraah-step">04 • RANGKUMAN</span><h2>Hal penting yang perlu diingat</h2></div>
    <div className="qiraah-takeaway-list">{qiraahLesson.takeaways.map((item,i)=><div className="qiraah-takeaway-item" key={item}><span><Check size={15}/></span><p>{item}</p></div>)}</div>
   </section>
   <section className="qiraah-quiz-cta"><div><span>SELANJUTNYA: UJI PEMAHAMANMU</span><h2>Siap mengerjakan kuis Bab {["I","II","III","IV","V","VI","VII","VIII"][themeId-1]}?</h2><p>Kerjakan 20 soal untuk mengukur pemahamanmu tentang {activeTheme.title}.</p></div><button className="btn btn-primary btn-lg" onClick={()=>enterQuiz(themeId)}>Mulai Kuis Bab {["I","II","III","IV","V","VI","VII","VIII"][themeId-1]} <ArrowRight size={17}/></button></section>
  </div>}
{page==='quiz'&&question&&<><div className="quiz-top"><button className="back-link" onClick={()=>go('curriculum')}><X size={17}/> Keluar dari kuis</button><div className="quiz-progress-label">{activeTheme.title} <b>SOAL {questionIndex+1} / 20</b></div></div><div className="quiz-progress"><span style={{width:`${(questionIndex+1)/20*100}%`}}/></div><div className="quiz-card quiz-card-new"><div className="quiz-type"><span>{question.type==='application'?'APLIKASI & ANALISIS KAIDAH':'PEMAHAMAN KONSEP NAHWU'}</span><span><Zap size={14}/> +10 XP</span></div><div className="quiz-question-label">PERTANYAAN {String(questionIndex+1).padStart(2,'0')}</div><h2>{question.prompt}</h2><div className="question-arabic arabic" dir="rtl">{question.arabic}</div><div className="answer-list">{question.options.map((o,i)=><button key={i} disabled={currentAnswer!==undefined} className={`answer-option ${currentAnswer!==undefined&&currentAnswer===i?(currentAnswer===question.answer?'correct':'wrong'):currentAnswer!==undefined&&i===question.answer?'reveal-correct':''}`} onClick={()=>chooseAnswer(i)}><span className="option-letter">{String.fromCharCode(65+i)}</span><span className={/[\u0600-\u06FF]/.test(o)?'arabic':''}>{o}</span>{currentAnswer===i?(currentAnswer===question.answer?<Check size={18}/>:<X size={18}/>):currentAnswer!==undefined&&i===question.answer?<Check size={18}/>:null}</button>)}</div>{currentAnswer!==undefined&&<motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className={`answer-feedback ${currentAnswer===question.answer?'good':'bad'}`}>
  <div className="feedback-icon">{currentAnswer===question.answer?<Check/>:<CircleHelp/>}</div>
  <div>
    <b>{currentAnswer===question.answer
      ? 'BENAR! Jawaban kamu tepat. +10 XP'
      : <>BELUM TEPAT. Jawaban yang benar: {String.fromCharCode(65+question.answer)}. <span className={/[؀-ۿ]/.test(question.options[question.answer])?'arabic':''}>{question.options[question.answer]}</span></>}
    </b>
    <p>{question.explanation}</p>
  </div>
</motion.div>}
<div className="quiz-guidance-note">{currentAnswer===undefined
  ? 'Pilih satu jawaban dengan teliti.'
  : 'Pelajari analisis jawaban yang benar sebelum melanjutkan.'}
</div>
<div className="quiz-actions"><button className="btn btn-outline" onClick={prevQuestion} disabled={questionIndex===0}><ArrowLeft size={16}/> Sebelumnya</button><button className="btn btn-primary" onClick={nextQuestion} disabled={currentAnswer===undefined}>{questionIndex===19?'Selesaikan evaluasi':'Lanjut'} <ArrowRight size={16}/></button></div></div></>}
 {page==='result'&&<div className="result-wrap"><div className="result-icon"><Trophy size={48}/></div><div className="eyebrow">EVALUASI SELESAI</div><h1>Kerja bagus!</h1><p>Kamu telah menyelesaikan evaluasi Bab {themeId}: {activeTheme.title}.</p><div className="result-stats"><div><b>+25</b><small>XP penyelesaian</small></div><div><b>{questions.filter(q=>progress.answers[`${themeId}-${q.id}`]===q.answer).length}/20</b><small>Jawaban benar</small></div></div><button className="btn btn-primary btn-lg" onClick={()=>go('curriculum')}>Kembali ke kurikulum <ArrowRight size={17}/></button></div>}
 {page==='game'&&<MiniGames mascot={<FireflyMascot/>} gameProgress={progress.gameProgress} onProgressChange={(id,next,reward)=>updateProgress(p=>({...p,gameProgress:{...p.gameProgress,[id]:next},xp:p.xp+reward}))}/>}
 {page==='istima'&&<Istima
  answers={progress.answers}
  completed={progress.istimaCompleted||[]}
  mascot={<FireflyMascot/>}
  progressReady={cloudReady}
  onAnswer={(chapterId,questionId,answerIndex,isCorrect,isLast)=>updateProgress(p=>{
   const key=`istima-${chapterId}-${questionId}`;
   if(p.answers[key]!==undefined)return p;
   const answers={...p.answers,[key]:answerIndex};
   const earned=[...p.earned];
   let xp=p.xp;
   const questionReward=`istima-${chapterId}-${questionId}`;
   if(isCorrect&&!earned.includes(questionReward)){earned.push(questionReward);xp+=10}
   const istimaCompleted=[...(p.istimaCompleted||[])];
   const chapterReward=`istima-chapter-${chapterId}`;
   if(isLast&&!istimaCompleted.includes(chapterId))istimaCompleted.push(chapterId);
   if(isLast&&!earned.includes(chapterReward)){earned.push(chapterReward);xp+=25}
   return {...p,answers,earned,xp,istimaCompleted}
  })}
  onRestart={(chapterId)=>updateProgress(p=>{
   const answers={...p.answers};
   Object.keys(answers).forEach(key=>{if(key.startsWith(`istima-${chapterId}-`))delete answers[key]});
   return {...p,answers,istimaCompleted:(p.istimaCompleted||[]).filter(id=>id!==chapterId)}
  })}
 />}

 {page==='teacher'&&<><PageHeading eyebrow="RUANG PENDIDIK" title="Pantau perjalanan murid." desc="Ringkasan aktivitas dan perkembangan belajar murid Al-Lughah Explorer."/><div className="teacher-alert"><ShieldCheck size={18}/><span>Mode demo menampilkan data lokal pada perangkat ini. Untuk pemantauan antarmurid secara online, konfigurasi Supabase dan kebijakan akses guru perlu diaktifkan.</span></div><div className="metric-grid"><Metric icon={<GraduationCap/>} label="Murid terdaftar" value="1" detail="Data contoh lokal" tone="blue"/><Metric icon={<Zap/>} label="Total XP murid" value={progress.xp.toString()} detail="Akumulasi progres" tone="gold"/><Metric icon={<BookOpen/>} label="Bab diselesaikan" value={progress.completed.length.toString()} detail="Dari delapan bab aktif" tone="purple"/><Metric icon={<Activity/>} label="Aktivitas belajar" value={progress.earned.length.toString()} detail="Jawaban benar" tone="green"/></div><div className="panel student-table-panel"><div className="panel-heading"><div><h3>Daftar murid</h3><p>Ringkasan perkembangan peserta belajar.</p></div><span className="live-badge"><i/> DATA LOKAL</span></div><div className="student-row table-head"><span>Nama murid</span><span>Progres Nahwu</span><span>Progres Istima</span><span>Total XP</span><span>Status</span></div>{(isCloudEnabled?teacherRows:[{user_id:'demo-student',profiles:{full_name:'Aisyah Putri',email:'murid@allughah.id'},progress,updated_at:new Date().toISOString()}]).map((row:any)=><div className="student-row" key={row.user_id}><div className="student-name"><div className="user-avatar">{(row.profiles?.full_name||'M').slice(0,1)}</div><div><b>{row.profiles?.full_name||'Murid'}</b><small>{row.profiles?.email||'Akun murid'}</small></div></div><div><div className="table-progress"><span style={{width:`${Math.round(((row.progress?.completed?.length||0)/8)*100)}%`}}/></div><small>{row.progress?.completed?.length||0}/8 bab</small></div><div><div className="table-progress istima-table-progress"><span style={{width:`${Math.round(((row.progress?.istimaCompleted?.length||0)/8)*100)}%`}}/></div><small>{row.progress?.istimaCompleted?.length||0}/8 bab</small></div><b>{row.progress?.xp||0} XP</b><span className="status-pill">Aktif</span></div>)}</div><div className="panel teacher-note"><h3>Catatan pemantauan</h3><p>Dashboard ini adalah fondasi tampilan guru. Pengelompokan murid berdasarkan kelas, akses guru ke murid tertentu, dan data realtime lintas akun memerlukan tabel relasi kelas serta Row Level Security di Supabase.</p></div></>}
 </main></div>{authOpen&&<AuthModal {...{setAuthOpen,authRole,setAuthRole,authMode,setAuthMode,email,setEmail,password,setPassword,fullName,setFullName,login,authError,busy}}/>}</div>
}

function LoginPortal(props:{authRole:'student'|'teacher';setAuthRole:(v:'student'|'teacher')=>void;authMode:'login'|'register';setAuthMode:(v:'login'|'register')=>void;email:string;setEmail:(v:string)=>void;password:string;setPassword:(v:string)=>void;fullName:string;setFullName:(v:string)=>void;login:(e:FormEvent)=>void;authError:string;busy:boolean}){
 return <div className="login-portal">
  <div className="login-orb login-orb-a"/><div className="login-orb login-orb-b"/><div className="login-spark login-spark-a">✦</div><div className="login-spark login-spark-b">✧</div>
  <div className="login-top"><div className="login-brand"><span className="login-brand-mark">ل</span><span><b>AL-LUGHAH</b><small>EXPLORER</small></span></div><div className="login-top-note"><span className="online-dot"/> RUANG PETUALANGAN BAHASA ARAB</div></div>
  <main className="login-layout">
   <section className="login-story">
    <div className="login-kicker"><Sparkles size={15}/> LEARN • EXPLORE • GROW</div>
    <h1>Bahasa Arab,<br/><span>petualangan</span><br/>tanpa batas.</h1>
    <p>Jelajahi dunia bahasa Arab melalui cerita, percakapan, tantangan, dan permainan yang seru.</p>
    <div className="login-mascot-stage">
     <div className="mascot-halo"/><div className="mascot-star star-one">✦</div><div className="mascot-star star-two">✧</div><div className="mascot-star star-three">✦</div>
     <div className="login-mascot"><LoginNouriMascot/></div>
     <div className="mascot-speech"><b>Hai, aku Nouri!</b><span>Yuk, jelajahi bahasa Arab bersamaku ✨</span></div>
     <div className="mascot-label">NOURI <i>•</i> YOUR LITTLE FIREFLY</div>
    </div>
    <div className="login-perks"><span><BookOpen size={15}/> Materi terarah</span><span><Headphones size={15}/> Audio interaktif</span><span><Trophy size={15}/> Misi belajar</span></div>
   </section>
   <section className="login-card">
    <div className="login-card-top"><div className="login-card-icon"><Compass size={19}/></div><span>YOUR LEARNING JOURNEY STARTS HERE</span></div>
    <h2>{props.authMode==='login'?'Selamat datang!':'Mulai petualanganmu!'}</h2>
    <p className="login-card-sub">{props.authMode==='login'?'Masuk untuk melanjutkan perjalanan belajarmu.':'Buat akun dan temukan pengalaman belajar bahasa Arab.'}</p>
    <div className="login-role-label">AKU MASUK SEBAGAI</div>
    <div className="login-role-grid">
     <button type="button" className={`login-role ${props.authRole==='student'?'active':''}`} onClick={()=>props.setAuthRole('student')}><span className="login-role-art role-student role-emoji" role="img" aria-label="Murid">🧑‍🎓</span><span className="login-role-copy"><b>Murid</b><small>Mulai belajar</small></span>{props.authRole==='student'&&<Check className="role-check" size={17}/>}</button>
     <button type="button" className={`login-role ${props.authRole==='teacher'?'active':''}`} onClick={()=>props.setAuthRole('teacher')}><span className="login-role-art role-teacher role-emoji" role="img" aria-label="Guru">🧑‍🏫</span><span className="login-role-copy"><b>Guru</b><small>Pantau kelas</small></span>{props.authRole==='teacher'&&<Check className="role-check" size={17}/>}</button>
    </div>
    <form className="login-form" onSubmit={props.login}>
     {props.authMode==='register'&&<label>Nama lengkap<input required value={props.fullName} onChange={e=>props.setFullName(e.target.value)} placeholder="Masukkan nama lengkap"/></label>}
     <label>Email<input required type="email" value={props.email} onChange={e=>props.setEmail(e.target.value)} placeholder="nama@email.com"/></label>
     <label>Kata sandi<input required minLength={6} type="password" value={props.password} onChange={e=>props.setPassword(e.target.value)} placeholder="Minimal 6 karakter"/></label>
     {props.authError&&<div className="auth-error">{props.authError}</div>}
     <button className="login-submit" disabled={props.busy}>{props.busy?'Memproses...':props.authMode==='login'?'Masuk ke petualangan':'Daftar sekarang'} <ArrowRight size={18}/></button>
    </form>
    <div className="login-switch">{props.authMode==='login'?'Belum punya akun?':'Sudah punya akun?'} <button type="button" onClick={()=>props.setAuthMode(props.authMode==='login'?'register':'login')}>{props.authMode==='login'?'Daftar di sini':'Masuk'}</button></div>
    {!isCloudEnabled&&<div className="login-demo"><b>Akun demo</b><span>Murid: murid@allughah.id · Guru: guru@allughah.id</span><span>Kata sandi: belajar123</span></div>}
   </section>
  </main>
  <footer className="login-footer"><span>© 2026 AL-LUGHAH EXPLORER</span><span>اَللُّغَةُ تَفْتَحُ الْعَالَمَ <i>•</i> Bahasa membuka dunia</span></footer>
 </div>
}

function FireflyMascot(){return <svg className="nouri-svg" viewBox="0 0 300 280" role="img" aria-label="Nouri si kunang-kunang pembawa lentera bintang">
 <defs><radialGradient id="nouriGlow"><stop offset="0%" stopColor="#FFF9B8"/><stop offset="55%" stopColor="#FFE77D" stopOpacity=".9"/><stop offset="100%" stopColor="#FFE77D" stopOpacity="0"/></radialGradient><linearGradient id="nouriBody" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#8BE6FF"/><stop offset="1" stopColor="#269AD8"/></linearGradient></defs>
 <circle cx="150" cy="168" r="105" fill="url(#nouriGlow)" opacity=".7"/>
 <path d="M125 105 Q62 27 45 85 Q35 130 118 150Z" fill="#E8FBFF" stroke="#7AD7F3" strokeWidth="4"/><path d="M175 105 Q238 27 255 85 Q265 130 182 150Z" fill="#E8FBFF" stroke="#7AD7F3" strokeWidth="4"/>
 <path d="M132 110 Q93 62 70 91 M168 110 Q207 62 230 91" fill="none" stroke="#B5EAF9" strokeWidth="3"/>
 <path d="M133 73 Q123 37 105 34 M167 73 Q177 37 195 34" fill="none" stroke="#237EBA" strokeWidth="5" strokeLinecap="round"/><circle cx="104" cy="32" r="8" fill="#FFE58A"/><circle cx="196" cy="32" r="8" fill="#FFE58A"/>
 <ellipse cx="150" cy="151" rx="61" ry="69" fill="url(#nouriBody)" stroke="#218CC7" strokeWidth="4"/>
 <ellipse cx="150" cy="172" rx="39" ry="39" fill="#F4FDFF"/>
 <ellipse cx="128" cy="139" rx="12" ry="16" fill="#fff"/><ellipse cx="172" cy="139" rx="12" ry="16" fill="#fff"/><circle cx="131" cy="141" r="6" fill="#17466A"/><circle cx="169" cy="141" r="6" fill="#17466A"/><circle cx="133" cy="137" r="2" fill="#fff"/><circle cx="171" cy="137" r="2" fill="#fff"/>
 <path d="M143 160 Q150 168 157 160" fill="none" stroke="#E8A54B" strokeWidth="4" strokeLinecap="round"/>
 <path d="M91 174 Q72 181 79 196 Q91 203 104 188 M209 174 Q228 181 221 196 Q209 203 196 188" fill="#58BFE9" stroke="#218CC7" strokeWidth="3"/>
 <path d="M137 210 Q132 232 119 237 M163 210 Q168 232 181 237" fill="none" stroke="#218CC7" strokeWidth="7" strokeLinecap="round"/><path d="M112 239 L130 239 M170 239 L188 239" stroke="#E9B84E" strokeWidth="6" strokeLinecap="round"/>
 <path d="M150 218 Q150 239 150 246" stroke="#E9B84E" strokeWidth="5" strokeLinecap="round"/><ellipse cx="150" cy="250" rx="25" ry="10" fill="#FFE77D" opacity=".75"/>
 <path d="M211 194 Q239 198 248 218" fill="none" stroke="#D8A947" strokeWidth="3" strokeLinecap="round"/><path d="M249 200 L256 216 L274 218 L260 230 L263 248 L249 239 L234 248 L238 230 L224 218 L242 216Z" fill="#FFE58A" stroke="#E6B94E" strokeWidth="3"/><path d="M249 207 L249 239 M235 223 L263 223" stroke="#FFF9D8" strokeWidth="2"/>
 <circle cx="91" cy="164" r="5" fill="#F6A7B0" opacity=".75"/><circle cx="209" cy="164" r="5" fill="#F6A7B0" opacity=".75"/>
 </svg>}

function LoginNouriMascot(){return <svg className="nouri-svg nouri-login-cute" viewBox="0 0 300 280" role="img" aria-label="Nouri, kunang-kunang kecil yang lucu dan ramah">
 <defs>
  <radialGradient id="loginNouriGlow"><stop offset="0%" stopColor="#FFF7B5" stopOpacity=".9"/><stop offset="100%" stopColor="#FFF7B5" stopOpacity="0"/></radialGradient>
  <linearGradient id="loginNouriBody" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#A6EDFF"/><stop offset=".58" stopColor="#58C8F0"/><stop offset="1" stopColor="#2698D3"/></linearGradient>
  <linearGradient id="loginNouriWing" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFFFFF" stopOpacity=".96"/><stop offset="1" stopColor="#B9F0FF" stopOpacity=".78"/></linearGradient>
  <linearGradient id="loginNouriStar" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFF5A8"/><stop offset="1" stopColor="#FFC85C"/></linearGradient>
 </defs>
 <circle cx="150" cy="150" r="124" fill="url(#loginNouriGlow)"/>
 <g className="nouri-cute-wing nouri-cute-wing-left"><path d="M112 112C78 55 25 63 31 112c4 34 39 53 83 32Z" fill="url(#loginNouriWing)" stroke="#83D9F4" strokeWidth="4"/><path d="M102 119Q70 84 48 88M105 130Q72 128 55 117" fill="none" stroke="#C1F0FC" strokeWidth="3" strokeLinecap="round"/></g>
 <g className="nouri-cute-wing nouri-cute-wing-right"><path d="M188 112c34-57 87-49 81 0-4 34-39 53-83 32Z" fill="url(#loginNouriWing)" stroke="#83D9F4" strokeWidth="4"/><path d="M198 119q32-35 54-31M195 130q33-2 50-13" fill="none" stroke="#C1F0FC" strokeWidth="3" strokeLinecap="round"/></g>
 <path d="M130 196q-8 27-19 31M170 196q8 27 19 31" fill="none" stroke="#197EBA" strokeWidth="9" strokeLinecap="round"/>
 <path d="M105 181q-27 4-28 22M195 181q27 4 28 22" fill="none" stroke="#238FC8" strokeWidth="10" strokeLinecap="round"/>
 <ellipse cx="150" cy="190" rx="48" ry="43" fill="url(#loginNouriBody)" stroke="#238FC8" strokeWidth="4"/>
 <ellipse cx="150" cy="190" rx="26" ry="20" fill="#E9FBFF" opacity=".95"/>
 <path d="M118 222q-11 7-22 1M182 222q11 7 22 1" fill="none" stroke="#E9B95A" strokeWidth="7" strokeLinecap="round"/>
 <path d="M133 58q-8-26-24-27M167 58q8-26 24-27" fill="none" stroke="#207FB8" strokeWidth="5" strokeLinecap="round"/>
 <circle cx="108" cy="29" r="8" fill="#FFE58B" stroke="#E9B84D" strokeWidth="2"/><circle cx="192" cy="29" r="8" fill="#FFE58B" stroke="#E9B84D" strokeWidth="2"/>
 <path d="M150 58c-44 0-72 32-72 78 0 43 29 72 72 72s72-29 72-72c0-46-28-78-72-78Z" fill="url(#loginNouriBody)" stroke="#218BC4" strokeWidth="4"/>
 <ellipse cx="123" cy="89" rx="24" ry="12" fill="#FFFFFF" opacity=".2" transform="rotate(-25 123 89)"/>
 <ellipse cx="126" cy="131" rx="16" ry="21" fill="#FFFFFF"/><ellipse cx="174" cy="131" rx="16" ry="21" fill="#FFFFFF"/>
 <ellipse cx="130" cy="135" rx="9" ry="13" fill="#17456B"/><ellipse cx="170" cy="135" rx="9" ry="13" fill="#17456B"/>
 <circle cx="133" cy="129" r="4" fill="#FFFFFF"/><circle cx="173" cy="129" r="4" fill="#FFFFFF"/>
 <circle cx="106" cy="158" r="11" fill="#FF9DAE" opacity=".8"/><circle cx="194" cy="158" r="11" fill="#FF9DAE" opacity=".8"/>
 <path d="M140 164q10 13 20 0" fill="none" stroke="#9B4D63" strokeWidth="4" strokeLinecap="round"/>
 <path d="M145 176q5 4 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity=".9"/>
 <path d="M207 184q23 2 34 21" fill="none" stroke="#D6A03B" strokeWidth="4" strokeLinecap="round"/>
 <path d="m247 187 8 17 18 2-14 12 4 18-16-10-16 10 4-18-14-12 18-2Z" fill="url(#loginNouriStar)" stroke="#E8B348" strokeWidth="3" strokeLinejoin="round"/>
 <path d="M247 196v27m-12-13h24" stroke="#FFF9D9" strokeWidth="2.5" strokeLinecap="round"/>
 <path d="M84 82 79 71M216 82l5-11" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity=".8"/>
 <path d="M64 174l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#FFF0A4"/>
 </svg>}

function Feature({icon,title,desc}:{icon:ReactNode;title:string;desc:string}){return <div className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{desc}</p></div>}
function Metric({icon,label,value,detail,tone}:{icon:ReactNode;label:string;value:string;detail:string;tone:string}){return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div><small>{label}</small><b>{value}</b><span>{detail}</span></div></div>}
function PageHeading({eyebrow,title,desc}:{eyebrow:string;title:string;desc:string}){return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>}
function ThemeCard({theme,done,onClick,progress}:{theme:(typeof themes)[number];done:boolean;onClick:()=>void;progress:number}){return <button className="theme-card" onClick={onClick}><div className="theme-card-top"><div className={`theme-icon ${theme.color}`}>{theme.icon}</div>{done?<span className="done-tag"><Check size={12}/> SELESAI</span>:<span className="theme-number">0{theme.id}</span>}</div><div className="theme-title">{theme.title}</div><div className="arabic theme-arabic">{theme.arabic}</div><p>{theme.subtitle}</p><div className="theme-card-bottom"><div className="mini-progress"><span style={{width:`${progress}%`}}/></div><small>{Math.round(progress)}%</small><ChevronRight size={16}/></div></button>}
function AuthModal(props:{setAuthOpen:(v:boolean)=>void;authRole:'student'|'teacher';setAuthRole:(v:'student'|'teacher')=>void;authMode:'login'|'register';setAuthMode:(v:'login'|'register')=>void;email:string;setEmail:(v:string)=>void;password:string;setPassword:(v:string)=>void;fullName:string;setFullName:(v:string)=>void;login:(e:FormEvent)=>void;authError:string;busy:boolean}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)props.setAuthOpen(false)}}><motion.div className="auth-modal" initial={{opacity:0,y:18,scale:.98}} animate={{opacity:1,y:0,scale:1}}><button className="modal-close" onClick={()=>props.setAuthOpen(false)}><X size={19}/></button><div className="auth-brand"><div className="brand-mark">ل</div></div><div className="eyebrow">{props.authMode==='login'?'SELAMAT DATANG KEMBALI':'MULAI PETUALANGANMU'}</div><h2>{props.authMode==='login'?'Masuk ke akunmu':'Buat akun baru'}</h2><p className="auth-subtitle">{props.authMode==='login'?'Lanjutkan perjalanan belajarmu.':'Bergabung dan mulai belajar bahasa Arab.'}</p><div className="role-switch role-cards"><button className={props.authRole==='teacher'?'selected':''} onClick={()=>props.setAuthRole('teacher')}><span className="auth-role-icon auth-role-teacher role-emoji" role="img" aria-label="Guru">🧑‍🏫</span><span><b>Guru</b><small>Ruang pendidik</small></span></button><button className={props.authRole==='student'?'selected':''} onClick={()=>props.setAuthRole('student')}><span className="auth-role-icon auth-role-student role-emoji" role="img" aria-label="Murid">🧑‍🎓</span><span><b>Murid</b><small>Ruang belajar</small></span></button></div><form onSubmit={props.login}>{props.authMode==='register'&&<label>Nama lengkap<input required value={props.fullName} onChange={e=>props.setFullName(e.target.value)} placeholder="Nama lengkap"/></label>}<label>Email<input required type="email" value={props.email} onChange={e=>props.setEmail(e.target.value)} placeholder="nama@email.com"/></label><label>Kata sandi<input required minLength={6} type="password" value={props.password} onChange={e=>props.setPassword(e.target.value)} placeholder="Minimal 6 karakter"/></label>{props.authError&&<div className="auth-error">{props.authError}</div>}<button className="btn btn-primary auth-submit" disabled={props.busy}>{props.busy?'Memproses...':props.authMode==='login'?'Masuk':'Daftar sekarang'} <ArrowRight size={17}/></button></form><div className="auth-toggle">{props.authMode==='login'?'Belum punya akun?':'Sudah punya akun?'} <button onClick={()=>props.setAuthMode(props.authMode==='login'?'register':'login')}>{props.authMode==='login'?'Daftar':'Masuk'}</button></div>{!isCloudEnabled&&<div className="demo-box"><b>Akun demo</b><span>Murid: murid@allughah.id</span><span>Guru: guru@allughah.id</span><span>Kata sandi: belajar123</span></div>}</motion.div></div>}
