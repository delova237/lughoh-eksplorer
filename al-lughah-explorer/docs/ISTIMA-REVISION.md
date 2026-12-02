# Istima Revision — 8 Chapters / 80 Listening Questions

## Chapter alignment
The Istima chapter list follows the same eight topics used by the Home review cards and Learning Atlas:
1. Jumlah Ismiyyah
2. Jumlah Fi'liyyah
3. Kana wa Akhawatuha
4. Inna wa Akhawatuha
5. Zharaf Zaman dan Makan
6. Na't dan Man'ut
7. Mudhaf dan Mudhaf Ilaih
8. Tawaabi

Each chapter contains 10 listening-only questions. Each question presents an Arabic audio stimulus and four answer options (A–D). The Arabic stimulus transcript is not displayed to the learner.

## Feedback rule
- The learner's first selected option is stored and locked.
- When the selected answer is correct, the app displays the explanation for that correct answer only.
- When the selected answer is wrong, no option-by-option analysis and no explanation of the wrong option is displayed. The interface only confirms that the answer is locked and allows the learner to continue.
- Answers and completion status are saved in the existing progress object and synchronized through the existing Supabase progress flow when configured.

## Audio playback
Arabic audio is spoken using the browser Web Speech API (`speechSynthesis`) with the `ar-SA` language hint. The learner can replay the audio. Actual voice quality and availability depend on the Arabic voices installed in the browser/device.

## Progress and XP
- 10 XP for each first-time correct Istima answer.
- 25 XP once when a chapter is first completed.
- Restarting a chapter clears that chapter's answers and completion status but does not remove previously earned XP or grant the same reward again.
- The teacher overview shows separate Nahwu and Istima chapter completion progress.

## Scope
This revision keeps Learning Atlas at eight chapters and does not add Bab IX or Bab X.


## Feedback correction (V4)
- After any submitted answer, the correct option is highlighted and its analysis is displayed.
- If the learner chose the correct option, the heading says "Jawaban kamu benar!".
- If the learner chose a wrong option, the heading reveals only the correct option and then explains that correct option.
- The system never displays an explanation such as "option B is wrong" or analyzes distractors.
- The submitted answer remains locked; a neutral locked-answer note is shown.


## Mobile playback and confusing saved-answer status correction (V5)
- Removed the visible "Jawaban sudah terkunci" message from the Istima question screen. After a response, the selected option remains disabled as required, but the interface no longer displays confusing lock wording.
- After an answer, the correct option is highlighted and only its analysis is displayed. If the learner chose incorrectly, the correct answer is revealed with its analysis; distractors are not analyzed.
- When a learner reopens a chapter with partial progress, the app resumes at the first unanswered question. It no longer reopens a previously answered question as if it were a new question.
- When all ten questions in a chapter are answered, reopening the chapter displays a completion summary and an explicit restart action rather than reopening the last locked question.
- The Istima page waits for cloud progress hydration before showing the question list. This prevents a saved answer arriving late from unexpectedly locking the first question.
- Audio playback first attempts an online Arabic MP3 voice and then falls back to the device's Arabic speech synthesis when available. The online Google Translate TTS endpoint is unofficial and may be rate-limited or changed; device speech availability also depends on the installed voices.


## V6 — visible correct/incorrect feedback and answer analysis
- Every submitted answer immediately produces a visible result state: BENAR or BELUM TEPAT.
- For a wrong answer, the correct option and its text are shown.
- A clearly labeled ANALISIS JAWABAN section always displays the explanation for the correct answer. Distractor explanations are not shown.
- The Istima interface contains no "jawaban terkunci" message or lock-note component. The answer remains unchangeable after selection, but the interface focuses on learning feedback rather than a lock notice.
