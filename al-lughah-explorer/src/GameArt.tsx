import type {ReactElement} from 'react'
// Ilustrasi imut untuk tiap mini game (SVG, tanpa gambar eksternal)
const AR="'Amiri','Scheherazade New',serif"
export function GameArt({id,size=96}:{id:string;size?:number}){
 const u=`ga-${id}`
 const sh=<filter id={`${u}-s`} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.6" floodColor="#2b1a4a" floodOpacity=".28"/></filter>
 const body:Record<string,ReactElement>={
 snakes:<g filter={`url(#${u}-s)`}>
  <g><rect x="76" y="14" width="4.5" height="86" rx="2" fill="#a0612c"/><rect x="94" y="14" width="4.5" height="86" rx="2" fill="#a0612c"/>{[24,38,52,66,80].map(y=><rect key={y} x="77" y={y} width="21" height="4.5" rx="2" fill="#d99a52"/>)}<rect x="78" y="14" width="1.4" height="86" fill="#d99a52"/></g>
  <path d="M30 98 C8 98 8 74 30 74 C48 74 46 56 30 56 C16 56 18 36 36 34" fill="none" stroke="#2c8a42" strokeWidth="15" strokeLinecap="round"/>
  <path d="M30 98 C8 98 8 74 30 74 C48 74 46 56 30 56 C16 56 18 36 36 34" fill="none" stroke="#6bd36f" strokeWidth="11" strokeLinecap="round"/>
  <path d="M30 98 C8 98 8 74 30 74 C48 74 46 56 30 56 C16 56 18 36 36 34" fill="none" stroke="#c9f5b8" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round"/>
  <ellipse cx="40" cy="26" rx="17" ry="15" fill="#6bd36f" stroke="#2c8a42" strokeWidth="2"/><circle cx="33" cy="22" r="6" fill="#fff"/><circle cx="47" cy="22" r="6" fill="#fff"/><circle cx="34" cy="23" r="3.2" fill="#2b2140"/><circle cx="48" cy="23" r="3.2" fill="#2b2140"/><circle cx="35" cy="21.5" r="1.1" fill="#fff"/><circle cx="49" cy="21.5" r="1.1" fill="#fff"/><circle cx="27" cy="31" r="3" fill="#ff8fb0" opacity=".8"/><circle cx="53" cy="31" r="3" fill="#ff8fb0" opacity=".8"/><path d="M34 32 Q40 38 46 32" fill="none" stroke="#2b2140" strokeWidth="2" strokeLinecap="round"/><path d="M40 37 v7 M40 44 l-3 3 M40 44 l3 3" stroke="#ff4f6d" strokeWidth="1.6" strokeLinecap="round" fill="none"/>
  <g transform="rotate(-12 88 98)"><rect x="66" y="84" width="26" height="26" rx="6" fill="#fff6d8" stroke="#e5b25d" strokeWidth="2"/><circle cx="73" cy="91" r="2.4" fill="#d9462f"/><circle cx="85" cy="91" r="2.4" fill="#d9462f"/><circle cx="79" cy="97" r="2.4" fill="#d9462f"/><circle cx="73" cy="103" r="2.4" fill="#d9462f"/><circle cx="85" cy="103" r="2.4" fill="#d9462f"/></g></g>,
 match:<g filter={`url(#${u}-s)`}>
  <path d="M10 34 h24 a8 8 0 1 1 16 0 h14 v24 a8 8 0 1 0 0 16 v14 h-54z" fill="#4fb3ff" stroke="#2475c9" strokeWidth="2.5" strokeLinejoin="round"/>
  <path d="M60 22 h28 v22 a8 8 0 1 1 0 16 v28 h-28 v-14 a8 8 0 1 0 0 -16z" fill="#ffd54a" stroke="#d99a12" strokeWidth="2.5" strokeLinejoin="round" transform="translate(14 2)"/>
  <g transform="translate(34 66)">{[0,72,144,216,288].map(a=><ellipse key={a} cx="0" cy="-8" rx="6.5" ry="9.5" fill="#ff3b5c" stroke="#c71f43" strokeWidth="1.2" transform={`rotate(${a})`}/>)}<circle r="4.2" fill="#ffd54a"/><path d="M0 0 L9 -11" stroke="#fff3a8" strokeWidth="1.6" strokeLinecap="round"/></g>
  <g transform="translate(88 70) rotate(28)"><path d="M0 -17 C16 -9 16 11 0 18 C-16 11 -16 -9 0 -17z" fill="#4fcf5f" stroke="#2a9a3c" strokeWidth="2"/><path d="M0 -14 V16" stroke="#c9f5b8" strokeWidth="2" strokeLinecap="round"/></g>
  <path d="M20 14 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z M100 20 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#fff6a8"/></g>,
 'sentence-builder':<g filter={`url(#${u}-s)`}>
  <rect x="8" y="22" width="46" height="46" rx="9" fill="#ff5a4e" stroke="#c4382f" strokeWidth="2.5"/><rect x="12" y="25" width="38" height="9" rx="4" fill="#ff9c93" opacity=".7"/>
  <rect x="62" y="16" width="46" height="46" rx="9" fill="#ffd23f" stroke="#d99a12" strokeWidth="2.5" transform="rotate(8 85 39)"/>
  <rect x="34" y="62" width="46" height="46" rx="9" fill="#3a8dde" stroke="#2160a8" strokeWidth="2.5"/>
  <text x="31" y="58" textAnchor="middle" fontFamily={AR} fontSize="38" fontWeight="700" fill="#fff">ت</text>
  <text x="85" y="52" textAnchor="middle" fontFamily={AR} fontSize="36" fontWeight="700" fill="#7a4a00" transform="rotate(8 85 39)">ي</text>
  <text x="57" y="98" textAnchor="middle" fontFamily={AR} fontSize="38" fontWeight="700" fill="#fff">ب</text>
  <g><rect x="86" y="82" width="26" height="22" rx="3" fill="#ff7043" stroke="#c4492a" strokeWidth="2"/><circle cx="93" cy="82" r="3.4" fill="#ff7043" stroke="#c4492a" strokeWidth="1.6"/><circle cx="105" cy="82" r="3.4" fill="#ff7043" stroke="#c4492a" strokeWidth="1.6"/></g></g>,
 world:<g filter={`url(#${u}-s)`}>
  <rect x="8" y="14" width="84" height="72" rx="9" fill="#b9753a" stroke="#7a4518" strokeWidth="2.5"/><rect x="15" y="21" width="70" height="58" rx="5" fill="#8fd6ff"/>
  <path d="M15 66 Q38 48 56 62 T85 56 V79 H15z" fill="#7bd45a"/><path d="M15 72 Q45 60 85 70 V79 H15z" fill="#4fb843"/>
  <circle cx="70" cy="34" r="7" fill="#ffe066"/><rect x="34" y="46" width="6" height="22" rx="2" fill="#8a5a2b"/><circle cx="37" cy="40" r="13" fill="#3fbf55"/><circle cx="29" cy="46" r="8" fill="#56d46a"/><circle cx="45" cy="45" r="8" fill="#56d46a"/>
  <path d="M96 20 C96 4 120 4 118 22 C117 34 104 34 104 46" fill="none" stroke="#ffc400" strokeWidth="9" strokeLinecap="round"/><circle cx="104" cy="60" r="6" fill="#ffc400"/>
  <g transform="translate(24 94)"><ellipse cx="0" cy="0" rx="14" ry="13" fill="#ec2f3f" stroke="#a81523" strokeWidth="2"/><path d="M0 -12 q2 -8 8 -9" stroke="#6a3a1a" strokeWidth="2.4" fill="none" strokeLinecap="round"/><path d="M2 -12 q8 -6 12 0 q-6 4 -12 0z" fill="#4fcf5f"/><ellipse cx="-5" cy="-3" rx="3" ry="5" fill="#fff" opacity=".45"/></g>
  <rect x="58" y="92" width="48" height="20" rx="4" fill="#7a3fa8" stroke="#52277a" strokeWidth="2"/><rect x="62" y="96" width="40" height="3" rx="1.5" fill="#d9b3f5"/></g>,
 memory:<g filter={`url(#${u}-s)`}>
  <g transform="rotate(-9 38 52)"><rect x="8" y="14" width="56" height="76" rx="11" fill="#b06cff" stroke="#6d33c4" strokeWidth="2.5"/><rect x="14" y="20" width="44" height="64" rx="7" fill="none" stroke="#e6caff" strokeWidth="1.8"/><path d="M45 38 a15 15 0 1 0 0 30 a12 12 0 1 1 0 -30z" fill="#ffd54a" stroke="#d99a12" strokeWidth="1.4"/></g>
  <g transform="rotate(10 84 60)"><rect x="56" y="26" width="56" height="76" rx="11" fill="#8a4be0" stroke="#52239e" strokeWidth="2.5"/><rect x="62" y="32" width="44" height="64" rx="7" fill="none" stroke="#e6caff" strokeWidth="1.8"/><path d="M84 46 l5 9 10 2 -7 7 2 10 -10 -5 -10 5 2 -10 -7 -7 10 -2z" fill="#ffd54a" stroke="#d99a12" strokeWidth="1.4" strokeLinejoin="round"/></g>
  <path d="M16 100 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z M104 14 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#fff6a8"/></g>,
 hunt:<g filter={`url(#${u}-s)`}>
  <rect x="78" y="82" width="14" height="36" rx="7" fill="#8a4b1e" stroke="#5e2f0e" strokeWidth="2" transform="rotate(-42 85 100)"/>
  <circle cx="52" cy="52" r="42" fill="#ffcf4a" stroke="#c88a0a" strokeWidth="3"/><circle cx="52" cy="52" r="34" fill="#35b6e8" stroke="#1a7fb3" strokeWidth="2.5"/>
  {[[30,36,'س'],[52,36,'ب'],[74,36,'م'],[30,58,'ك'],[52,58,'ت'],[74,58,'ب']].map(([x,y,t])=><g key={String(x)+String(y)}><rect x={Number(x)-10} y={Number(y)-10} width="20" height="20" rx="5" fill={t==='ت'?'#ffe45c':'#fff3d6'} stroke="#c9a463" strokeWidth="1.2"/><text x={x} y={Number(y)+8} textAnchor="middle" fontFamily={AR} fontSize="20" fontWeight="700" fill="#5a3a0a">{t}</text></g>)}
  <path d="M26 30 Q34 14 54 12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6"/></g>}
 return <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="ga-art"><defs>{sh}</defs>{body[id]||<text x="60" y="76" textAnchor="middle" fontSize="56">🎮</text>}</svg>}
