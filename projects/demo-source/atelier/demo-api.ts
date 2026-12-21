import {services,team,hours,isPast,dayOffset,localDay} from './catalog';
const KEY='codenest-demo-atelier-v1';
const seed=()=>({user:{name:'Demó Vendég',email:'vendeg@example.invalid'},isAdmin:true,bookings:[],waitlist:[],rewards:[],profile:null,points:250});
let state:any;try{state=JSON.parse(localStorage.getItem(KEY)||'null')||seed()}catch{state=seed()}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
export function resetDemo(){state=seed();persist()}
const response=(body:any,status=200)=>Promise.resolve(new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}}));
function slots(day:string,serviceId:string,staff:string,exclude=''){
 const s=services.find(s=>s.id===serviceId),h=hours(day);if(!s||!h||day<localDay()||day>dayOffset(90))return[];
 const out:{minute:number,staffId:string}[]=[];
 for(let minute=h.open;minute+s.duration+15<=h.close;minute+=15){if(isPast(day,minute))continue;for(const id of s.staff.filter(id=>staff==='any'||id===staff)){
  const conflict=state.bookings.some((b:any)=>b.id!==exclude&&b.status==='confirmed'&&b.day===day&&b.staff_id===id&&minute<b.minute+b.duration+15&&minute+s.duration+15>b.minute);
  if(!conflict)out.push({minute,staffId:id});
 }}return out;
}
// Explicitly local adapter for the original SalonApp API contract. No network
// requests, authentication, email, payments or production database are used.
export async function demoFetch(input:string,options:any={}){
 if(options.signal?.aborted)throw new DOMException('Aborted','AbortError');
 const url=new URL(input,location.origin);
 if(url.pathname!=='/api/salon')return response({error:'Ebben a demóban ez nem elérhető.'},404);
 if(options.method!=='POST'){
  if(url.searchParams.get('action')==='slots')return response({slots:slots(url.searchParams.get('day')||'',url.searchParams.get('service')||'',url.searchParams.get('staff')||'any',url.searchParams.get('exclude')||'')});
  return response({...state,adminBookings:state.bookings,adminWaitlist:state.waitlist,adminRewards:state.rewards.map((r:any)=>({...r,name:state.user.name})),profiles:state.profile?[{...state.profile,user_id:'demo'}]:[]});
 }
 const b=JSON.parse(options.body||'{}');
 if(b.action==='profile')state.profile={hair:b.hair,goal:b.goal,note:b.note,favorites:JSON.stringify(b.favorites||[])};
 else if(b.action==='book'||b.action==='reschedule'){
  const s=services.find(s=>s.id===b.serviceId);if(!s||!slots(b.day,b.serviceId,b.staffId,b.action==='reschedule'?b.id:'').some(slot=>slot.minute===b.minute&&slot.staffId===b.staffId))return response({error:'Az időpont közben foglalttá vált. Válassz másikat.'},409);
  if(!b.name?.trim()||!b.email?.trim()||!b.phone?.trim())return response({error:'Töltsd ki az elérhetőségeket mintaadatokkal.'},400);
  const booking={id:b.action==='reschedule'?b.id:crypto.randomUUID(),user_id:'demo',service_id:s.id,staff_id:b.staffId,day:b.day,minute:b.minute,duration:s.duration,price:s.price,name:b.name,email:b.email,phone:b.phone,note:b.note||'',status:'confirmed'};
  state.bookings=state.bookings.filter((x:any)=>x.id!==booking.id);state.bookings.push(booking);
 }else if(b.action==='cancel'||b.action==='complete'){
  const booking=state.bookings.find((x:any)=>x.id===b.id);if(!booking)return response({error:'A foglalás nem található.'},404);
  if(b.action==='complete'&&booking.status==='confirmed'){booking.status='completed';state.points+=Math.floor(booking.price/100)}
  else if(b.action==='cancel'&&booking.status==='confirmed')booking.status='cancelled';
 }else if(b.action==='waitlist'){
  if(!state.waitlist.some((x:any)=>x.day===b.day&&x.service_id===b.serviceId))state.waitlist.push({id:crypto.randomUUID(),service_id:b.serviceId,staff_id:b.staffId,day:b.day,name:b.name||state.user.name,email:b.email||state.user.email});
 }else if(b.action==='remove-waitlist')state.waitlist=state.waitlist.filter((x:any)=>x.id!==b.id);
 else if(b.action==='redeem'){
  const rewards:any={care:{title:'10 perc teljes kikapcsolás',cost:300},discount:{title:'Egy kis extra öröm',cost:600}};
  const reward=rewards[b.reward];if(!reward)return response({error:'Ez a jutalom a demóban még nem elérhető.'},400);
  if(state.points<reward.cost)return response({error:'Még nincs elegendő pontod.'},400);state.points-=reward.cost;state.rewards.push({...reward,id:crypto.randomUUID(),used_at:null});
 }else if(b.action==='consume-reward'){const reward=state.rewards.find((r:any)=>r.id===b.id);if(reward)reward.used_at=new Date().toISOString()}
 else return response({error:'Ismeretlen demóművelet.'},400);
 persist();return response({ok:true});
}
