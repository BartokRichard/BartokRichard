export const services = [
  {id:'cut', name:'Női hajvágás & styling', category:'Hajvágás', duration:60, price:12500, tag:'AZ ÖRÖK KEDVENC', image:'./images/portrait.jpg', desc:'Forma, ami igazán te vagy. Személyes konzultáció, hajmosás, precíz vágás és befejező styling.', staff:['lili','anna']},
  {id:'balayage', name:'Signature balayage', category:'Hajfestés', duration:180, price:34900, tag:'TERMÉSZETES RAGYOGÁS', image:'./images/balayage.jpg', desc:'Lágy átmenetek, napszítta hatás. Konzultációval, festéssel, árnyalással és szárítással. Egységes csomagár.', staff:['lili','anna']},
  {id:'repair', name:'Hajmentő rituálé', category:'Hajápolás', duration:45, price:8900, tag:'EGY KIS TÖRŐDÉS', image:'./images/care.jpg', desc:'Mélyhidratáló kezelés, relaxáló fejmasszázs és szárítás. Új élet a fáradt tincseknek.', staff:['lili','anna','mark']},
  {id:'men', name:'Férfi hajvágás', category:'Hajvágás', duration:45, price:7500, tag:'PRECÍZ RÉSZLETEK', image:'./images/barber.jpg', desc:'Klasszikus vagy modern? Konzultáció, hajmosás, személyre szabott vágás és styling.', staff:['mark']},
  {id:'color', name:'Teljes hajfestés', category:'Hajfestés', duration:120, price:21900, tag:'ÚJ SZÍN, ÚJ ENERGIA', image:'./images/color.jpg', desc:'Gazdag, egységes szín a hajtövektől a hajvégekig. Konzultációval, festéssel, ápolással és szárítással.', staff:['lili','anna']},
  {id:'occasion', name:'Alkalmi hullámok', category:'Styling', duration:60, price:14900, tag:'A TE PILLANATOD', image:'./images/styling.jpg', desc:'Egy különleges naphoz különleges frizura. Lágy hullámok vagy elegáns feltűzés, ahogy megálmodtad.', staff:['lili','anna']},
];
export const team = [
 {id:'lili',name:'Nagy Lili',role:'Stylist · balayage specialista',initial:'NL',color:'#e6d0c2',image:'./images/lili.jpg'},
 {id:'anna',name:'Kiss Anna',role:'Senior stylist · színszakértő',initial:'KA',color:'#d7ddcd',image:'./images/anna.jpg'},
 {id:'mark',name:'Varga Márk',role:'Barber · férfi hajvágás',initial:'VM',color:'#d2d9de',image:'./images/mark.jpg'},
];
export const money = (v:number)=>new Intl.NumberFormat('hu-HU').format(v)+' Ft';
export const time = (v:number)=>`${Math.floor(v/60).toString().padStart(2,'0')}:${(v%60).toString().padStart(2,'0')}`;
export function localDay(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Budapest'}).format(new Date());}
export function dayOffset(n:number,base=localDay()){const d=new Date(base+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function nextOpenDay(){let d=dayOffset(1);while(!hours(d))d=dayOffset(1,d);return d;}
export function dayLabel(day:string,opts:Intl.DateTimeFormatOptions={month:'long',day:'numeric',weekday:'long'}){return new Intl.DateTimeFormat('hu-HU',{...opts,timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));}
export function hours(day:string){const dow=new Date(day+'T12:00:00Z').getUTCDay();return dow===0?null:{open:540,close:dow===6?960:1140};}
export function isPast(day:string,minute:number,notice=30){const now=new Date();const today=localDay();const hm=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Budapest',hour:'2-digit',minute:'2-digit',hour12:false}).format(now);const [h,m]=hm.split(':').map(Number);return day<today||(day===today&&minute<=h*60+m+notice);}
