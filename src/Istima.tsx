import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleX, Headphones, Play, RotateCcw, Sparkles, Volume2, LoaderCircle } from 'lucide-react'
import { themes } from './data'
import { istimaQuestions } from './istimaData'

type Props = {
  answers: Record<string, number>
  completed: number[]
  mascot?: ReactNode
  progressReady: boolean
  onAnswer: (chapterId: number, questionId: number, answerIndex: number, isCorrect: boolean, isLast: boolean) => void
  onRestart: (chapterId: number) => void
}

const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const answerLetters = ['A', 'B', 'C', 'D']
const answerKey = (chapterId: number, questionId: number) => `istima-${chapterId}-${questionId}`
const hasArabic = (value: string) => /[\u0600-\u06ff]/.test(value)

export default function Istima({ answers, completed, mascot, progressReady, onAnswer, onRestart }: Props) {
  const [activeChapter, setActiveChapter] = useState<number | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [completedPreview, setCompletedPreview] = useState<number | null>(null)
  const [audioState, setAudioState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle')
  const activeAudio = useRef<HTMLAudioElement | null>(null)

  const chapter = activeChapter === null ? null : themes.find(item => item.id === activeChapter) ?? null
  const questions = activeChapter === null ? [] : istimaQuestions[activeChapter] ?? []
  const question = questions[questionIndex]
  const currentKey = activeChapter === null || !question ? '' : answerKey(activeChapter, question.id)
  const selected = currentKey ? answers[currentKey] : undefined
  const isAnswered = selected !== undefined
  const isCorrect = isAnswered && selected === question?.answer
  const answeredCount = (chapterId: number) => (istimaQuestions[chapterId] ?? []).filter(item => answers[answerKey(chapterId, item.id)] !== undefined).length
  const correctCount = (chapterId: number) => (istimaQuestions[chapterId] ?? []).filter(item => answers[answerKey(chapterId, item.id)] === item.answer).length
  const totalAnswered = useMemo(() => Object.keys(answers).filter(key => key.startsWith('istima-')).length, [answers])
  const totalCorrect = useMemo(() => Object.entries(answers).filter(([key, value]) => {
    if (!key.startsWith('istima-')) return false
    const [, chapterId, questionId] = key.split('-')
    const item = istimaQuestions[Number(chapterId)]?.find(q => q.id === Number(questionId))
    return item?.answer === value
  }).length, [answers])

  useEffect(() => {
    return () => {
      activeAudio.current?.pause()
      activeAudio.current = null
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [activeChapter, questionIndex])

  const openChapter = (chapterId: number) => {
    const list = istimaQuestions[chapterId] ?? []
    const firstUnanswered = list.findIndex(item => answers[answerKey(chapterId, item.id)] === undefined)
    setAudioState('idle')
    if (firstUnanswered < 0) {
      setActiveChapter(null)
      setCompletedPreview(chapterId)
      return
    }
    setCompletedPreview(null)
    setQuestionIndex(firstUnanswered)
    setActiveChapter(chapterId)
  }

  const restart = (chapterId: number) => {
    if (!window.confirm(`Ulangi Bab ${roman[chapterId - 1]}? Semua jawaban pada bab ini akan direset. XP yang sudah diperoleh tetap tersimpan.`)) return
    activeAudio.current?.pause()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    onRestart(chapterId)
    setCompletedPreview(null)
    setAudioState('idle')
    setQuestionIndex(0)
    setActiveChapter(chapterId)
  }

  const playListeningAudio = (text: string) => {
    activeAudio.current?.pause()
    activeAudio.current = null
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setAudioState('loading')

    const speakWithDeviceVoice = () => {
      if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        setAudioState('error')
        return
      }
      const synth = window.speechSynthesis
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      const voices = synth.getVoices()
      const arabicVoice = voices.find(voice => /^ar([_-]|$)/i.test(voice.lang)) ||
        voices.find(voice => voice.lang.toLowerCase().includes('ar'))
      if (arabicVoice) {
        utterance.voice = arabicVoice
        utterance.lang = arabicVoice.lang
      } else {
        utterance.lang = 'ar'
      }
      utterance.rate = 0.82
      utterance.onstart = () => setAudioState('playing')
      utterance.onend = () => setAudioState('idle')
      utterance.onerror = () => setAudioState('error')
      synth.resume()
      synth.speak(utterance)
    }

    const remoteUrls = [
      `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=ar&q=${encodeURIComponent(text)}`,
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encodeURIComponent(text)}`
    ]
    let sourceIndex = 0
    let usedDeviceVoice = false

    const useDeviceVoiceOnce = () => {
      if (usedDeviceVoice) return
      usedDeviceVoice = true
      activeAudio.current?.pause()
      activeAudio.current = null
      speakWithDeviceVoice()
    }

    const tryRemoteAudio = () => {
      if (sourceIndex >= remoteUrls.length) {
        useDeviceVoiceOnce()
        return
      }
      const audio = new Audio(remoteUrls[sourceIndex])
      sourceIndex += 1
      audio.preload = 'auto'
      activeAudio.current = audio
      audio.onplaying = () => setAudioState('playing')
      audio.onended = () => setAudioState('idle')
      const moveToFallback = () => {
        if (activeAudio.current !== audio || usedDeviceVoice) return
        if (sourceIndex < remoteUrls.length) tryRemoteAudio()
        else useDeviceVoiceOnce()
      }
      audio.onerror = moveToFallback
      audio.play().catch(moveToFallback)
      window.setTimeout(() => {
        if (activeAudio.current === audio && audio.paused && audio.readyState === 0) moveToFallback()
      }, 6500)
    }

    tryRemoteAudio()
  }

  const choose = (index: number) => {
    if (activeChapter === null || !question || isAnswered) return
    onAnswer(activeChapter, question.id, index, index === question.answer, questionIndex === questions.length - 1)
  }

  const next = () => {
    if (!isAnswered) return
    setAudioState('idle')
    if (questionIndex < questions.length - 1) setQuestionIndex(value => value + 1)
    else {
      setActiveChapter(null)
      setCompletedPreview(activeChapter)
    }
  }

  if (!progressReady) {
    return (
      <div className="istima-loading">
        <div className="istima-loading-orb"><Headphones size={27} /></div>
        <h2>Menyiapkan latihan Istima...</h2>
        <p>Progres dan jawaban tersimpan sedang dimuat. Soal akan terbuka setelah data siap.</p>
      </div>
    )
  }

  if (completedPreview !== null) {
    const finishedChapter = themes.find(item => item.id === completedPreview)
    const finishedQuestions = istimaQuestions[completedPreview] ?? []
    const finishedCorrect = finishedQuestions.filter(item => answers[answerKey(completedPreview, item.id)] === item.answer).length
    return (
      <div className="istima-page">
        <button className="istima-back" onClick={() => setCompletedPreview(null)}><ArrowLeft size={16} /> Kembali ke peta Istima</button>
        <section className="istima-finished-card">
          <div className="istima-finished-icon">🏆</div>
          <span className="istima-kicker">LISTENING MISSION COMPLETED</span>
          <h1>Bab {roman[completedPreview - 1]} selesai!</h1>
          <h2>{finishedChapter?.title}</h2>
          <p>Kamu sudah menyelesaikan seluruh 10 soal Istima pada bab ini.</p>
          <div className="istima-finished-score"><b>{finishedCorrect}/10</b><span>jawaban benar</span></div>
          <button className="istima-primary-button" onClick={() => restart(completedPreview)}><RotateCcw size={15} /> Ulangi bab ini</button>
        </section>
      </div>
    )
  }

  if (activeChapter !== null && chapter && question) {
    const done = completed.includes(activeChapter) && answeredCount(activeChapter) === 10
    const chapterScore = correctCount(activeChapter)
    return (
      <div className="istima-page">
        <button className="istima-back" onClick={() => { setActiveChapter(null); setCompletedPreview(null); setAudioState("idle") }}><ArrowLeft size={16} /> Kembali ke peta Istima</button>
        <section className={`istima-chapter-hero istima-tone-${chapter.color}`}>
          <div className="istima-chapter-copy">
            <span className="istima-kicker">BAB {roman[activeChapter - 1]} · LISTENING MISSION</span>
            <h1>{chapter.title}</h1>
            <div className="istima-arabic-title" lang="ar" dir="rtl">{chapter.arabic}</div>
            <p>{chapter.summary}</p>
          </div>
          <div className="istima-chapter-mascot">{mascot ?? <span>✨</span>}</div>
        </section>

        <section className="istima-session">
          <div className="istima-session-top">
            <div>
              <span className="istima-kicker">AUDIO CHALLENGE</span>
              <h2>Soal {questionIndex + 1} <span>/ 10</span></h2>
            </div>
            <div className="istima-score-pill"><Check size={14} /> {chapterScore} benar</div>
          </div>
          <div className="istima-progress-track"><span style={{ width: `${(answeredCount(activeChapter) / 10) * 100}%` }} /></div>
          <div className="istima-progress-caption">
            <span>{answeredCount(activeChapter)} dari 10 soal terjawab</span>
            <span>{Math.round((answeredCount(activeChapter) / 10) * 100)}%</span>
          </div>

          <div className="istima-listen-panel">
            <div className="istima-listen-art"><span className="istima-sound-ring ring-one" /><span className="istima-sound-ring ring-two" /><div><Headphones size={34} /><span>♪</span></div></div>
            <div className="istima-listen-copy">
              <span className="istima-kicker">DENGARKAN DENGAN SAKSAMA</span>
              <h3>Perhatikan bunyi kalimat Arab</h3>
              <p>Audio tidak menampilkan teks bacaan. Dengarkan, pahami, lalu pilih jawaban yang paling tepat.</p>
              <button className="istima-play-button" onClick={() => playListeningAudio(question.audioText)} disabled={audioState === 'loading' || audioState === 'playing'}>
                <span>{audioState === 'loading' ? <LoaderCircle size={16} /> : audioState === 'playing' ? <Volume2 size={16} /> : <Play size={16} fill="currentColor" />}</span>
                {audioState === 'loading' ? 'Memuat audio...' : audioState === 'playing' ? 'Audio sedang diputar' : audioState === 'error' ? 'Coba putar lagi' : 'Putar audio Arab'}
                <small>{audioState === 'error' ? 'Audio tidak tersedia. Periksa koneksi dan coba lagi.' : 'Tekan untuk mendengarkan'}</small>
              </button>
            </div>
          </div>

          <div className="istima-question-block">
            <span className="istima-question-number">PERTANYAAN {String(question.id).padStart(2, '0')}</span>
            <h3>{question.prompt}</h3>
            <div className="istima-options">
              {question.options.map((option, index) => (
                <button
                  key={`${question.id}-${index}`}
                  className={`istima-option ${isAnswered && index === question.answer ? 'is-correct' : selected === index && !isCorrect ? 'is-wrong' : selected === index ? 'is-selected' : ''} ${isAnswered ? 'is-answered' : ''}`}
                  onClick={() => choose(index)}
                  disabled={isAnswered}
                >
                  <span className="istima-option-letter">{answerLetters[index]}</span>
                  <span className={hasArabic(option) ? 'istima-option-arabic' : ''} dir={hasArabic(option) ? 'rtl' : 'auto'}>{option}</span>
                  {isAnswered && index === question.answer && <Check size={17} />}
                </button>
              ))}
            </div>

            {isAnswered && (
              <section className={`istima-feedback ${isCorrect ? 'istima-feedback-correct' : 'istima-feedback-wrong'}`} aria-live="polite">
                <div className="istima-feedback-icon">
                  {isCorrect ? <Check size={18} /> : <CircleX size={18} />}
                </div>
                <div className="istima-feedback-content">
                  <b className="istima-result-label">{isCorrect ? 'BENAR! Jawaban kamu tepat.' : 'BELUM TEPAT. Tidak apa-apa, pelajari jawaban yang benar.'}</b>
                  {!isCorrect && (
                    <div className="istima-correct-answer">
                      Jawaban benar: <strong>{answerLetters[question.answer]}.</strong>{' '}
                      <span dir="auto">{question.options[question.answer]}</span>
                    </div>
                  )}
                  <div className="istima-analysis-title">ANALISIS JAWABAN</div>
                  <p>{question.analysis}</p>
                </div>
              </section>
            )}
          </div>

          {done && (
            <div className="istima-complete-banner">
              <div className="istima-complete-star">🏆</div>
              <div><b>Bab berhasil diselesaikan!</b><p>Kamu sudah menuntaskan 10 soal Istima pada bab ini dan memperoleh {chapterScore} jawaban benar.</p></div>
              <Sparkles size={22} />
            </div>
          )}

          <div className="istima-session-actions">
            <button className="istima-secondary-button" onClick={() => restart(activeChapter)}><RotateCcw size={15} /> Ulangi bab</button>
            <button className="istima-primary-button" onClick={next} disabled={!isAnswered}>
              {questionIndex === questions.length - 1 ? 'Kembali ke peta Istima' : 'Soal berikutnya'} <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="istima-page">
      <section className="istima-hero">
        <div className="istima-hero-copy">
          <span className="istima-kicker">مَهَارَةُ الِاسْتِمَاعِ · LISTENING ADVENTURE</span>
          <h1>Istima <span>Explorer</span></h1>
          <p>Asah pendengaran bahasa Arab melalui delapan bab. Dengarkan kalimat, dialog, dan cerita pendek, lalu jawab tantangannya.</p>
          <div className="istima-hero-chips"><span><Headphones size={14} /> 8 Bab</span><span><Volume2 size={14} /> 80 Soal Audio</span><span><Sparkles size={14} /> 4 Pilihan Jawaban</span></div>
        </div>
        <div className="istima-hero-art">
          <div className="istima-hero-orbit orbit-a" /><div className="istima-hero-orbit orbit-b" />
          <div className="istima-mascot">{mascot ?? <span>✨</span>}</div>
          <div className="istima-mascot-caption">NOURI · LISTENING BUDDY</div>
        </div>
      </section>

      <section className="istima-overview">
        <div className="istima-overview-card"><span className="istima-overview-icon">🎧</span><div><small>PROGRES SOAL</small><b>{totalAnswered}/80</b><em>Soal telah dijawab</em></div></div>
        <div className="istima-overview-card"><span className="istima-overview-icon">⭐</span><div><small>JAWABAN BENAR</small><b>{totalCorrect}</b><em>Ketepatan menyimak</em></div></div>
        <div className="istima-overview-card"><span className="istima-overview-icon">🏆</span><div><small>BAB SELESAI</small><b>{completed.length}/8</b><em>Target pembelajaran</em></div></div>
      </section>

      <div className="istima-section-heading">
        <div><span className="istima-kicker">PILIH MISI MENYIMAK</span><h2>Listening Atlas</h2><p>Urutan bab mengikuti materi Nahwu pada Beranda dan Learning Atlas.</p></div>
        <span className="istima-total-badge">80 SOAL</span>
      </div>

      <div className="istima-chapter-grid">
        {themes.map((item, index) => {
          const count = answeredCount(item.id)
          const score = correctCount(item.id)
          const isDone = completed.includes(item.id) && count === 10
          return (
            <article className={`istima-chapter-card istima-tone-${item.color}`} key={item.id}>
              <button className="istima-chapter-open" onClick={() => openChapter(item.id)}>
                <div className="istima-card-top"><span className="istima-card-number">BAB {roman[index]}</span><span className={`istima-card-status ${isDone ? 'complete' : ''}`}>{isDone ? '✓ SELESAI' : count ? `${count}/10 DIJAWAB` : 'BELUM DIMULAI'}</span></div>
                <div className="istima-card-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <div className="istima-card-arabic" lang="ar" dir="rtl">{item.arabic}</div>
                <p>{item.summary}</p>
                <div className="istima-card-progress"><span style={{ width: `${count * 10}%` }} /></div>
                <div className="istima-card-footer"><span>{count}/10 soal</span><b>{score} benar</b><ArrowRight size={15} /></div>
              </button>
              {isDone && <button className="istima-restart-link" onClick={() => restart(item.id)}><RotateCcw size={12} /> Ulangi bab</button>}
            </article>
          )
        })}
      </div>
      <div className="istima-note"><span>💡</span><p>Tips Nouri: dengarkan audio sampai selesai. Kamu boleh memutarnya kembali, tetapi jawaban yang sudah dipilih tidak dapat diubah.</p></div>
    </div>
  )
}
