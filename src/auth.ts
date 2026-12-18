// Autentikasi sisi klien: akun murid disimpan di localStorage perangkat ini, password di-hash SHA-256.
// Akun guru berasal dari VITE_TEACHER_USERNAME & VITE_TEACHER_PASSWORD_HASH (SHA-256 hex dari password).
export type AuthUser={id:string;name:string;email:string;role:'student'|'teacher'}
type Account={id:string;username:string;name:string;salt:string;hash:string;createdAt:string;updatedAt?:string}
const ACC='al-lughah-accounts',BASE='al-lughah-explorer-v2'
const env=import.meta.env as Record<string,string|undefined>
const T_USER=(env.VITE_TEACHER_USERNAME||'').trim().toLowerCase(),T_HASH=(env.VITE_TEACHER_PASSWORD_HASH||'').trim().toLowerCase()
const BAD='Username atau password salah.'
export const isLocalId=(id:string)=>/^(demo|local|teacher)-/.test(id)
export async function sha256(text:string){if(!crypto?.subtle)throw new Error('Browser tidak mendukung SHA-256 (gunakan HTTPS atau localhost).');const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}
const load=():Record<string,Account>=>{try{return JSON.parse(localStorage.getItem(ACC)||'{}')||{}}catch{return {}}}
const save=(a:Record<string,Account>)=>localStorage.setItem(ACC,JSON.stringify(a))
export const progressKeyFor=(u:{role:string;email:string;id:string}|null)=>u&&u.role==='student'&&!isLocalId(u.id)||u?.id.startsWith('local-')?`${BASE}:u:${u!.email}`:BASE
export async function registerStudent(username:string,name:string,password:string):Promise<AuthUser>{
 const u=username.trim().toLowerCase(),n=name.trim().replace(/\s+/g,' ')
 if(!/^[a-z0-9_.]{3,20}$/.test(u))throw new Error('Username 3–20 karakter: huruf, angka, titik, atau garis bawah.')
 if(n.length<2)throw new Error('Nama lengkap wajib diisi.')
 if(password.length<6)throw new Error('Password minimal 6 karakter.')
 const all=load();if(all[u]||u===T_USER)throw new Error('Username tidak tersedia, coba yang lain.')
 const salt=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('')
 const acc:Account={id:`local-${crypto.randomUUID?.()||salt}`,username:u,name:n,salt,hash:await sha256(salt+':'+password),createdAt:new Date().toISOString()}
 all[u]=acc;save(all);return {id:acc.id,name:acc.name,email:acc.username,role:'student'}}
export async function signIn(username:string,password:string):Promise<AuthUser>{
 const u=username.trim().toLowerCase()
 if(T_USER&&u===T_USER){if(T_HASH&&await sha256(password)===T_HASH)return {id:'teacher-local',name:env.VITE_TEACHER_NAME||'Guru',email:u,role:'teacher'};throw new Error(BAD)}
 const acc=load()[u];if(!acc||await sha256(acc.salt+':'+password)!==acc.hash)throw new Error(BAD)
 return {id:acc.id,name:acc.name,email:acc.username,role:'student'}}
export function validateSession(v:any):AuthUser|null{
 if(!v||typeof v.id!=='string')return null
 if(v.role==='teacher')return T_USER&&T_HASH&&v.id==='teacher-local'&&String(v.email).toLowerCase()===T_USER?{id:v.id,name:v.name||'Guru',email:T_USER,role:'teacher'}:null
 const acc=load()[String(v.email).toLowerCase()];return acc&&acc.id===v.id?{id:acc.id,name:acc.name,email:acc.username,role:'student'}:null}
export function touchActivity(key:string){const m=key.split(':u:')[1];if(!m)return;const a=load();if(a[m]){a[m].updatedAt=new Date().toISOString();save(a)}}
export function listStudentRows(){return Object.values(load()).map(a=>{let p:any={};try{p=JSON.parse(localStorage.getItem(`${BASE}:u:${a.username}`)||'{}')||{}}catch{}
 return {user_id:a.id,profiles:{full_name:a.name,email:'@'+a.username},progress:{xp:0,completed:[],istimaCompleted:[],answers:{},earned:[],...p},updated_at:a.updatedAt||null,created_at:a.createdAt}})}
