import { createContext, useContext, useEffect, useRef } from 'react'

export const MAX_LIVES = 5
export type SessionControls = { lives:number; maxLives:number; loseLife:()=>number; restart:()=>void }
export const GameSessionContext = createContext<SessionControls>({lives:MAX_LIVES,maxLives:MAX_LIVES,loseLife:()=>MAX_LIVES,restart:()=>{}})
export const useGameSession = () => useContext(GameSessionContext)

// All scheduled actions belong to the mounted attempt; cancel on exit, retry or Game Over.
export function useGameTimers(){
 const timers=useRef(new Set<number>())
 const mounted=useRef(true)
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;timers.current.forEach(id=>window.clearTimeout(id));timers.current.clear()}},[])
 return (fn:()=>void,delay:number)=>{
  if(!mounted.current)return 0
  const id=window.setTimeout(()=>{timers.current.delete(id);if(mounted.current)fn()},delay)
  timers.current.add(id)
  return id
 }
}
