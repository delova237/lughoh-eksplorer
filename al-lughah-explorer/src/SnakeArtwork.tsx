import {useId} from 'react'

type P=[number,number]
type Curve=[P,P,P,P]
const point=(n:number):P=>{const r=Math.floor((n-1)/10),o=(n-1)%10;return [(r%2===0?o:9-o)*10+5,(9-r)*10+5]}
const curves:Record<number,Curve[]> = {
 19:[[[15,85],[15,91],[24,94],[31,90]],[[31,90],[39,84],[43,98],[54,94]],[[54,94],[62,90],[68,96],[75,95]]],
 35:[[[55,65],[48,57],[45,77],[35,69]],[[35,69],[28,63],[23,76],[17,72]],[[17,72],[10,68],[8,74],[5,75]]],
 68:[[[75,35],[67,43],[85,45],[80,53]],[[80,53],[73,62],[93,64],[85,75]]],
 83:[[[25,15],[30,14],[30,27],[39,26]],[[39,26],[48,20],[47,37],[55,35]]],
 92:[[[85,5],[95,10],[77,13],[85,18]],[[85,18],[89,21],[85,24],[85,25]]],
 98:[[[25,5],[18,8],[13,13],[16,16]],[[16,16],[21,21],[14,22],[15,25]]]
}
const palettes=[
 {light:'#b0f6c2',mid:'#32b98f',dark:'#13775f',stripe:'#e2ffad',belly:'#fff0b2'},
 {light:'#ffc595',mid:'#f47b72',dark:'#bc4b5c',stripe:'#ffd497',belly:'#fff0bb'},
 {light:'#b3f4f6',mid:'#36bccc',dark:'#237b9e',stripe:'#d7fbbd',belly:'#e3ffe8'},
 {light:'#fff6a1',mid:'#f4bf45',dark:'#ce8434',stripe:'#ffe9ba',belly:'#fff8d5'},
 {light:'#dcf7a3',mid:'#75c459',dark:'#398352',stripe:'#fff6b0',belly:'#fff7c8'},
 {light:'#f9c9ab',mid:'#ef8a69',dark:'#b34d51',stripe:'#ffd597',belly:'#ffebbd'}
]
const sample=(segments:Curve[])=>segments.flatMap(([a,b,c,d],i)=>Array.from({length:31},(_,j)=>{
 const t=j/30,u=1-t
 return [u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]] as P
 }).filter((_,j)=>i===0||j>0))
const path=(pts:P[])=>pts.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
const widthAt=(t:number)=>t<.68?1.65+Math.sin(t*Math.PI)*.25:Math.max(.17,1.85*(1-t)/.32)

export function SnakeArtwork({snakes,ladders}:{snakes:Record<number,number>;ladders:Record<number,number>}){
 const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const id=(n:string)=>uid+n
 const url=(n:string)=>`url(#${id(n)})`
 return <svg className="mg-snake-artwork" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
 <defs>
  <linearGradient id={id('wood')} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop stopColor="#ffda89"/><stop offset=".5" stopColor="#db984d"/><stop offset="1" stopColor="#f6c078"/></linearGradient>
  {palettes.map((p,i)=><linearGradient key={i} id={id('snake'+i)} x1="0" y1="0" x2=".85" y2="1"><stop stopColor={p.light}/><stop offset=".34" stopColor={p.mid}/><stop offset=".75" stopColor={p.mid}/><stop offset="1" stopColor={p.dark}/></linearGradient>)}
 </defs>
 {Object.entries(ladders).map(([a,b])=>{const p=point(+a),q=point(b),dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy),ox=-dy/len*1.3,oy=dx/len*1.3
 const rungs=Array.from({length:Math.max(3,Math.round(len/3.2))},(_,i)=>i)
 return <g key={a} strokeLinecap="round" strokeLinejoin="round">
 {[-1,1].map(s=><g key={s}><line x1={p[0]+s*ox} y1={p[1]+s*oy} x2={q[0]+s*ox} y2={q[1]+s*oy} stroke="#945d39" strokeWidth="1.65"/><line x1={p[0]+s*ox} y1={p[1]+s*oy} x2={q[0]+s*ox} y2={q[1]+s*oy} stroke={url('wood')} strokeWidth="1.05"/></g>)}
 {rungs.map(i=>{const t=(i+1)/(rungs.length+1),x=p[0]+dx*t,y=p[1]+dy*t;return <g key={i}><line x1={x-ox} y1={y-oy} x2={x+ox} y2={y+oy} stroke="#945d39" strokeWidth="1.1"/><line x1={x-ox} y1={y-oy} x2={x+ox} y2={y+oy} stroke="#ffe1a1" strokeWidth=".65"/></g>})}
 </g>})}
 {Object.entries(snakes).map(([a,b],i)=>{
 const p=palettes[i%palettes.length],head=point(+a),tail=point(b),segments=curves[+a]||[[head,head,tail,tail]],pts=sample(segments)
 const normals=pts.map((v,j)=>{const prev=pts[Math.max(0,j-1)],next=pts[Math.min(pts.length-1,j+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1;return [-dy/len,dx/len] as P})
 const side=(s:number)=>pts.map(([x,y],j)=>{const w=widthAt(j/(pts.length-1));return [x+s*normals[j][0]*w,y+s*normals[j][1]*w] as P})
 const outline=path([...side(1),...side(-1).reverse()])+' Z'
 const clip='clip'+i,gradient='snake'+(i%palettes.length)
 return <g key={a} data-snake={a+'-'+b} strokeLinecap="round" strokeLinejoin="round">
  <defs><clipPath id={id(clip)}><path d={outline}/></clipPath></defs>
  <path d={outline} fill={url(gradient)} stroke={p.dark} strokeWidth=".42"/>
  <g clipPath={url(clip)}>
   {pts.filter((_,j)=>j>5&&j<pts.length-7&&j%7===0).map((pos,k)=>{const j=pts.indexOf(pos),n=normals[j],w=widthAt(j/(pts.length-1));return <path key={k} d={`M${pos[0]-n[0]*w*1.3} ${pos[1]-n[1]*w*1.3} Q${pos[0]+n[1]*.8} ${pos[1]-n[0]*.8} ${pos[0]+n[0]*w*1.3} ${pos[1]+n[1]*w*1.3}`} fill="none" stroke={p.stripe} strokeWidth=".7" opacity=".65"/>})}
   <path d={path(pts.map(([x,y],j)=>[x+normals[j][0]*.7,y+normals[j][1]*.7] as P))} fill="none" stroke={p.belly} strokeWidth=".65" opacity=".55"/>
  </g>
  <g transform={`translate(${head[0]} ${head[1]})`}>
   <path d="M-.15 2.5 L-.15 4.05 M-.15 4.05 L-.72 4.5 M-.15 4.05 L.45 4.48" stroke="#c44767" fill="none" strokeWidth=".39"/>
   <ellipse rx="3.2" ry="2.85" fill={url(gradient)} stroke={p.dark} strokeWidth=".43"/>
   <ellipse cy="1.12" rx="2.2" ry="1.25" fill={p.belly}/>
   {[-1,1].map(s=><g key={s}><ellipse cx={s*1.23} cy="-.65" rx=".94" ry="1.1" fill="#fffefb" stroke={p.dark} strokeWidth=".15"/><ellipse cx={s*1.15} cy="-.55" rx=".57" ry=".73" fill="#28353d"/><circle cx={s*1.15-.18} cy="-.83" r=".23" fill="white"/><ellipse cx={s*2.03} cy=".68" rx=".58" ry=".32" fill="#ff91aa" opacity=".8"/></g>)}
   <circle cx="-.43" cy=".66" r=".12" fill={p.dark}/><circle cx=".43" cy=".66" r=".12" fill={p.dark}/>
   <path d="M-.85 1.1 Q0 1.9 .85 1.1" fill="none" stroke="#704149" strokeWidth=".22"/>
   <path d="M-2.2 -1.55 Q-1.55 -2.2 -.65 -2.3" stroke="#ffffffaa" strokeWidth=".35" fill="none"/>
  </g>
 </g>})}
 </svg>
}
