import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, ArrowLeft, ArrowRight, BookOpen, BookOpenCheck, Check, ChevronRight, CircleHelp, Clock3, Compass, Crown, Flame, GraduationCap, Headphones, Home, LogOut, Menu, Play, Presentation, RotateCcw, ShieldCheck, Sparkles, Star, Trophy, Volume2, X, Zap } from 'lucide-react'
import { getQuestions, themes } from './data'
import { qiraahLessons } from './qiraahData'
import { qiraahDeepContent } from './qiraahDeepData'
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
type TeacherStudentRow={user_id:string;profiles:{full_name:string;email:string|null};progress:Progress;updated_at:string|null;created_at?:string|null}
const readUser=():User|null=>{try{const value=JSON.parse(localStorage.getItem('al-lughah-user')||'null');return value?.id?.startsWith('demo-')?null:value}catch{return null}}
const demoTeacherRows:TeacherStudentRow[]=[
 {user_id:'sample-001',profiles:{full_name:'Aisyah Putri',email:'aisyah.simulasi@example.test'},progress:{...defaultProgress,xp:145,completed:[1,2,3],istimaCompleted:[1,2],earned:['1-1','1-2','2-1','2-2','3-1'],gameProgress:{snakes:{unlockedLevel:3,completedLevels:[1,2],bestScore:86},map:{unlockedLevel:2,completedLevels:[1],bestScore:72}}},updated_at:'2026-12-03T08:30:00.000Z'},
 {user_id:'sample-002',profiles:{full_name:'Rafi Pratama',email:'rafi.simulasi@example.test'},progress:{...defaultProgress,xp:80,completed:[1,2],istimaCompleted:[1],earned:['1-1','1-2','2-1'],gameProgress:{memory:{unlockedLevel:2,completedLevels:[1],bestScore:64}}},updated_at:'2026-12-01T09:15:00.000Z'}
]

export default function App(){
 const [user,setUser]=useState<User|null>(readUser)
 const [progress,setProgress]=useState<Progress>(readProgress)
 const [page,setPage]=useState(user?(user.role==='teacher'?'teacher':'dashboard'):'home'); const [authOpen,setAuthOpen]=useState(false); const [authRole,setAuthRole]=useState<'student'|'teacher'>('student'); const [authMode,setAuthMode]=useState<'login'|'register'>('login'); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [fullName,setFullName]=useState(''); const [authError,setAuthError]=useState(''); const [busy,setBusy]=useState(false); const [mobileNav,setMobileNav]=useState(false); const [qiraahReturnTo,setQiraahReturnTo]=useState<'dashboard'|'curriculum'|'qiraah'>('qiraah')
 const [themeId,setThemeId]=useState(1); const [questionIndex,setQuestionIndex]=useState(0); const [selected,setSelected]=useState<number|null>(null); const [gamePick,setGamePick]=useState<string[]>([]); const [gameFeedback,setGameFeedback]=useState(''); const [listening,setListening]=useState(false); const [teacherRows,setTeacherRows]=useState<TeacherStudentRow[]>([]); const [teacherLoading,setTeacherLoading]=useState(false); const [teacherError,setTeacherError]=useState(''); const [cloudReady,setCloudReady]=useState(!isCloudEnabled||!user||user.role!=='student');
 useEffect(()=>{if(user?.role==='teacher'||user?.id.startsWith('demo-'))return;saveProgress(progress)},[progress,user?.role,user?.id]); useEffect(()=>{if(user&&!user.id.startsWith('demo-'))localStorage.setItem('al-lughah-user',JSON.stringify(user));else localStorage.removeItem('al-lughah-user')},[user]);
 useEffect(()=>{if(user?.role!=='student')return;setProgress(p=>touchStreak(p))},[user?.id]);
 useEffect(()=>{const client=supabase;if(!client||!user||user.role!=='student'){setCloudReady(true);return}let alive=true;setCloudReady(false);client.from('student_progress').select('progress').eq('user_id',user.id).maybeSingle().then(({data,error})=>{if(!alive)return;if(!error){if(data?.progress?.schemaVersion===2)setProgress(touchStreak({...defaultProgress,...data.progress,istimaCompleted:data.progress.istimaCompleted||[],gameProgress:data.progress.gameProgress||{}}));else setProgress(touchStreak(defaultProgress))}setCloudReady(true)});return()=>{alive=false}},[user?.id]);
 useEffect(()=>{const client=supabase;if(!client||!user||user.role!=='student'||!cloudReady)return;const timer=window.setTimeout(()=>{client.from('student_progress').upsert({user_id:user.id,progress,updated_at:new Date().toISOString()},{onConflict:'user_id'}).then(({error})=>{if(error)console.warn('Progress sync:',error.message)})},500);return()=>window.clearTimeout(timer)},[progress,user,cloudReady]);
 useEffect(()=>{const client=supabase;if(!client||!user||user.role!=='teacher'||user.id.startsWith('demo-')){setTeacherRows([]);setTeacherLoading(false);setTeacherError('');return}let alive=true;setTeacherLoading(true);const load=async()=>{const {data,error}=await client.from('profiles').select('id,full_name,email,role,created_at,student_progress(progress,updated_at)').eq('role','student').order('full_name',{ascending:true});if(!alive)return;if(error){setTeacherError(error.message);setTeacherRows([])}else{setTeacherError('');setTeacherRows((data||[]).map((profile:any)=>{const record=Array.isArray(profile.student_progress)?profile.student_progress[0]:profile.student_progress;return {user_id:profile.id,profiles:{full_name:profile.full_name||'Murid',email:profile.email||null},progress:record?.progress||defaultProgress,updated_at:record?.updated_at||null,created_at:profile.created_at||null}}))}setTeacherLoading(false)};load();const channel=client.channel('teacher-progress-live').on('postgres_changes',{event:'*',schema:'public',table:'student_progress'},load).on('postgres_changes',{event:'*',schema:'public',table:'profiles'},load).subscribe();return()=>{alive=false;client.removeChannel(channel)}},[user?.id,user?.role]);
 const activeTheme=themes.find(t=>t.id===themeId)!; const qiraahLesson=qiraahLessons.find(t=>t.id===themeId)!; const qiraahDeep=qiraahDeepContent.find(t=>t.id===themeId)!; const questions=useMemo(()=>getQuestions(themeId),[themeId]); const question=questions[questionIndex];
 const updateProgress=(fn:(p:Progress)=>Progress)=>setProgress(p=>fn(p))
 const enterQuiz=(id:number)=>{const answered=Array.from({length:20},(_,i)=>progress.answers[`${id}-${i+1}`]!==undefined);const firstOpen=answered.findIndex(v=>!v);const next=firstOpen<0?19:firstOpen;setThemeId(id);setQuestionIndex(next);setSelected(progress.answers[`${id}-${next+1}`]??null);setPage('quiz')}
 const restartChapter=(id:number)=>{if(!window.confirm(`Mulai ulang Bab ${id}? Jawaban pada percobaan ini akan direset, tetapi XP yang pernah diperoleh tetap tersimpan.`))return;updateProgress(p=>{const answers={...p.answers};Object.keys(answers).forEach(k=>{if(k.startsWith(`${id}-`))delete answers[k]});return {...p,answers,completed:p.completed.filter(x=>x!==id),activeTheme:id,activeQuestion:0}});setThemeId(id);setQuestionIndex(0);setSelected(null);setPage('quiz')}
 const login=async(e:FormEvent)=>{e.preventDefault();setAuthError('');setBusy(true);try{
   const client=supabase;
   if(client){
    if(authMode==='login'){
     const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});if(error)throw error;
     const {data:profile,error:profileError}=await client.from('profiles').select('full_name,role').eq('id',data.user.id).maybeSingle();
     if(profileError||!profile){await client.auth.signOut();throw new Error('Profil akun belum tersedia. Hubungi administrator.');}
     const role=profile.role as 'student'|'teacher';
     if(role!==authRole){await client.auth.signOut();throw new Error(role==='teacher'?'Pilih peran Guru untuk masuk dengan akun ini.':'Akun ini terdaftar sebagai Murid.');}
     if(role==='student'){
      const {data:remoteProgress,error:progressError}=await client.from('student_progress').select('progress').eq('user_id',data.user.id).maybeSingle();
      if(progressError)console.warn('Progress load:',progressError.message);
      setProgress(remoteProgress?.progress?.schemaVersion===2?touchStreak({...defaultProgress,...remoteProgress.progress,istimaCompleted:remoteProgress.progress.istimaCompleted||[],gameProgress:remoteProgress.progress.gameProgress||{}}):touchStreak(defaultProgress));setCloudReady(true)
     }else{setProgress(defaultProgress);setCloudReady(true)}
     const u={id:data.user.id,name:profile.full_name||data.user.email?.split('@')[0]||'Pengguna',email:data.user.email||email,role};setUser(u);setPage(role==='teacher'?'teacher':'dashboard')
    }else{
     if(authRole==='teacher')throw new Error('Pendaftaran akun guru tidak dibuka. Gunakan email guru yang sudah didaftarkan administrator.');
     const {data,error}=await client.auth.signUp({email:email.trim(),password,options:{data:{full_name:fullName,role:'student'}}});if(error)throw error;
     if(data.user&&data.session){await client.from('profiles').upsert({id:data.user.id,full_name:fullName,email:email.trim(),role:'student'});setProgress(defaultProgress);setCloudReady(true);setUser({id:data.user.id,name:fullName,email:email.trim(),role:'student'});setPage('dashboard')}
     else if(data.user)throw new Error('Pendaftaran berhasil. Periksa email untuk konfirmasi sebelum masuk.')
    }
   }else{
    const normalizedEmail=email.trim().toLowerCase();
    if(authMode==='register'){
     if(authRole==='teacher')throw new Error('Akun guru tidak dapat dibuat dari halaman pendaftaran.');
     const u={id:`local-${Date.now()}`,name:fullName||normalizedEmail.split('@')[0],email:normalizedEmail,role:'student' as const};setProgress(defaultProgress);setUser(u);setPage('dashboard')
    }else if(authRole==='teacher'){
     if(normalizedEmail!=='guru@allughah.id'||password!=='lovacantik')throw new Error('Mode demo guru: gunakan email guru@allughah.id dan password yang telah ditentukan.');
     setProgress(defaultProgress);setUser({id:'demo-teacher-session',name:'Guru Demo',email:normalizedEmail,role:'teacher'});setPage('teacher')
    }else if(normalizedEmail==='murid@allughah.id'&&password==='belajar123'){
     setProgress(defaultProgress);setUser({id:'demo-student-session',name:'Murid Demo',email:normalizedEmail,role:'student'});setPage('dashboard')
    }else throw new Error('Layanan akun belum terhubung. Gunakan akun demo atau hubungkan Supabase untuk login akun terdaftar.')
   }
  }catch(err){setAuthError(err instanceof Error?err.message:'Terjadi kesalahan.')}finally{setBusy(false)}}
 const logout=async()=>{const client=supabase;if(client&&!user?.id.startsWith('demo-'))await client.auth.signOut();setUser(null);setProgress(readProgress());setCloudReady(true);setPage('home')}
 const chooseAnswer=(idx:number)=>{const key=`${themeId}-${question.id}`;if(progress.answers[key]!==undefined)return;setSelected(idx);updateProgress(p=>{if(p.answers[key]!==undefined)return p;const answers={...p.answers,[key]:idx};const earned=[...p.earned];let xp=p.xp;if(idx===question.answer&&!earned.includes(key)){earned.push(key);xp+=10}return {...p,answers,earned,xp,activeTheme:themeId,activeQuestion:questionIndex}})}
 const nextQuestion=()=>{if(questionIndex<19){setQuestionIndex(i=>i+1);setSelected(null);updateProgress(p=>({...p,activeTheme:themeId,activeQuestion:questionIndex+1}))}else{updateProgress(p=>({...p,completed:p.completed.includes(themeId)?p.completed:[...p.completed,themeId],activeTheme:null,activeQuestion:0,xp:p.xp+(p.completed.includes(themeId)?0:25)}));setPage('result')}}
 const prevQuestion=()=>{if(questionIndex>0){setQuestionIndex(i=>i-1);setSelected(null)}}
 const currentAnswer=progress.answers[`${themeId}-${question?.id}`];
 const playArabic=(text:string)=>{if(!('speechSynthesis'in window)){alert('Fitur suara otomatis tidak tersedia di browser ini.');return}window.speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='ar-SA';utter.rate=.82;window.speechSynthesis.speak(utter)}
 const navItems=user?.role==='teacher'?[{id:'teacher',label:'Pantau Murid',icon:GraduationCap}]:[{id:'dashboard',label:'Beranda',icon:Home},{id:'qiraah',label:'Bedah Materi',icon:BookOpen},{id:'curriculum',label:'Peta Kuis',icon:Compass},{id:'istima',label:'Istima',icon:Headphones},{id:'game',label:'Mini Games',icon:Sparkles}]
 const go=(p:string)=>{if(user?.role==='teacher'&&p!=='teacher')return;setPage(p);setMobileNav(false)}; const openQiraah=(id:number,from:'dashboard'|'curriculum'|'qiraah')=>{setThemeId(id);setQiraahReturnTo(from);go('qiraah-detail')}
 const progressPercent=Math.round(progress.completed.length/8*100)
 const renderNav=()=> <><div className="brand"><div className="brand-mark brand-mark-nouri"><NouriLogoMark/></div><div><b>Al-Lughah</b><small>EXPLORER</small></div></div><div className="nav-caption">{user?.role==='teacher'?'PANEL PENDIDIK':'MENU BELAJAR'}</div>{navItems.map(n=>{const isCurrent=page===n.id||(n.id==='qiraah'&&page==='qiraah-detail');return <button type="button" key={n.id} aria-current={isCurrent?'page':undefined} className={`nav-link ${isCurrent?'active':''}`} onClick={()=>go(n.id)}><n.icon size={18}/><span>{n.label}</span></button>})}<div className="sidebar-bottom">{user?.role==='student'&&<><div className="sidebar-mini"><div className="mini-icon"><Zap size={16}/></div><div><b>{progress.xp} XP</b><small>Terus tingkatkan!</small></div></div><button className="nav-link" onClick={()=>{if(window.confirm("Hapus progres belajar yang tersimpan di perangkat ini? Data cloud Supabase tidak ikut terhapus.")){localStorage.removeItem(STORE);window.location.reload();}}}><RotateCcw size={18}/>Reset data lokal</button></>}<button className="nav-link" onClick={logout}><LogOut size={18}/>Keluar</button></div></>
 if(!user)return <LoginPortal {...{authRole,setAuthRole,authMode,setAuthMode,email,setEmail,password,setPassword,fullName,setFullName,login,authError,busy}}/>

 return <div className="app-shell"><aside className={`sidebar ${mobileNav?'mobile-open':''}`}>{renderNav()}</aside>{mobileNav&&<div className="mobile-scrim" onClick={()=>setMobileNav(false)}/>}<div className="app-main"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">{page==='dashboard'?'Dashboard':page==='curriculum'?'Peta Kuis':(page==='qiraah'||page==='qiraah-detail')?'Bedah Materi':page==='quiz'?'Evaluasi':page==='game'?'Mini Game':page==='istima'?'Maharah Istima':page==='teacher'?'Panel Guru':page==='result'?'Hasil Evaluasi':'Pembelajaran'}</div><div className="topbar-right">{user?.role==='student'&&<div className="top-xp"><Zap size={16}/><b>{progress.xp}</b><small>XP</small></div>}<div className="user-chip"><div className="user-avatar">{user?.name?.slice(0,1).toUpperCase()}</div><div><b>{user?.name}</b><small>{user?.role==='teacher'?'Guru':'Murid'}</small></div></div></div></header><main className="content">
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
    <button onClick={()=>openQiraah(t.id,'dashboard')}>Buka Bedah Materi <ArrowRight size={14}/></button>
   </article>)}
  </div>
  <section className="home-bottom-row">
   <div className="home-resume-card"><div className="resume-sticker">🧭</div><div><span className="section-kicker">{progress.activeTheme?'LANJUTKAN PETUALANGAN':'PILIH TUJUAN BELAJAR'}</span><h3>{progress.activeTheme?themes.find(t=>t.id===progress.activeTheme)?.title:'Belajar sesuai kebutuhanmu'}</h3><p>{progress.activeTheme?`Kuis terakhir tersimpan. Lanjutkan dari soal ${progress.activeQuestion+1}.`:'Gunakan MENU BELAJAR untuk membuka Bedah Materi, Peta Kuis, Istima, atau Mini Games secara langsung.'}</p></div>{progress.activeTheme&&<button type="button" onClick={()=>{setThemeId(progress.activeTheme!);const qs=getQuestions(progress.activeTheme!);const next=qs.findIndex(q=>progress.answers[`${progress.activeTheme}-${q.id}`]===undefined);setQuestionIndex(next<0?19:next);setSelected(null);go('quiz')}}>Lanjutkan kuis <ArrowRight size={15}/></button>}</div>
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
    <div className="atlas-card-actions"><button className="atlas-start" onClick={()=>enterQuiz(t.id)}>{answered?'Lanjutkan kuis':'Mulai kuis'} <ArrowRight size={15}/></button>{answered>0&&<button className="atlas-restart" title="Mulai ulang jawaban bab ini" onClick={()=>restartChapter(t.id)}><RotateCcw size={15}/></button>}</div><button className="atlas-read-link" onClick={()=>openQiraah(t.id,'curriculum')}><BookOpen size={13}/> Baca Bedah Materi</button>
   </article>})}
  </div>
  <div className="atlas-note"><span>💙</span><p><b>Belajar bertahap, bukan terburu-buru.</b> Setiap soal hanya dapat dijawab satu kali. Jika belum tepat, pelajari analisis jawaban yang benar sebelum melanjutkan.</p></div>
 </div>}
 {page==='qiraah'&&<div className="qiraah-hub-page">
  <section className="qiraah-hub-hero">
   <div className="qiraah-hub-copy"><span className="qiraah-kicker">مَرْجِعُ النَّحْوِ • NAHWU LEARNING GUIDE</span><h1>Bedah <span>Materi</span></h1><p>Jadikan halaman ini sebagai referensi belajar mandiri. Setiap bab memuat teori, kaidah, tabel i'rab, lima contoh kalimat berharakat lengkap dengan terjemahan dan analisis, serta catatan penting sebelum kamu berlatih di Peta Kuis.</p><div className="qiraah-hub-meta"><span>8 bab Nahwu</span><span>40 contoh berharakat</span><span>Teori, i'rab, dan fawaid</span></div></div>
   <div className="qiraah-hub-art"><div className="qiraah-hub-book">كِتَابُ<br/>النَّحْوِ</div><span>اِقْرَأْ وَافْهَمْ</span></div>
  </section>
  <div className="qiraah-hub-heading"><div><span className="qiraah-step">PILIH TOPIK</span><h2>Materi Nahwu</h2><p>Pilih bab untuk membaca penjelasan lengkap, tabel kaidah, contoh kalimat, dan catatan pengecualian.</p></div><span className="qiraah-hub-count">08 BAB</span></div>
  <div className="qiraah-hub-grid">
   {themes.map((t,i)=>{const lesson=qiraahLessons.find(item=>item.id===t.id);return <article className={`qiraah-hub-card qiraah-hub-${t.color}`} key={t.id}>
    <div className="qiraah-hub-card-top"><span className="qiraah-hub-card-icon">{t.icon}</span><span>BAB {["I","II","III","IV","V","VI","VII","VIII"][i]}</span></div>
    <h3>{t.title}</h3><div className="qiraah-hub-arabic arabic" dir="rtl">{t.arabic}</div>
    <p>{t.summary}</p><div className="qiraah-hub-card-footer"><span><BookOpen size={14}/> {qiraahDeepContent.find(item=>item.id===t.id)?.examples.length||0} contoh</span><button onClick={()=>openQiraah(t.id,'qiraah')}>Pelajari bab <ArrowRight size={15}/></button></div>
   </article>})}
  </div>
 </div>}
 {page==='qiraah-detail'&&<div className="qiraah-page">
   <button className="back-link" onClick={()=>go(qiraahReturnTo)}><ArrowLeft size={16}/> Kembali ke {qiraahReturnTo==='dashboard'?'Beranda':qiraahReturnTo==='curriculum'?'Peta Kuis':'Bedah Materi'}</button>
   <section className="qiraah-hero">
    <div className="qiraah-hero-copy">
     <span className="qiraah-kicker">مَرْجِعُ النَّحْوِ • BEDAH MATERI • BAB { ["I","II","III","IV","V","VI","VII","VIII"][themeId-1] }</span>
     <h1>Bedah Materi <span>{activeTheme.title}</span></h1>
     <p>{qiraahLesson.intro}</p>
     <div className="qiraah-hero-meta"><span>Teori terstruktur</span><span>5 contoh berharakat</span><span>Analisis i'rab</span><span>Fawaid & pengecualian</span></div>
    </div>
    <div className="qiraah-hero-art"><div className="qiraah-hero-icon">{activeTheme.icon}</div><span>اِقْرَأْ وَافْهَمْ</span></div>
   </section>
   <div className="qiraah-reading-layout">
    <article className="qiraah-reading-card">
     <div className="qiraah-card-heading"><div><span className="qiraah-step">01 • BACAAN PEMANTIK</span><h2>اقْرَأْ النَّصَّ الْآتِيَ</h2><p>Baca teks berikut secara perlahan. Perhatikan kata-kata yang menjadi contoh kaidah pada bab ini.</p></div><button className="qiraah-audio-btn" onClick={()=>playArabic(qiraahLesson.passage)}><Volume2 size={16}/> Dengarkan</button></div>
     <div className="qiraah-passage arabic" dir="rtl" lang="ar">{qiraahLesson.passage}</div>
     <div className="qiraah-translation"><span>TERJEMAHAN BACAAN</span><p>{qiraahLesson.translation}</p></div>
    </article>
    <aside className="qiraah-focus-card">
     <span className="qiraah-step">FOKUS BAB</span>
     <div className={`qiraah-focus-icon ${activeTheme.color}`}>{activeTheme.icon}</div>
     <h2>{activeTheme.title}</h2>
     <div className="qiraah-focus-arabic arabic" dir="rtl" lang="ar">{activeTheme.arabic}</div>
     <p>{activeTheme.description}</p>
     <div className="qiraah-focus-pill"><Sparkles size={15}/> {qiraahLesson.focus}</div>
    </aside>
   </div>
   <section className="qiraah-theory-section">
    <div className="qiraah-section-heading"><div><span className="qiraah-step">02 • TEORI / النَّظَرِيَّةُ</span><h2>Definisi dan kaidah dasar</h2><p>Pahami konsep utamanya terlebih dahulu sebelum mengamati contoh.</p></div><span className="qiraah-heading-mark">📘</span></div>
    <article className="qiraah-definition-box"><span>DEFINISI</span><p>{qiraahDeep.definition}</p></article>
    <div className="qiraah-theory-grid">{qiraahDeep.theory.map((item,i)=><article className="qiraah-theory-card" key={item.title}><span className="qiraah-analysis-number">{String(i+1).padStart(2,'0')}</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div>
    <article className="qiraah-rule-table-card"><div className="qiraah-table-heading"><div><span className="qiraah-step">RINGKASAN KAIDAH</span><h3>Posisi dan hukum i'rab</h3></div><span>جَدْوَلُ الْقَوَاعِدِ</span></div><div className="qiraah-table-scroll"><table className="qiraah-rule-table"><thead><tr><th>Unsur</th><th>Fungsi</th><th>Hukum / i'rab</th></tr></thead><tbody>{qiraahDeep.ruleTable.map((row,i)=><tr key={`${row.term}-${i}`}><td>{row.term}</td><td>{row.function}</td><td>{row.irab}</td></tr>)}</tbody></table></div></article>
   </section>
   <section className="qiraah-examples-section">
    <div className="qiraah-section-heading"><div><span className="qiraah-step">03 • AT-TAFṢĪL / التَّفْصِيلُ</span><h2>Contoh kalimat dan analisis</h2><p>Setiap kalimat dilengkapi harakat, terjemahan, penjelasan fungsi kata, dan kedudukan i'rab.</p></div><span className="qiraah-example-count">{qiraahDeep.examples.length} CONTOH</span></div>
    <div className="qiraah-examples-grid">{qiraahDeep.examples.map((example,i)=><article className="qiraah-example-card qiraah-example-detailed" key={`${themeId}-${i}`}>
      <div className="qiraah-example-top"><span>CONTOH {String(i+1).padStart(2,'0')}</span><b>{example.focus}</b></div>
      <div className="qiraah-example-arabic arabic" dir="rtl" lang="ar">{example.arabic}</div>
      <div className="qiraah-example-translation"><span>TERJEMAHAN</span><p>{example.translation}</p></div>
      <div className="qiraah-example-analysis"><span>BEDAH SUSUNAN</span><p>{example.analysis}</p></div>
      <div className="qiraah-table-scroll"><table className="qiraah-parts-table"><thead><tr><th>Kata / frasa</th><th>Fungsi Nahwu</th><th>Kedudukan i'rab</th></tr></thead><tbody>{example.parts.map((part,j)=><tr key={`${part.term}-${j}`}><td className="arabic" dir="rtl" lang="ar">{part.term}</td><td>{part.function}</td><td>{part.irab}</td></tr>)}</tbody></table></div>
     </article>)}</div>
   </section>
   <section className="qiraah-fawaid-section">
    <div className="qiraah-section-heading"><div><span className="qiraah-step">04 • FAWĀ'ID / الْفَوَائِدُ</span><h2>Catatan penting dan pengecualian</h2><p>Perhatikan hal-hal berikut agar tidak keliru ketika menerapkan kaidah.</p></div><span className="qiraah-fawaid-mark">!</span></div>
    <div className="qiraah-fawaid-list">{qiraahDeep.fawaid.map((note,i)=><article className="qiraah-fawaid-item" key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{note}</p></article>)}</div>
   </section>
   <section className="qiraah-takeaway-card">
    <div><span className="qiraah-step">05 • KHULĀṢAH / الْخُلَاصَةُ</span><h2>Rangkuman yang perlu diingat</h2></div>
    <div className="qiraah-takeaway-list">{qiraahLesson.takeaways.map((item,i)=><div className="qiraah-takeaway-item" key={item}><span><Check size={16}/></span><p>{item}</p></div>)}</div>
   </section>
   <section className="qiraah-quiz-cta"><div><span>LANGKAH BERIKUTNYA • PETA KUIS</span><h2>Sudah memahami materi Bab { ["I","II","III","IV","V","VI","VII","VIII"][themeId-1] }?</h2><p>Uji pemahamanmu melalui 20 soal pilihan ganda tentang {activeTheme.title}. Kamu dapat kembali membaca materi kapan saja.</p></div><button className="btn btn-primary btn-lg" onClick={()=>enterQuiz(themeId)}>Mulai Kuis Bab { ["I","II","III","IV","V","VI","VII","VIII"][themeId-1] } <ArrowRight size={17}/></button></section>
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

 {page==='teacher'&&<TeacherDashboard rows={user?.id.startsWith('demo-')?demoTeacherRows:teacherRows} loading={teacherLoading} error={teacherError} isDemo={Boolean(user?.id.startsWith('demo-'))}/>}

 </main></div>{authOpen&&<AuthModal {...{setAuthOpen,authRole,setAuthRole,authMode,setAuthMode,email,setEmail,password,setPassword,fullName,setFullName,login,authError,busy}}/>}</div>
}

function NouriLogoMark(){return <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M23 20C10 4 2 14 8 27c3 7 10 10 19 7M41 20C54 4 62 14 56 27c-3 7-10 10-19 7" fill="#f4fdff" stroke="#76cce8" strokeWidth="2.5"/><path d="M25 14Q21 5 17 5M39 14Q43 5 47 5" fill="none" stroke="#278fc3" strokeWidth="2.5" strokeLinecap="round"/><circle cx="16.5" cy="5" r="2.5" fill="#ffd66f"/><circle cx="47.5" cy="5" r="2.5" fill="#ffd66f"/><ellipse cx="32" cy="34" rx="17" ry="20" fill="#62c6eb" stroke="#218fc4" strokeWidth="2.5"/><ellipse cx="26" cy="31" rx="4" ry="5" fill="white"/><ellipse cx="38" cy="31" rx="4" ry="5" fill="white"/><circle cx="27" cy="32" r="2" fill="#17466a"/><circle cx="37" cy="32" r="2" fill="#17466a"/><path d="M28 41Q32 45 36 41" fill="none" stroke="#e7a44e" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="32" cy="51" rx="10" ry="6" fill="#ffd76c" stroke="#e4b54e" strokeWidth="2"/></svg>}
function TeacherCharacterIcon(){return <svg className="role-character-svg teacher-character-svg" viewBox="0 0 64 64" role="img" aria-label="Ilustrasi guru dewasa berkacamata dan membawa buku"><circle cx="32" cy="32" r="31" fill="#e6f2f3"/><path d="M10 61Q12 43 25 41H40Q53 44 55 61Z" fill="#176f78"/><path d="M24 40L32 49L40 40L45 61H19Z" fill="#f5f8f4"/><rect x="22" y="12" width="20" height="27" rx="9" fill="#d99b72"/><path d="M21 17Q21 5 32 5Q44 5 44 17V20H21Z" fill="#18324c"/><path d="M20 19Q32 15 44 19" stroke="#18324c" strokeWidth="4" strokeLinecap="round"/><path d="M22 24H29M35 24H42" stroke="#203a4b" strokeWidth="2.2" strokeLinecap="round"/><circle cx="28" cy="25" r="4.5" fill="none" stroke="#203a4b" strokeWidth="1.8"/><circle cx="36" cy="25" r="4.5" fill="none" stroke="#203a4b" strokeWidth="1.8"/><path d="M32 25H32.5" stroke="#203a4b" strokeWidth="2"/><path d="M28 33Q32 36 36 33" fill="none" stroke="#8a4d3d" strokeWidth="1.8" strokeLinecap="round"/><rect x="38" y="43" width="18" height="14" rx="2" transform="rotate(-8 38 43)" fill="#e8b95b" stroke="#a9782d" strokeWidth="1.5"/><path d="M47 43V56" stroke="#fff4d6" strokeWidth="1.3"/></svg>}
function StudentCharacterIcon(){return <svg className="role-character-svg student-character-svg" viewBox="0 0 64 64" role="img" aria-label="Ilustrasi murid muda berseragam dan membawa tas"><circle cx="32" cy="32" r="31" fill="#fff1d8"/><path d="M12 61Q13 43 25 42H40Q52 44 53 61Z" fill="#318bd0"/><path d="M22 43L32 51L42 43L45 61H19Z" fill="#f9fcff"/><rect x="22" y="13" width="20" height="27" rx="9" fill="#e9b48c"/><path d="M21 23Q18 8 32 8Q46 8 43 24L40 19Q32 14 24 20Z" fill="#4a3028"/><circle cx="27" cy="27" r="1.8" fill="#273c50"/><circle cx="37" cy="27" r="1.8" fill="#273c50"/><path d="M28 34Q32 38 36 34" fill="none" stroke="#a45b4b" strokeWidth="2" strokeLinecap="round"/><path d="M17 44Q9 42 10 53L14 60H21L21 46ZM47 44Q55 42 54 53L50 60H43L43 46Z" fill="#f2b94f" stroke="#d9952c" strokeWidth="1.5"/><rect x="25" y="45" width="14" height="11" rx="2" fill="#fff" stroke="#d6e7f4"/><path d="M32 46V55" stroke="#4c9ad2" strokeWidth="1.3"/></svg>}

function LoginPortal(props:{authRole:'student'|'teacher';setAuthRole:(v:'student'|'teacher')=>void;authMode:'login'|'register';setAuthMode:(v:'login'|'register')=>void;email:string;setEmail:(v:string)=>void;password:string;setPassword:(v:string)=>void;fullName:string;setFullName:(v:string)=>void;login:(e:FormEvent)=>void;authError:string;busy:boolean}){
 return <div className="login-portal">
  <div className="login-orb login-orb-a"/><div className="login-orb login-orb-b"/><div className="login-spark login-spark-a">✦</div><div className="login-spark login-spark-b">✧</div>
  <div className="login-top"><div className="login-brand"><span className="login-brand-mark"><NouriLogoMark/></span><span><b>AL-LUGHAH</b><small>EXPLORER</small></span></div><div className="login-top-note"><span className="online-dot"/> RUANG PETUALANGAN BAHASA ARAB</div></div>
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
     <button type="button" className={`login-role ${props.authRole==='student'?'active':''}`} onClick={()=>props.setAuthRole('student')}><span className="login-role-art role-student role-student-art"><StudentCharacterIcon/></span><span className="login-role-copy"><b>Murid</b><small>Mulai belajar</small></span>{props.authRole==='student'&&<Check className="role-check" size={17}/>}</button>
     <button type="button" className={`login-role ${props.authRole==='teacher'?'active':''}`} onClick={()=>{props.setAuthRole('teacher');props.setAuthMode('login')}}><span className="login-role-art role-teacher role-teacher-art"><TeacherCharacterIcon/></span><span className="login-role-copy"><b>Guru</b><small>Pantau kelas</small></span>{props.authRole==='teacher'&&<Check className="role-check" size={17}/>}</button>
    </div>
    <form className="login-form" onSubmit={props.login}>
     {props.authMode==='register'&&props.authRole==='student'&&<label>Nama lengkap<input required value={props.fullName} onChange={e=>props.setFullName(e.target.value)} placeholder="Masukkan nama lengkap"/></label>}
     <label>Email<input required type="email" value={props.email} onChange={e=>props.setEmail(e.target.value)} placeholder="nama@email.com"/></label>
     <label>Kata sandi<input required minLength={6} type="password" value={props.password} onChange={e=>props.setPassword(e.target.value)} placeholder={props.authRole==='teacher'?'Password akun guru':'Minimal 6 karakter'}/></label>
     {props.authError&&<div className="auth-error">{props.authError}</div>}
     <button className="login-submit" disabled={props.busy}>{props.busy?'Memproses...':props.authMode==='login'?'Masuk ke petualangan':'Daftar sekarang'} <ArrowRight size={18}/></button>
    </form>
    {props.authRole==='student'&&<div className="login-switch">{props.authMode==='login'?'Belum punya akun?':'Sudah punya akun?'} <button type="button" onClick={()=>props.setAuthMode(props.authMode==='login'?'register':'login')}>{props.authMode==='login'?'Daftar di sini':'Masuk'}</button></div>}
    {!isCloudEnabled&&<div className="login-demo"><b>Akun demo sementara</b><span>Murid: murid@allughah.id · belajar123</span><span>Guru: guru@allughah.id · lovacantik</span><small>Data demo hanya berlaku selama sesi dan tidak masuk daftar murid resmi.</small></div>}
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
function TeacherDashboard({rows,loading,error,isDemo}:{rows:TeacherStudentRow[];loading:boolean;error:string;isDemo:boolean}){
 const totalXp=rows.reduce((sum,row)=>sum+(row.progress?.xp||0),0)
 const activeCount=rows.filter(row=>row.updated_at&&Date.now()-new Date(row.updated_at).getTime()<=7*86400000).length
 const nahwuDone=rows.reduce((sum,row)=>sum+(row.progress?.completed?.length||0),0)
 const istimaDone=rows.reduce((sum,row)=>sum+(row.progress?.istimaCompleted?.length||0),0)
 const formatDate=(value:string|null)=>value?new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'Belum ada aktivitas'
 const gameNames:Record<string,string>={snakes:'Ular Tangga Arab',map:'Explorer Map',match:'Word Match',stickman:'Stickman Dash',blast:'Block Blast',world:'Tebak Gambar',obby:'Arabic Escape Room',memory:'Memory Cards',hunt:'Word Hunt',builder:'Sentence Builder'}
 return <div className="teacher-dashboard"><div className="teacher-dashboard-hero"><div><span className="teacher-eyebrow">RUANG PENDIDIK • AL-LUGHAH EXPLORER</span><h1>Dashboard Guru</h1><p>Pantau perkembangan Nahwu, Istima’, XP, dan riwayat belajar murid dalam satu tempat.</p></div><div className="teacher-hero-brand"><NouriLogoMark/><span><b>Panel Pemantauan</b><small>Data belajar murid</small></span></div></div>
 {isDemo&&<div className="teacher-alert demo-alert"><ShieldCheck size={18}/><span><b>Mode demo sementara.</b> Data contoh di bawah hanya simulasi dalam sesi ini. Tidak disimpan ke database maupun daftar murid resmi.</span></div>}
 {error&&<div className="teacher-alert teacher-error"><ShieldCheck size={18}/><span>Data murid belum dapat dimuat: {error}. Pastikan kolom email pada profiles sudah ditambahkan dan jalankan SQL migrasi pada folder supabase.</span></div>}
 <div className="teacher-kpi-grid"><Metric icon={<GraduationCap/>} label={isDemo?"Contoh murid":"Murid terdaftar"} value={String(rows.length)} detail={isDemo?"Data simulasi sesi demo":"Akun murid pada sistem"} tone="blue"/><Metric icon={<Activity/>} label="Aktif 7 hari" value={String(activeCount)} detail="Berdasarkan aktivitas terakhir" tone="green"/><Metric icon={<Zap/>} label={isDemo?"Contoh total XP":"Total XP murid"} value={`${totalXp} XP`} detail={isDemo?"Bukan data akun resmi":"Akumulasi seluruh murid"} tone="gold"/><Metric icon={<BookOpenCheck/>} label="Materi diselesaikan" value={`${nahwuDone+istimaDone}`} detail={`${nahwuDone} Nahwu • ${istimaDone} Istima’`} tone="purple"/></div>
 <section className="teacher-students-panel"><div className="teacher-panel-heading"><div><span className="teacher-eyebrow">{isDemo?"PRATINJAU DATA SIMULASI":"DATA PESERTA DIDIK"}</span><h2>{isDemo?"Contoh tampilan progres":"Daftar murid resmi"}</h2><p>{isDemo?"Contoh ini hanya untuk melihat bentuk dashboard; tidak dihitung sebagai akun murid terdaftar.":"Pilih satu murid untuk melihat riwayat penyelesaian materi dan mini games."}</p></div><span className="teacher-count-pill">{isDemo?"SIMULASI":`${rows.length} akun`}</span></div>
 {loading?<div className="teacher-empty"><span className="teacher-loading-dot"/>Memuat data murid…</div>:rows.length===0?<div className="teacher-empty"><div>📚</div><b>Belum ada data murid</b><p>{isDemo?'Mode demo tidak menambahkan akun contoh ke daftar murid resmi. Hubungkan Supabase untuk memantau akun murid yang terdaftar.':'Murid yang sudah mendaftar akan muncul di sini. Akun demo tidak dimasukkan ke daftar ini.'}</p></div>:<div className="teacher-student-list"><div className="teacher-student-grid teacher-student-head"><span>{isDemo?"Contoh murid":"Nama murid"}</span><span>Progres Nahwu</span><span>Progres Istima’</span><span>XP</span><span>Aktivitas</span></div>{rows.map(row=>{const p=row.progress||defaultProgress;const nahwu=p.completed||[];const istima=p.istimaCompleted||[];const lastActive=row.updated_at?Date.now()-new Date(row.updated_at).getTime()<=7*86400000:false;const games=Object.entries(p.gameProgress||{}).filter(([,v])=>(v?.completedLevels?.length||0)>0);return <details className="teacher-student-detail" key={row.user_id}><summary className="teacher-student-grid"><span className="teacher-student-name"><i>{(row.profiles.full_name||'M').slice(0,1).toUpperCase()}</i><span><b>{row.profiles.full_name}</b><small>{row.profiles.email||'Email belum tercatat'}</small></span></span><span className="teacher-progress-cell"><i><b style={{width:`${Math.round(nahwu.length/8*100)}%`}}/></i><small>{nahwu.length}/8 bab</small></span><span className="teacher-progress-cell"><i className="istima"><b style={{width:`${Math.round(istima.length/8*100)}%`}}/></i><small>{istima.length}/8 bab</small></span><strong className="teacher-xp">{p.xp||0} XP</strong><span className={`teacher-activity ${lastActive?'is-active':''}`}>{row.updated_at?(lastActive?'Aktif':'Tidak aktif'):'Belum mulai'}</span></summary><div className="teacher-student-history"><div><b>Riwayat Nahwu</b><p>{nahwu.length?nahwu.map(id=>themes.find(t=>t.id===id)?.title||`Bab ${id}`).join(' • '):'Belum menyelesaikan bab Nahwu.'}</p></div><div><b>Riwayat Istima’</b><p>{istima.length?istima.map(id=>`Bab ${id}`).join(' • '):'Belum menyelesaikan bab Istima’.'}</p></div><div><b>Mini Games selesai</b><p>{games.length?games.map(([id,g])=>`${gameNames[id]||id}: ${g.completedLevels.length} level`).join(' • '):'Belum ada level mini games yang diselesaikan.'}</p></div><div><b>Aktivitas terakhir</b><p>{formatDate(row.updated_at)}</p></div></div></details>})}</div>}
 </section><div className="teacher-dashboard-footnote"><ShieldCheck size={16}/><span>Akun guru hanya memiliki akses pemantauan. Menu kuis dan Mini Games tidak ditampilkan pada panel ini.</span></div></div>
}

function Metric({icon,label,value,detail,tone}:{icon:ReactNode;label:string;value:string;detail:string;tone:string}){return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div><small>{label}</small><b>{value}</b><span>{detail}</span></div></div>}
function PageHeading({eyebrow,title,desc}:{eyebrow:string;title:string;desc:string}){return <div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>}
function ThemeCard({theme,done,onClick,progress}:{theme:(typeof themes)[number];done:boolean;onClick:()=>void;progress:number}){return <button className="theme-card" onClick={onClick}><div className="theme-card-top"><div className={`theme-icon ${theme.color}`}>{theme.icon}</div>{done?<span className="done-tag"><Check size={12}/> SELESAI</span>:<span className="theme-number">0{theme.id}</span>}</div><div className="theme-title">{theme.title}</div><div className="arabic theme-arabic">{theme.arabic}</div><p>{theme.subtitle}</p><div className="theme-card-bottom"><div className="mini-progress"><span style={{width:`${progress}%`}}/></div><small>{Math.round(progress)}%</small><ChevronRight size={16}/></div></button>}
function AuthModal(props:{setAuthOpen:(v:boolean)=>void;authRole:'student'|'teacher';setAuthRole:(v:'student'|'teacher')=>void;authMode:'login'|'register';setAuthMode:(v:'login'|'register')=>void;email:string;setEmail:(v:string)=>void;password:string;setPassword:(v:string)=>void;fullName:string;setFullName:(v:string)=>void;login:(e:FormEvent)=>void;authError:string;busy:boolean}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)props.setAuthOpen(false)}}><motion.div className="auth-modal" initial={{opacity:0,y:18,scale:.98}} animate={{opacity:1,y:0,scale:1}}><button className="modal-close" onClick={()=>props.setAuthOpen(false)}><X size={19}/></button><div className="auth-brand"><div className="brand-mark brand-mark-nouri"><NouriLogoMark/></div></div><div className="eyebrow">{props.authMode==='login'?'SELAMAT DATANG KEMBALI':'MULAI PETUALANGANMU'}</div><h2>{props.authMode==='login'?'Masuk ke akunmu':'Buat akun baru'}</h2><p className="auth-subtitle">{props.authMode==='login'?'Lanjutkan perjalanan belajarmu.':'Bergabung dan mulai belajar bahasa Arab.'}</p><div className="role-switch role-cards"><button type="button" className={props.authRole==='teacher'?'selected':''} onClick={()=>{props.setAuthRole('teacher');props.setAuthMode('login')}}><span className="auth-role-icon auth-role-teacher"><TeacherCharacterIcon/></span><span><b>Guru</b><small>Ruang pendidik</small></span></button><button type="button" className={props.authRole==='student'?'selected':''} onClick={()=>props.setAuthRole('student')}><span className="auth-role-icon auth-role-student"><StudentCharacterIcon/></span><span><b>Murid</b><small>Ruang belajar</small></span></button></div><form onSubmit={props.login}>{props.authMode==='register'&&props.authRole==='student'&&<label>Nama lengkap<input required value={props.fullName} onChange={e=>props.setFullName(e.target.value)} placeholder="Nama lengkap"/></label>}<label>Email<input required type="email" value={props.email} onChange={e=>props.setEmail(e.target.value)} placeholder="nama@email.com"/></label><label>Kata sandi<input required type="password" value={props.password} onChange={e=>props.setPassword(e.target.value)} placeholder={props.authRole==='teacher'?'Password akun guru':'Kata sandi akun'}/></label>{props.authError&&<div className="auth-error">{props.authError}</div>}<button className="btn btn-primary auth-submit" disabled={props.busy}>{props.busy?'Memproses...':props.authMode==='login'?'Masuk':'Daftar sekarang'} <ArrowRight size={17}/></button></form>{props.authRole==='student'&&<div className="auth-toggle">{props.authMode==='login'?'Belum punya akun?':'Sudah punya akun?'} <button type="button" onClick={()=>props.setAuthMode(props.authMode==='login'?'register':'login')}>{props.authMode==='login'?'Daftar':'Masuk'}</button></div>}{!isCloudEnabled&&<div className="demo-box"><b>Akun demo sementara</b><span>Murid: murid@allughah.id · belajar123</span><span>Guru: guru@allughah.id · lovacantik</span><small>Data demo hanya disimpan selama sesi.</small></div>}</motion.div></div>}
