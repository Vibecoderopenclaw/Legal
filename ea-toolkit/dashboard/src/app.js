{
const MODE=(document.querySelector('meta[name="ea-mode"]')||{}).content==="test"?"test":"live";
const CAT=JSON.parse(document.getElementById("cat").textContent);
const TESTS=MODE==="test"?JSON.parse(document.getElementById("tests").textContent):[];

/* ============ CONNECTOR SETTINGS ============
   Claude fills these in at work (see DASHBOARD-SETUP.md) with the Microsoft 365
   connector's display name, exact tool names and inputs, then declares the same
   tools in the artifact's mcp capability. Inputs can use placeholders:
   {{partnerEmail}} {{partnerName}} {{date}} {{subject}} {{body}} {{path}} {{content}}.
   Empty tool = that feature runs without Microsoft 365. */
const M365={server:"Microsoft 365",
 mail:{tool:"",input:{}},       // read the partner's inbox (delegated)
 calendar:{tool:"",input:{}},   // read the partner's calendar (delegated)
 files:{tool:"",input:{}},      // read SharePoint/OneDrive (profile, papers)
 profiles:{tool:"",input:{}},   // optional: list EA-Profiles/partners to find who this EA supports
 draft:{tool:"",input:{}},      // optional push: create an Outlook draft
 writeFile:{tool:"",input:{}}   // optional push: write a NEW file (pending tasks for the partner .md)
};

const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const now=new Date();
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const TODAY=dkey(now);
const hm=()=>new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
const ym=`${now.getFullYear()}-${pad(now.getMonth()+1)}`;
const slug=s=>String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"x";
const ini=s=>String(s||"?").split(/[\s·]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const fill=(o,v)=>JSON.parse(JSON.stringify(o),(k,x)=>typeof x==="string"?x.replace(/\{\{(\w+)\}\}/g,(m,n)=>v[n]??""):x);
const TT=Object.fromEntries(CAT.tasks.map(t=>[t.type,t]));
const FILT=[["meetings","Meetings"],["emails","Emails"],["travel","Travel"],["deadlines","Deadlines"],["tasks","Tasks"]];
const KIND={load:"Load",pull:"Pull",ask:"Ask",claude:"Claude",check:"Check",push:"Push",pref:"Learn",do:"Do"};
document.body.insertAdjacentHTML("beforeend",`<div id="toast" role="status" style="position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:20;max-width:min(560px,92vw);padding:12px 18px;border-radius:14px;background:#eaf2f8;color:#0d1a26;font-weight:600;display:none"></div>`);
let toastT;function toast(m){const t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toastT);toastT=setTimeout(()=>t.style.display="none",5000)}


/* ============ BACKGROUNDS (picked per person, remembered in this browser) ============ */
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SV=(inner,defs="")=>`<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${inner}</svg>`;
const stars=(n,seed,maxY,op)=>{const r=rng(seed);let s="";for(let i=0;i<n;i++)s+=`<circle cx="${(r()*1600).toFixed(0)}" cy="${(r()*maxY).toFixed(0)}" r="${(r()*1.4+.3).toFixed(1)}" fill="#fff" opacity="${(r()*op+.15).toFixed(2)}"/>`;return s};
const pine=(x,base,h,w,fill)=>{const t=[];for(let k=0;k<3;k++){const top=base-h+k*h*.28,bot=base-h*.18*(2-k)-(k<2?h*.12:0),ww=w*(.55+k*.25);t.push(`<polygon points="${x},${top} ${x-ww/2},${bot} ${x+ww/2},${bot}" fill="${fill}"/>`)}t.push(`<rect x="${x-w*.05}" y="${base-h*.2}" width="${w*.1}" height="${h*.2}" fill="${fill}"/>`);return t.join("")};
const THEMES=[
 {id:"frost",name:"Frost",a:"#a9d6f5",a2:"#6fa8d8",bg:"radial-gradient(60% 50% at 28% 38%,rgba(150,190,225,.34),transparent 70%),radial-gradient(40% 40% at 62% 70%,rgba(90,130,170,.30),transparent 70%),radial-gradient(50% 60% at 85% 10%,rgba(60,90,125,.35),transparent 70%),linear-gradient(160deg,#16222f 0%,#0c141d 55%,#101b27 100%)",
  art:()=>SV(`<g fill="none" stroke="rgba(190,220,245,.08)" stroke-width="1.2">${[0,40,80,420,460,500,540].map(o=>`<path d="M-50 ${200+o} C 260 ${120+o} 420 ${280+o} 700 ${190+o} S 1180 ${40+o} 1650 ${130+o}"/>`).join("")}</g>`)},
 {id:"aurora",name:"Aurora",a:"#9ff0d0",a2:"#4fbf9f",bg:"linear-gradient(180deg,#03101a 0%,#08202c 55%,#0b1a22 100%)",
  art:()=>SV(stars(160,7,700,.7)+`<g filter="url(#ab)" opacity=".75" fill="none" stroke-linecap="round"><path d="M-100 380 C 250 180 520 420 820 260 S 1350 120 1700 300" stroke="url(#ag1)" stroke-width="110"/><path d="M-100 470 C 300 300 600 520 950 360 S 1400 260 1700 420" stroke="url(#ag2)" stroke-width="70"/><path d="M200 250 C 500 120 800 300 1100 160 S 1500 120 1700 180" stroke="url(#ag1)" stroke-width="40" opacity=".6"/></g><path d="M0 860 L180 760 L320 820 L520 700 L700 800 L900 720 L1080 810 L1260 730 L1450 820 L1600 760 L1600 1000 L0 1000Z" fill="#061017"/><path d="M0 920 L240 850 L460 900 L700 840 L980 910 L1250 860 L1600 920 L1600 1000 L0 1000Z" fill="#03090e"/>`,
   `<filter id="ab"><feGaussianBlur stdDeviation="28"/></filter><linearGradient id="ag1" x1="0" x2="1"><stop offset="0" stop-color="#36e0a6" stop-opacity="0"/><stop offset=".4" stop-color="#4ff0b8"/><stop offset=".75" stop-color="#7fb6ff"/><stop offset="1" stop-color="#b48cff" stop-opacity="0"/></linearGradient><linearGradient id="ag2" x1="0" x2="1"><stop offset="0" stop-color="#7fb6ff" stop-opacity="0"/><stop offset=".5" stop-color="#3ad0a0"/><stop offset="1" stop-color="#3ad0a0" stop-opacity="0"/></linearGradient>`)},
 {id:"city",name:"City at night",a:"#c9b8ff",a2:"#8f7fe0",bg:"linear-gradient(180deg,#0a0e22 0%,#181640 55%,#2b1c42 100%)",
  art:()=>{const r=rng(42);let back="",front="",win="";let x=-20;while(x<1620){const w=50+r()*70,h=180+r()*260;back+=`<rect x="${x.toFixed(0)}" y="${(1000-h-120).toFixed(0)}" width="${w.toFixed(0)}" height="${(h+120).toFixed(0)}" fill="#1d1a44"/>`;x+=w+4}
   x=-30;while(x<1630){const w=60+r()*90,h=120+r()*330,y=1000-h;front+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#0c0b22"/>`;
    for(let wy=y+16;wy<990;wy+=22)for(let wx=x+10;wx<x+w-12;wx+=16)if(r()<.22)win+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="7" height="10" fill="${r()<.8?"#ffe1a8":"#bfe2ff"}" opacity="${(.45+r()*.5).toFixed(2)}"/>`;x+=w+6}
   return SV(stars(90,3,520,.6)+`<circle cx="1260" cy="190" r="70" fill="url(#mg)"/><circle cx="1260" cy="190" r="200" fill="url(#mh)"/>`+back+front+win,`<radialGradient id="mg"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#e9dcc0"/></radialGradient><radialGradient id="mh"><stop offset="0" stop-color="#c9b8ff" stop-opacity=".25"/><stop offset="1" stop-color="#c9b8ff" stop-opacity="0"/></radialGradient>`)}},
 {id:"ocean",name:"Deep ocean",a:"#8fe6f0",a2:"#3bb2c4",bg:"linear-gradient(180deg,#0d4560 0%,#08293b 45%,#031119 100%)",
  art:()=>{const r=rng(11);let bub="";for(let i=0;i<70;i++){const x=r()*1600,y=200+r()*780,rr=2+r()*9;bub+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="none" stroke="#bff4ff" stroke-opacity="${(.15+r()*.35).toFixed(2)}" stroke-width="1.5"/>`}
   return SV(`<g fill="url(#ray)">${[[200,120],[520,90],[860,140],[1180,100],[1450,130]].map(([x,w])=>`<polygon points="${x},-20 ${x+w},-20 ${x+w*3.4},1000 ${x-w*1.2},1000"/>`).join("")}</g>`+bub+`<path d="M0 900 C 300 840 520 930 820 880 S 1340 840 1600 900 L1600 1000 L0 1000Z" fill="#020b11"/>`,`<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f6ff" stop-opacity=".22"/><stop offset="1" stop-color="#c9f6ff" stop-opacity="0"/></linearGradient>`)}},
 {id:"forest",name:"Winter forest",a:"#bfe6d2",a2:"#79b89a",bg:"linear-gradient(180deg,#24384a 0%,#132331 60%,#0b151e 100%)",
  art:()=>{const r=rng(5);let L="";[["#2b4457",640,170,90,26],["#1c3242",760,230,120,20],["#0f1f2b",900,300,160,14]].forEach(([c,base,h,w,n])=>{for(let i=0;i<n;i++){const x=(i/(n-1))*1700-50+(r()-.5)*60;L+=pine(x,base+(r()-.5)*40,h*(.7+r()*.5),w*(.8+r()*.4),c)}L+=`<rect x="0" y="${base}" width="1600" height="${1000-base}" fill="${c}"/>`;L+=`<rect x="0" y="${base-120}" width="1600" height="160" fill="url(#fog)"/>`});
   return SV(stars(60,9,360,.5)+L+stars(140,21,1000,.35).replace(/#fff/g,"#e8f4ff"),`<linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9dbe8" stop-opacity="0"/><stop offset=".6" stop-color="#c9dbe8" stop-opacity=".12"/><stop offset="1" stop-color="#c9dbe8" stop-opacity="0"/></linearGradient>`)}},
 {id:"dusk",name:"Desert dusk",a:"#ffc9a8",a2:"#e48a6a",bg:"linear-gradient(180deg,#1f1430 0%,#4b2445 40%,#a2475a 72%,#e3875f 100%)",
  art:()=>SV(stars(50,13,300,.5)+`<circle cx="1050" cy="640" r="150" fill="url(#sun)"/><path d="M0 700 C 260 640 520 720 800 680 S 1300 620 1600 690 L1600 1000 L0 1000Z" fill="#7a3049"/><path d="M0 790 C 330 720 600 820 940 770 S 1380 730 1600 790 L1600 1000 L0 1000Z" fill="#4f1f3a"/><path d="M0 880 C 280 830 640 910 980 870 S 1400 850 1600 880 L1600 1000 L0 1000Z" fill="#2a1226"/>`,`<radialGradient id="sun"><stop offset="0" stop-color="#ffe3b0"/><stop offset=".6" stop-color="#ffb27a"/><stop offset="1" stop-color="#ff8a6a" stop-opacity="0"/></radialGradient>`)},
 {id:"graphite",name:"Graphite",a:"#d6dde4",a2:"#9aa6b2",bg:"radial-gradient(70% 60% at 70% 30%,#232830 0%,#121418 70%)",
  art:()=>SV(`<g stroke="rgba(255,255,255,.045)" stroke-width="1">${Array.from({length:33},(_,i)=>`<line x1="${i*50}" y1="0" x2="${i*50}" y2="1000"/>`).join("")}${Array.from({length:21},(_,i)=>`<line x1="0" y1="${i*50}" x2="1600" y2="${i*50}"/>`).join("")}</g><circle cx="1150" cy="300" r="320" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1.5"/><circle cx="1150" cy="300" r="200" fill="none" stroke="rgba(255,255,255,.05)"/>`)}
];
let bgId="frost";try{bgId=localStorage.getItem("ea-bg")||"frost"}catch(e){}
function applyBg(id){const t=THEMES.find(x=>x.id===id)||THEMES[0];bgId=t.id;$("bg").style.background=t.bg;$("bgArt").innerHTML=t.art();
  const r=document.documentElement.style;r.setProperty("--ice",t.a);r.setProperty("--ice2",t.a2);try{localStorage.setItem("ea-bg",t.id)}catch(e){}}
function bgPicker(){modal(`<h3>Background</h3><p class="sub">Pick a look for your dashboard. It's saved for you in this browser.</p><div class="bggrid">${THEMES.map(t=>`<button class="bgcard" data-bgid="${t.id}" aria-pressed="${t.id===bgId}" style="--a:${t.a}"><span class="pv" style="background:${t.bg}">${t.art()}</span><b>${t.name}</b><i></i></button>`).join("")}</div>`)}
applyBg(bgId);

/* ============ SAMPLE DATA (test lab only, fictional) ============ */
const nextMon=(()=>{const d=new Date(now);d.setDate(d.getDate()+((8-d.getDay())%7||7));return dkey(d)})();
const SAMPLE=MODE!=="test"?null:{
 partners:{
  jane:{id:"jane",name:"Jane Smith",role:"Partner",practice:"m-and-a",email:"jane.smith@example.com",sample:1,custom:[],
   profile:{using:"firm standard + M&A + Jane Smith (reviewed 2026-12)",hard:CAT.firm.hard.concat(CAT.practices["m-and-a"].hard,["No meetings before 09:30 Mon/Fri","Client emails sent by Jane only"]),
    brief:["Purpose & outcome","Attendees + LinkedIn summaries","Last 3 interactions","Open items by matter code","Deal status","Talking points","Logistics (skip if internal)","Due 17:00 the day before · 1 page"],
    must:CAT.firm.must.concat(["Weekend events (Jane)"]),may:["Accept internal meetings","Book travel up to £2,000 in policy"],learned:["Dial-in details in the invite body, not attached"]},
   extra:[{at:9.5,f:"meetings",t:"M&A pipeline",s:"Internal"},{at:11,f:"meetings",t:"Call · Client A GC",s:"Brief sent"}]},
  raj:{id:"raj",name:"Raj Patel",role:"Partner",practice:"litigation",email:"raj.patel@example.com",sample:1,custom:[],profile:null,
   extra:[{at:16,f:"deadlines",t:"Bundle index",s:"To counsel",w:1,task:"r-tri"}]}},
 mail:{
  jane:[{from:"Alex Morgan · Client A",sub:"Revised DD tracker: comments",time:"09:12",h:9.2,p:1},{from:"Managing Partner",sub:"Partner meeting papers due 15:00",time:"10:40",h:10.7,p:1},{from:"Priya Rao · Client A",sub:"Exclusivity: quick call?",time:"08:05",h:8.1,p:1},{from:"Travel desk",sub:"NY options held until 12:00",time:"07:50",h:7.8,p:2},{from:"Firm X",sub:"SPA timetable",time:"Yest",p:2},{from:"M&A Weekly",sub:"Newsletter",time:"Yest",p:3}],
  raj:[{from:"Court listing office",sub:"Hearing 12 Feb confirmed",time:"10:02",h:10,p:1},{from:"Counsel's clerk",sub:"Bundle index needed by 16:00",time:"09:30",h:9.5,p:1},{from:"Client C · GC",sub:"Witness availability",time:"08:40",h:8.7,p:2},{from:"HR",sub:"CPD reminder",time:"Yest",p:3}]},
 tasks:[
  {id:"j-prep",partnerId:"jane",type:"prep",title:"Project Falcon quarterly review",when:"Tomorrow 14:00 · brief due today 17:00",date:TODAY,at:17,f:"deadlines",s:"Brief due",flags:[],
   pull:{calendar:"Invite found: Tue 14:00–15:00, Client A, 20 Example Street, Teams link in body.\nAttendees: Alex Morgan (GC, Client A), Priya Rao (CFO, Client A), Sam Lee (Associate).\nTitle uses deal code: Project Falcon ✓\nNo agenda in the invite → ask for the purpose.",
         mail:"Last interactions with Client A:\n• 9 Dec email: Alex asked for revised DD tracker (sent 10 Dec)\n• 2 Dec call: exclusivity raised, no decision\n• 18 Nov meeting: kick-off\nOpen items: FAL-0412 DD tracker v3 (awaiting client), FAL-0415 exclusivity letter (draft)\nCRM: not connected, so not included"}},
  {id:"j-tri",partnerId:"jane",type:"triage",title:"Inbox triage: today",when:"Today · 6 since 07:30",date:TODAY,at:13.5,f:"tasks",s:"Triage",flags:[],pull:{mail:"6 emails since 07:30. VIP: Client A (Alex Morgan, Priya Rao). Managing partner deadline 15:00."}},
  {id:"j-trv",partnerId:"jane",type:"travel",title:"New York, Tue–Wed next week",when:"Options expire 12:00 today",date:TODAY,at:12,f:"travel",s:"Needs approval",w:1,flags:["Over Jane's £2,000 travel limit: needs her approval","Trip includes client meetings: needs her approval"],pull:{calendar:"Tue–Wed next week: 3 client meetings in New York. Tue morning free; Wed 18:00 dinner."}},
  {id:"j-pack",partnerId:"jane",type:"pack",title:"March partners' meeting pack",when:"Papers due 15:00 today",date:TODAY,at:15,f:"deadlines",s:"2 missing",w:1,flags:["2 papers missing: Finance update, Risk register"],pull:{files:"SharePoint › Partners › March: 5 of 7 papers found.\nMissing: Finance update (CFO), Risk register (Head of Risk).\nOut of date: Strategy paper v2."}},
  {id:"j-mon",partnerId:"jane",type:"prep",title:"Client B breakfast",when:"Monday 08:00",date:nextMon,f:"meetings",flags:["Breaks hard rule: no meetings before 09:30 on Mondays. Suggest 09:30 or Tuesday 08:00. Nothing has been moved."],pull:{calendar:"Invite: Mon 08:00–09:00, The Example Hotel. Client B (VIP).",mail:"Client B: last contact 3 Dec, panel appointment renewal."}},
  {id:"r-prof",partnerId:"raj",type:"profile",title:"Create Raj Patel's profile",when:"Today 11:30 with Raj",date:TODAY,at:11.5,f:"tasks",s:"30 min",flags:["No partner profile yet: tasks use firm + Litigation only"],pull:{files:"Loaded _firm-standard.md and practice/litigation.md. partners/raj-patel.md not found."}},
  {id:"r-prep",partnerId:"raj",type:"prep",title:"Hearing prep call · LIT-2207",when:"Today 14:00",date:TODAY,at:14,f:"meetings",s:"Brief needed",flags:["No partner profile: using firm + Litigation"],pull:{calendar:"Invite: today 14:00–14:45, Teams. Attendees: Raj, counsel, Associate.",mail:"Key dates: hearing 12 Feb 2027; witness statements due 15 Jan 2027.\nOpen: bundle index (due to counsel 16:00 today)."}},
  {id:"r-tri",partnerId:"raj",type:"triage",title:"Inbox triage: today",when:"Today · 4 since 08:00",date:TODAY,at:8,f:"tasks",s:"Triage",flags:["Court email: P1, double-confirm the date"],pull:{mail:"4 emails since 08:00. Court listing (P1), counsel's clerk deadline 16:00 (P1)."}}]
};

/* ============ STATE + STORAGE ============ */
let db=null,sample=null,mcp=null,userCap=null,connOK=false,me="local",meName="";
const S={partners:{},tasks:{},progress:{},results:{}};
const mail={},pulledAt={};
let pk=null,view="dash",openT=null,sel=null,search="",filt=new Set(FILT.map(f=>f[0]));
let simNew=false;
const LK=c=>`ea-${MODE}-${c}`;
for(const c of Object.keys(S)){try{Object.assign(S[c],JSON.parse(localStorage.getItem(LK(c))||"{}"))}catch(e){}}
try{simNew=localStorage.getItem(LK("simNew"))==="1"}catch(e){}
const saveT={};
function put(col,id,data){
  S[col][id]=data;
  try{localStorage.setItem(LK(col),JSON.stringify(S[col]))}catch(e){}
  if(!db)return;
  const k=col+id;clearTimeout(saveT[k]);
  saveT[k]=setTimeout(()=>{db.doc(col+"/"+id).set(Object.assign({},data,{id})).catch(()=>toast("Couldn't save to the shared store. Saved in this browser."))},500);
}
const prog=id=>S.progress[id]||{done:{},val:{}};
function setProg(id,fn){const p=JSON.parse(JSON.stringify(prog(id)));fn(p);put("progress",id,p)}

/* partners & tasks visible to this EA */
function partners(){
  const own=Object.values(S.partners).filter(p=>(p.eaIds||[]).includes(me));
  const smp=SAMPLE&&!simNew?Object.values(SAMPLE.partners):[];
  return smp.concat(own);
}
const P=id=>partners().find(p=>p.id===id);
const cur=()=>P(pk);
function tasksOf(pid){
  const smp=SAMPLE&&!simNew?SAMPLE.tasks.filter(t=>t.partnerId===pid):[];
  return smp.concat(Object.values(S.tasks).filter(t=>t.partnerId===pid));
}
const task=id=>(SAMPLE?SAMPLE.tasks:[]).concat(Object.values(S.tasks)).find(t=>t.id===id);
function mailOf(pid){return mail[pid]||(SAMPLE&&!simNew&&SAMPLE.mail[pid])||null}
function typeOf(t){const p=P(t.partnerId);return TT[t.type]||(p&&(p.custom||[]).find(c=>c.type===t.type))||{name:"Task",filter:"tasks"}}
function stepsOf(t){
  if(TT[t.type])return TT[t.type].steps;
  const c=typeOf(t),st=[];
  for(const s of CAT.custom_template){if(s[0]==="do")(c.steps&&c.steps.length?c.steps:["Do the task"]).forEach(x=>st.push(["do",x,""]));else st.push(s)}
  return st;
}
const doneN=t=>stepsOf(t).filter((s,i)=>prog(t.id).done[i]).length;
function merged(p){
  if(p.profile)return p.profile;
  const pr=CAT.practices[p.practice]||CAT.practices.other;
  return{using:`firm standard + ${pr.name}`+(p.profileText?` + ${p.name} profile (pulled ${p.profileAt||""})`:" (partner profile not loaded)"),
   hard:CAT.firm.hard.concat(pr.hard),brief:CAT.firm.brief.concat(pr.brief),must:CAT.firm.must,may:CAT.firm.may,learned:[],text:p.profileText||""};
}

/* ============ CONNECTORS ============ */
const has=k=>!!(mcp&&connOK&&M365[k].tool);
function vars(p,extra){return Object.assign({partnerEmail:p?.email||"",partnerName:p?.name||"",date:TODAY},extra||{})}
async function call(k,p,extra){const r=await mcp.callTool(M365.server,M365[k].tool,fill(M365[k].input,vars(p,extra)),{cache:false});return r}
function connMsg(e){const c=e&&e.code;
  if(c==="needs_reauth")return"Microsoft 365 needs reconnecting: claude.ai Settings → Connectors.";
  if(c==="server_not_connected"||c==="selection_required")return"Microsoft 365 isn't connected for you: check claude.ai Settings → Connectors.";
  if(c==="not_in_manifest"||c==="approval_required")return"This page isn't allowed to use Microsoft 365 yet. Allow it when asked, then try again.";
  if(c==="blocked_by_policy")return"That Microsoft 365 tool isn't available to this page.";
  if(c==="server_unavailable")return"Microsoft 365 didn't answer. Try again in a moment.";
  if(c==="tool_error")return"Microsoft 365 reported an error: "+(e.message||"");
  return"Couldn't reach Microsoft 365: "+(e&&e.message||"unknown error");}
function arr(x){return Array.isArray(x)?x:(x&&(x.value||x.messages||x.items||x.emails||x.events||x.results))||[]}
function parseEmails(payload,p){
  const vip=(merged(p).text||"").toLowerCase();
  return arr(payload).slice(0,40).map(m=>{const from=String(m.from?.emailAddress?.name||m.from?.name||m.from||m.sender||"Unknown"),sub=String(m.subject||m.title||"(no subject)");
   const d=new Date(m.receivedDateTime||m.date||m.time||"");const ok=!isNaN(d);
   const pri=(from&&vip.includes(from.toLowerCase().split(" ")[0])&&from.length>3)||/urgent|court|deadline|asap/i.test(sub)||m.importance==="high"?1:/newsletter|digest|unsubscribe/i.test(from+sub)?3:2;
   return{from,sub,time:ok?d.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}):"",h:ok&&dkey(d)===TODAY?d.getHours()+d.getMinutes()/60:null,p:pri}});
}
function parseEvents(payload,p){
  const dom=(p.email||"").split("@")[1]||"";
  return arr(payload).slice(0,40).map(e=>{const st=new Date(e.start?.dateTime||e.start||e.startTime||"");const at=(e.attendees||[]).map(a=>String(a.emailAddress?.address||a.email||a));
   return{id:String(e.id||e.iCalUId||(e.subject||"")+st),title:String(e.subject||e.title||"Meeting"),start:st,external:dom?at.some(a=>a.includes("@")&&!a.endsWith("@"+dom)):at.length>0}}).filter(e=>!isNaN(e.start));
}

/* Scan: pull inbox + calendar, then create standard tasks from the plugin catalog */
async function scan(pid,quiet){
  const p=P(pid);if(!p)return;
  const made=[];
  const add=(id,o)=>{if(task(id))return;const t=Object.assign({id,partnerId:pid,flags:[],source:"pulled"},o);put("tasks",id,t);made.push(t.title)};
  add(`${pid}-tri-${TODAY}`,{type:"triage",title:"Inbox triage: today",when:"Today",date:TODAY,at:Math.max(8.5,Math.min(17.5,now.getHours()+now.getMinutes()/60)),f:"tasks",s:"Triage"});
  if(!p.profile&&!p.profileText&&!p.sample)add(`${pid}-prof`,{type:"profile",title:`Set up ${p.name}'s profile`,when:"This week",date:TODAY,f:"tasks",flags:["No partner profile loaded: tasks use firm + practice only"]});
  let msg;
  if(p.sample){pulledAt[pid]=hm()+" (sample)";if(quiet){all();return}msg="Sample partner: test data only, no Microsoft 365 scan."}
  else if(!has("mail")&&!has("calendar")){msg="Microsoft 365 isn't set up in this dashboard yet. Add tasks with “+ Add task”."}
  else{
   const errs=[];
   if(has("mail"))try{const r=await call("mail",p);const em=parseEmails(r.payload,p);mail[pid]=em;
     em.forEach(e=>{const k=slug(e.sub).slice(0,40);
      if(/flight|travel|hotel|itinerar/i.test(e.sub))add(`${pid}-trv-${k}`,{type:"travel",title:e.sub,when:"From email · "+e.from,date:TODAY,f:"travel",s:"Travel"});
      if(/board|committee|papers|agenda/i.test(e.sub))add(`${pid}-pack-${k}`,{type:"pack",title:e.sub,when:"From email · "+e.from,date:TODAY,f:"deadlines",s:"Pack"})})}catch(e){errs.push(connMsg(e))}
   if(has("calendar"))try{const r=await call("calendar",p);parseEvents(r.payload,p).filter(e=>e.external).forEach(e=>{const d=dkey(e.start);
      add(`${pid}-prep-${slug(e.id).slice(0,40)}`,{type:"prep",title:e.title,when:e.start.toLocaleString([], {weekday:"short",hour:"2-digit",minute:"2-digit"}),date:d,at:d===TODAY?e.start.getHours()+e.start.getMinutes()/60:null,f:"meetings",s:"Brief needed"})})}catch(e){errs.push(connMsg(e))}
   pulledAt[pid]=hm();msg=errs.length?errs[0]:`Scanned ${p.name}'s inbox and calendar.`;
  }
  toast(msg+(made.length?` Added: ${made.join(", ")}.`:""));
  all();
}

/* ============ RENDER ============ */
function header(){
  const ps=partners(),p=cur();
  $("partner").innerHTML=(ps.length?"":`<option value="">No partner yet</option>`)+ps.map(x=>`<option value="${esc(x.id)}" ${x.id===pk?"selected":""}>${esc(x.name)}${x.sample?" (sample)":""}</option>`).join("")+`<option value="__add">+ Add a partner…</option>`;
  $("pav").textContent=p?ini(p.name):"?";
  $("prole").textContent=p?`${p.role} · ${(CAT.practices[p.practice]||CAT.practices.other).name}`:"Who do you support?";
  $("dayt").textContent=p?p.name.split(" ")[0]+"'s day":"Your day";
  $("dayd").textContent=now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
  const on=has("mail")||has("calendar");
  $("cdot").className="dot"+(on?" on":"");
  $("ctext").textContent=on?"Microsoft 365 connected":MODE==="test"?"Test data · not connected":"Microsoft 365 not set up";
  $("pulled").textContent=p&&pulledAt[p.id]?"Scanned "+pulledAt[p.id]:"Not scanned";
}
function events(p){
  const ev=[];
  tasksOf(p.id).forEach(t=>{if(t.date===TODAY&&t.at!=null)ev.push({at:t.at,f:t.f||typeOf(t).filter||"tasks",t:t.title,s:t.s||typeOf(t).name,w:t.w||(t.flags||[]).length,task:t.id})});
  (p.extra||[]).forEach(e=>ev.push(e));
  (mailOf(p.id)||[]).filter(e=>e.p===1&&e.h!=null).slice(0,3).forEach(e=>ev.push({at:e.h,f:"emails",t:e.from.split(" ·")[0],s:"P1 email",task:tasksOf(p.id).find(t=>t.type==="triage")?.id}));
  return ev.sort((a,b)=>a.at-b.at);
}
function pins(){
  const p=cur(),E=$("empty");
  $("filters").innerHTML=FILT.map(([k,n])=>`<button data-f="${k}" aria-pressed="${filt.has(k)}">${n}</button>`).join("");
  if(!p){$("pins").innerHTML="";E.hidden=false;if(!E.querySelector("#pform"))E.innerHTML=onboardHTML();$("adds").hidden=true;return}
  $("adds").hidden=false;
  const evs=events(p).filter(e=>filt.has(e.f)&&(!search||(e.t+e.s).toLowerCase().includes(search)));
  if(!evs.length){E.hidden=false;E.innerHTML=`<h3>Nothing on ${esc(p.name.split(" ")[0])}'s timeline today</h3><p class="sub">${has("mail")?"Scan the inbox and calendar, or add a task.":"Microsoft 365 isn't set up yet, so add tasks yourself."}</p><div class="btns"><button class="btn pri" data-m="task">+ Add task</button><button class="btn" data-a2="scan">Scan inbox</button></div>`}else E.hidden=true;
  const arc=$("arc"),L=arc.getTotalLength(),pts=[];for(let k=0;k<=240;k++)pts.push(arc.getPointAtLength(k/240*L));
  const pos=h=>{const tx=20+Math.max(0,Math.min(1,(h-8)/10))*810;let b=pts[0];for(const q of pts)if(Math.abs(q.x-tx)<Math.abs(b.x-tx))b=q;return[b.x/10,b.y/6]};
  const sc=document.querySelector(".scene"),W=sc.clientWidth,H=sc.clientHeight,placed=[[W-140,H/2-140,W,H/2+140]];
  const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  evs.forEach(e=>{const[x,y]=pos(e.at);const px=x/100*W,py=y/100*H;placed.push([px-10,py-10,px+10,py+10])});
  $("pins").innerHTML=evs.map(e=>{const[x,y]=pos(e.at);const px=x/100*W,py=y/100*H,w=(e.t.length+e.s.length)*7.2+48,al=x>62?"rt":x<16?"lt":"";
   const x0=al==="rt"?px-w+16:al==="lt"?px-16:px-w/2;
   const C=[["up",py-48,py-12],["dn",py+12,py+48],["up up2",py-82,py-46],["dn dn2",py+46,py+82]];
   let pick=C[0];for(const c of C){const R=[x0,c[1],x0+w,c[2]];if(!placed.some(q=>hit(q,R))){pick=c;break}}
   placed.push([x0,pick[1],x0+w,pick[2]]);
   const hh=Math.floor(e.at),mm=Math.round((e.at-hh)*60);
   return `<button class="pin ${pick[0]}${al?" "+al:""}${e.w?" w":""}${sel===e.t+e.at?" sel":""}" style="left:${x}%;top:${y}%" ${e.task?`data-t="${esc(e.task)}"`:""} data-sel="${esc(e.t+e.at)}"><span>${sel===e.t+e.at?"✓ ":""}${pad(hh)}:${pad(mm)} ${esc(e.t)} <em>· ${e.w?"⚠ ":""}${esc(e.s)}</em></span><i></i></button>`}).join("");
  const nh=now.getHours()+now.getMinutes()/60;
  if(nh>8&&nh<18){const[x,y]=pos(nh);$("pins").insertAdjacentHTML("beforeend",`<span class="now" style="left:${x}%;top:${y}%">now</span>`)}
}
function onboardHTML(){
  return `<h3>Who do you support?</h3><p class="sub">${meName?esc(meName)+", n":"N"}o partner is linked to you yet${MODE==="test"?" (simulated new EA)":""}. Add them and the dashboard scans their inbox.</p>
  ${addPartnerForm()}${has("profiles")?`<div class="btns" style="margin-top:10px"><button class="btn" data-a2="findp">Find me in EA-Profiles</button></div><div id="findres"></div>`:""}`;
}
function addPartnerForm(){
  return `<form class="form" id="pform"><label>Partner or MD name<input id="pf-name" required autocomplete="off"></label>
   <div class="two"><label>Role<select id="pf-role"><option>Partner</option><option>Managing Director</option><option>Other</option></select></label>
   <label>Practice<select id="pf-prac">${Object.entries(CAT.practices).map(([k,v])=>`<option value="${esc(k)}">${esc(v.name)}</option>`).join("")}</select></label></div>
   <label>Their mailbox (for delegated access)<input id="pf-email" type="email" placeholder="name@firm.com" autocomplete="off"></label>
   <div class="btns"><button class="btn pri" type="submit">Add & scan inbox</button></div></form>`;
}
function donut(){
  const p=cur(),ts=p?tasksOf(p.id):[],m={};ts.forEach(t=>{const n=typeOf(t).name;m[n]=(m[n]||0)+1});
  const cols=["#a9d6f5","#e8f1f8","#6fa8d8","#41566a","#8fb8d8"],en=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4),tot=ts.length||1,R=[62,50,38,26];
  $("donut").innerHTML=en.map((x,i)=>{const r=R[i],c=2*Math.PI*r;return `<circle cx="75" cy="75" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="8"/><circle cx="75" cy="75" r="${r}" fill="none" stroke="${cols[i]}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c*x[1]/tot} ${c}" transform="rotate(-90 75 75)"/>`}).join("")+`<text x="75" y="76" text-anchor="middle" fill="#eaf2f8" font-size="22" font-weight="700">${ts.length}</text><text x="75" y="92" text-anchor="middle" fill="#93a7b9" font-size="9">TASKS</text>`;
  $("mixl").innerHTML=en.length?en.map((x,i)=>`<li style="--c:${cols[i]}">${esc(x[0])}<b>${Math.round(x[1]/tot*100)}%</b></li>`).join(""):`<li>No tasks yet</li>`;
}
function bars(){
  const p=cur(),ts=p?tasksOf(p.id):[],days=[];let d=new Date(now);while(days.length<12){if(d.getDay()%6)days.push(dkey(d));d.setDate(d.getDate()+1)}
  const v=days.map((k,i)=>ts.filter(t=>(t.date||TODAY)===k||(i===0&&(t.date||TODAY)<k)).length),mx=Math.max(4,...v);
  $("yax").innerHTML=[mx,Math.round(mx/2),0].map(x=>`<span>${x}</span>`).join("");
  $("cols").innerHTML=v.map((x,i)=>`<div class="col${i===0?" t":""}" title="${x} tasks"><div style="height:${Math.max(4,x/mx*100)}%"></div><small>${i===0?"Today":new Date(days[i]+"T12:00").toLocaleDateString(undefined,{weekday:"short"}).slice(0,2)}</small></div>`).join("");
}
function spark(a){const mx=Math.max(...a,1),w=100/(a.length-1);const pts=a.map((v,i)=>`${i*w},${44-v/mx*36}`).join(" ");return `<svg viewBox="0 0 100 48" preserveAspectRatio="none"><polygon points="0,48 ${pts} 100,48" fill="rgba(169,214,245,.15)"/><polyline points="${pts}" fill="none" stroke="#a9d6f5" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
function tiles(){
  const p=cur();if(!p){$("tiles").innerHTML=`<p class="sub" style="grid-column:1/-1">Add the partner you support to see their day.</p>`;return}
  const em=mailOf(p.id),ts=tasksOf(p.id),p1=em?em.filter(e=>e.p===1).length:0;
  const appr=ts.reduce((a,t)=>a+(t.flags||[]).filter(f=>/approval/i.test(f)).length,0);
  const clean=ts.filter(t=>!(t.flags||[]).some(f=>/hard rule/i.test(f))).length,pct=ts.length?Math.round(clean/ts.length*100):100;
  const byH=Array(8).fill(0);(em||[]).forEach(e=>{if(e.h!=null)byH[Math.max(0,Math.min(7,Math.floor((e.h-7)/1.5)))]++});
  const done=ts.filter(t=>doneN(t)===stepsOf(t).length).length,arcL=Math.PI*40;
  $("tiles").innerHTML=`
   <div class="tile"><div class="row"><p>P1 emails</p><span class="tag${p1>2?" w":""}">${em?p1>2?"Busy":"On track":"Not scanned"}</span></div><b>${em?p1:"–"}<small>${em?"of "+em.length:""}</small></b>${spark(byH)}</div>
   <div class="tile"><div class="row"><p>Approvals waiting</p><span class="tag${appr?" w":""}">${appr?"Ask "+esc(p.name.split(" ")[0]):"None"}</span></div><b>${appr}</b>
    <svg viewBox="0 0 100 48">${ts.slice(0,8).map((t,i,a)=>{const x=10+i*(80/Math.max(1,a.length-1)),h=12+doneN(t)/stepsOf(t).length*30;return `<line x1="${x}" x2="${x}" y1="46" y2="${46-h}" stroke="rgba(234,242,248,.5)" stroke-width="1.5"/><circle cx="${x}" cy="${46-h}" r="3.5" fill="${(t.flags||[]).length?"#ff9b8a":"#eaf2f8"}"/>`}).join("")}</svg></div>
   <div class="tile"><div class="row"><p>Tasks done</p><span class="tag">${ts.filter(t=>t.date===TODAY).length} due today</span></div><b>${done}<small>of ${ts.length}</small></b>${spark(ts.length?ts.map(t=>doneN(t)):[0,0])}</div>
   <div class="tile"><p>Rules met</p><svg viewBox="0 0 100 60" style="height:70px"><path d="M10 55 A40 40 0 0 1 90 55" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="9" stroke-linecap="round"/><path d="M10 55 A40 40 0 0 1 90 55" fill="none" stroke="#a9d6f5" stroke-width="9" stroke-linecap="round" stroke-dasharray="${arcL*pct/100} ${arcL}"/><text x="50" y="50" text-anchor="middle" fill="#eaf2f8" font-size="17" font-weight="700">${pct}%</text></svg><p style="text-align:center;font-size:11px">TASKS WITH NO RULE BREACH</p></div>`;
}
function active(){
  const p=cur(),A=$("active");
  if(!p){A.innerHTML=`<h4>No tasks yet</h4><small>Add the partner you support first.</small>`;return}
  const ts=tasksOf(p.id);
  if(!ts.length){A.innerHTML=`<small>Standard tasks come from the plugin</small><h4>No tasks for ${esc(p.name.split(" ")[0])} yet</h4><button class="open" data-m="task">+ Add task</button>`;return}
  const t=ts.find(t=>doneN(t)>0&&doneN(t)<stepsOf(t).length)||ts.find(t=>doneN(t)<stepsOf(t).length)||ts[0],S2=stepsOf(t),n=S2.length,d=doneN(t),nx=S2.findIndex((s,i)=>!prog(t.id).done[i]);
  A.innerHTML=`<div class="row"><div><small>${esc(typeOf(t).name)} · ${esc(t.when||"")}</small><h4>${esc(t.title)}</h4></div><span class="av" title="You">${esc(meName?ini(meName):"EA")}</span></div>
   <div class="row" style="margin-top:10px"><small>Steps ${d}/${n}${nx>=0?" · next: "+esc(S2[nx][1]):""}</small><small>${Math.round(d/n*100)}%</small></div>
   <div class="seg">${S2.map((s,i)=>`<i class="${prog(t.id).done[i]?"d":i===nx?"c":""}"></i>`).join("")}</div>
   <button class="open" data-t="${esc(t.id)}">Continue steps</button>`;
}
function msgs(){
  const p=cur(),em=p&&mailOf(p.id);
  if(!p||!em){$("msgs").innerHTML=`<li class="sub" style="padding:8px 4px">${p?"Inbox not scanned yet.":"No partner yet."} ${p?`<button class="btn" data-a2="scan" style="margin-top:8px">Scan inbox</button>`:""}</li>`;return}
  const tri=tasksOf(p.id).find(t=>t.type==="triage");
  $("msgs").innerHTML=em.filter(e=>!search||(e.from+e.sub).toLowerCase().includes(search)).slice().sort((a,b)=>a.p-b.p).slice(0,4).map(e=>`<li><button class="${e.p===1?"p1":""}" ${tri?`data-t="${esc(tri.id)}"`:""}><span class="av">${esc(ini(e.from))}</span><span><b>${esc(e.from)}</b><span>${e.p===1?"P1 · ":""}${esc(e.sub)}</span></span><time>${esc(e.time)}</time></button></li>`).join("")||`<li class="sub">No emails match.</li>`;
}
function wbBlock(p,c){return `### ${c.name}\n- When: ${c.trigger||"(not set)"}\n- Steps:\n${(c.steps||[]).map((s,i)=>`  ${i+1}. ${s}`).join("\n")}\n- Added: ${c.added||ym} by ${meName||"EA"} (EA Desk)`}
function drawer(){
  const d=$("drawer"),p=cur();
  if(view==="dash"){d.classList.remove("on");return}
  d.classList.add("on");
  let h=`<button class="x" data-close="1" aria-label="Close">✕</button>`;
  if(view==="tasks"){const ts=p?tasksOf(p.id):[];
   h+=`<h3>${p?esc(p.name.split(" ")[0])+"'s tasks":"Tasks"}</h3><p class="sub">Standard tasks come from the plugin (v${esc(CAT.version)}); add any that weren't pulled.</p><div class="btns"><button class="btn pri" data-m="task">+ Add task</button><button class="btn" data-a2="scan">Scan inbox again</button></div>
   <ul class="tl">${ts.filter(t=>!search||t.title.toLowerCase().includes(search)).map(t=>`<li><button data-t="${esc(t.id)}"><b>${(t.flags||[]).length?"⚠ ":""}${esc(t.title)}</b><small>${esc(typeOf(t).name)} · ${esc(t.when||t.date||"")} · ${doneN(t)}/${stepsOf(t).length} steps<span class="src">${t.source==="manual"?"added by EA":t.source==="pulled"?"pulled":"sample"}</span></small></button></li>`).join("")||`<li class="sub">No tasks yet.</li>`}</ul>
   <h4 style="margin:18px 0 6px">Standard tasks in the plugin</h4><ul class="tl">${CAT.tasks.map(t=>`<li class="case"><b>${esc(t.name)}</b><p>Auto: ${esc(t.auto)} · skill: ${esc(t.skill)}</p></li>`).join("")}</ul>`}
  if(view==="inbox"){const em=p&&mailOf(p.id);h+=`<h3>Inbox</h3><p class="sub">${p&&pulledAt[p.id]?"Scanned "+esc(pulledAt[p.id]):"Not scanned yet"}</p><div class="btns"><button class="btn pri" data-a2="scan">Scan inbox</button></div><ul class="tl">${(em||[]).slice().sort((a,b)=>a.p-b.p).map(e=>`<li><button><b>P${e.p} · ${esc(e.from)}</b><small>${esc(e.sub)} · ${esc(e.time)}</small></button></li>`).join("")}</ul>`}
  if(view==="profile"&&p){const m=merged(p),cu=p.custom||[];
   h+=`<h3>${esc(p.name)}</h3><p class="sub">${esc(p.role)} · ${esc(p.email||"no mailbox set")}<br>Merged: ${esc(m.using)}</p>
   ${p.sample?"":`<div class="btns"><button class="btn" data-a2="loadprof">Load profile from SharePoint</button><button class="btn" data-a2="editp">Edit partner</button></div>`}
   <div class="kv"><div><h4>Hard rules (all layers)</h4><ul>${m.hard.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h4>Meeting brief</h4><ul>${m.brief.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h4>EA must check</h4><ul>${m.must.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div><h4>Partner-specific tasks (write back to ${esc(slug(p.name))}.md)</h4>${cu.length?cu.map((c,i)=>`<div class="block">${esc(wbBlock(p,c))}</div><div class="btns"><button class="btn" data-wb="${i}">Copy for profile</button>${has("writeFile")?`<button class="btn" data-wbp="${i}">Push to SharePoint (pending file)</button>`:""}<span class="sub">${esc(c.written||"Not written back yet")}</span></div>`).join(""):`<p class="sub">None yet. Add a task with “New task type” to create one.</p>`}</div>
   ${m.text?`<div><h4>Profile text (pulled)</h4><div class="block">${esc(m.text.slice(0,3000))}</div></div>`:""}</div>`}
  if(view==="profile"&&!p)h+=`<h3>No partner yet</h3>${addPartnerForm()}`;
  if(view==="conn"){h+=`<h3>Connections</h3><p class="sub">${MODE==="test"?"Test lab: sample partners use fictional data. Use Test to check each tool.":"Live dashboard: only real data from Microsoft 365, or what you add."}</p><div class="kv">`+
   ["mail","calendar","files","profiles","draft","writeFile"].map(k=>`<div class="case"><div class="row"><b>${({mail:"Outlook mail (pull)",calendar:"Calendar (pull)",files:"SharePoint/OneDrive (pull)",profiles:"Find partners in EA-Profiles",draft:"Outlook drafts (push)",writeFile:"Write pending tasks file (push)"})[k]}</b><small>${M365[k].tool?esc(M365[k].tool):"not set"}</small></div>${M365[k].tool&&mcp?`<div class="btns"><button class="btn" data-test="${k}">Test</button></div><div class="block" id="tr-${k}" hidden></div>`:""}</div>`).join("")+
   `<div class="case"><b>Claude (drafting)</b><p>${sample?"Available":"Not available in this view: draft steps insert a template."}</p></div>
    <div class="case"><b>Shared store</b><p>${db?"On: partners, tasks and progress are shared with people this page is shared with.":"Off: saved in this browser only."}</p></div>
    <div class="case"><b>Salesforce</b><p>Not connected.</p></div></div>`}
  if(view==="test")h+=testHTML();
  d.innerHTML=h;
}
function testHTML(){
  const R=S.results,n=TESTS.length,pass=TESTS.filter(t=>R[t.id]?.status==="pass").length,fail=TESTS.filter(t=>R[t.id]?.status==="fail").length;
  return `<h3>Test lab</h3><p class="sub">Test cases from the toolkit's evals. Open each one, run the steps, then mark it.${db?" Results are shared.":""}</p>
  <div class="sum"><div><b class="res-pass">${pass}</b>passed</div><div><b class="res-fail">${fail}</b>failed</div><div><b class="res-none">${n-pass-fail}</b>not run</div></div>
  <div class="btns"><button class="btn" data-a2="simnew">${simNew?"Show sample partners again":"Simulate a new EA"}</button><button class="btn" data-a2="copyres">Copy results</button></div>
  <ul class="tl">${TESTS.map(t=>{const r=R[t.id]||{};return `<li class="case"><div class="row"><b>${esc(t.id)} · ${esc(t.skill)}</b><span class="res-${r.status||"none"}">${r.status==="pass"?"Pass":r.status==="fail"?"Fail":"Not run"}</span></div><p><b>Do:</b> ${esc(t.prompt)}</p><p><b>Expect:</b> ${esc(t.expect)}</p>
   <textarea data-note="${esc(t.id)}" placeholder="Notes" style="min-height:44px;border-radius:10px;border:1px solid var(--edge);background:rgba(8,14,20,.5);padding:8px;font-size:16px">${esc(r.note||"")}</textarea>
   <div class="btns">${t.task?`<button class="btn" data-open="${esc(t.partner)}|${esc(t.task)}">Open</button>`:""}<button class="btn" data-res="${esc(t.id)}|pass">Pass</button><button class="btn" data-res="${esc(t.id)}|fail">Fail</button></div></li>`}).join("")}</ul>`;
}
function flowView(){
  const f=$("flow"),t=openT&&task(openT);if(!t){f.classList.remove("on");return}
  const p=P(t.partnerId);if(!p){f.classList.remove("on");return}
  const m=merged(p),st=prog(t.id),S2=stepsOf(t),d=doneN(t);
  f.classList.add("on");
  f.innerHTML=`<button class="x" data-close="flow" aria-label="Close">✕</button>
   <small class="sub">${esc(typeOf(t).name)} · ${esc(p.name)} · ${esc(t.when||t.date||"")}</small><h3 style="margin:4px 0 0;font-size:22px">${esc(t.title)}</h3>
   <p class="using">Using: ${esc(m.using)}</p>
   ${(t.flags||[]).length?`<div class="warnbox">${t.flags.map(x=>`<p>⚠ ${esc(x)}</p>`).join("")}</div>`:""}
   ${t.notes?`<p class="using">Notes: ${esc(t.notes)}</p>`:""}
   <div class="seg">${S2.map((s,i)=>`<i class="${st.done[i]?"d":""}"></i>`).join("")}</div><small class="sub">${d} of ${S2.length} steps done${db?" · shared with your EA team":""}</small>
   <ol class="steps">${S2.map((s,i)=>stepHTML(t,p,m,s,i)).join("")}</ol>
   ${t.source==="manual"?`<div class="btns" style="margin-top:12px"><button class="btn" data-a2="deltask">Delete this task</button></div>`:""}
   <p class="sample">${p.sample?"Sample data is fictional. ":""}Nothing is sent, booked or accepted from this page; the EA confirms every outward action.</p>`;
}
function stepHTML(t,p,m,s,i){
  const[k,title,help,src]=s,st=prog(t.id),v=st.val[i]||"",id=`s-${t.id}-${i}`;let act="";
  const ta=(ph,h)=>`<textarea id="${id}" data-in="${i}" placeholder="${esc(ph)}" style="${h?"min-height:"+h+"px":""}">${esc(v)}</textarea>`;
  if(k==="load")act=`<div class="res">${esc("Using: "+m.using+"\nHard rules: "+m.hard.length+" stacked\nEA must check: "+m.must.join("; "))}</div>`;
  if(k==="pull")act=`<div class="btns"><button class="pri" data-a="pull" data-i="${i}" data-src="${src}">Pull from ${src==="mail"?"Outlook":src==="calendar"?"Calendar":"SharePoint"}</button></div>${ta(has(src)?"Pulled data appears here.":"Microsoft 365 isn't set up: paste what you found here.")}`;
  if(k==="ask")act=`<label class="st" for="${id}">${esc(help||"What's missing?")}</label>${ta("Your answer")}`;
  if(k==="do")act=ta("Notes (optional)",60);
  if(k==="claude")act=`<div class="btns"><button class="pri" data-a="claude" data-i="${i}">${v?"Redraft":"Draft"} with Claude</button></div>${ta("The draft appears here and can be edited.")}`;
  if(k==="check")act=`<div class="res">${esc(((t.flags||[]).length?t.flags.map(x=>"⚠ "+x).join("\n"):"No hard-rule breaches recorded.")+"\nEA must check: "+m.must.join("; "))}</div>`;
  if(k==="push")act=`<div class="btns"><button class="pri" data-a="copy" data-i="${i}">Copy for Outlook</button>${has("draft")?`<button data-a="pushdraft" data-i="${i}">Push to Outlook drafts</button>`:""}</div><span class="st">${esc(v)}</span>`;
  if(k==="pref")act=`<label class="st" for="${id}">What did ${esc(p.name.split(" ")[0])} want differently that will repeat?</label>${ta("",60)}<div class="btns"><button data-a="prefline" data-i="${i}">Copy line for profile</button></div>`;
  return `<li class="step${st.done[i]?" done":""}"><div class="sh"><input type="checkbox" id="c-${id}" data-tick="${i}" ${st.done[i]?"checked":""}><label for="c-${id}">${esc(title)}</label><span class="kind ${k}">${KIND[k]}</span></div>${help&&k!=="ask"?`<p>${esc(help)}</p>`:""}<div class="act">${act}</div></li>`;
}
function all(){
  if(pk&&!P(pk))pk=null;
  if(!pk){const ps=partners();if(ps.length)pk=ps[0].id}
  $("modeTag").hidden=MODE!=="test";$("navTest").hidden=MODE!=="test";
  header();pins();donut();bars();tiles();active();msgs();drawer();flowView();
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===view)));
}

/* ============ MODALS ============ */
function modal(h){$("mbox").innerHTML=`<button class="x" data-close="modal" aria-label="Close">✕</button>`+h;$("modal").classList.add("on");const f=$("mbox").querySelector("input,select,textarea");f&&f.focus()}
function closeModal(){$("modal").classList.remove("on")}
function taskModal(){
  const p=cur();if(!p){modal(`<h3>Add the partner first</h3>${addPartnerForm()}`);return}
  const cu=p.custom||[];
  modal(`<h3>Add a task for ${esc(p.name.split(" ")[0])}</h3><p class="sub">Use a standard task from the plugin, or create a new type. New types are written back to ${esc(slug(p.name))}.md.</p>
  <form class="form" id="tform"><label>Task type<select id="tf-type">${CAT.tasks.map(t=>`<option value="${esc(t.type)}">${esc(t.name)} (standard)</option>`).join("")}${cu.map(c=>`<option value="${esc(c.type)}">${esc(c.name)} (${esc(p.name.split(" ")[0])})</option>`).join("")}<option value="__new">New task type…</option></select></label>
  <div id="tf-new" hidden><label>Name of the new task type<input id="tf-nname" autocomplete="off" placeholder="e.g. Client entertainment booking"></label>
   <label>When does it happen?<input id="tf-trig" autocomplete="off" placeholder="e.g. Before each client dinner"></label>
   <label>Steps, one per line<textarea id="tf-steps" style="min-height:110px" placeholder="Check dietary needs&#10;Book venue within budget&#10;Send details to Jane"></textarea></label></div>
  <label>Title<input id="tf-title" required autocomplete="off"></label>
  <div class="two"><label>Date<input id="tf-date" type="date" value="${TODAY}"></label><label>Time (optional)<input id="tf-time" type="time"></label></div>
  <label>Notes<textarea id="tf-notes" style="min-height:60px"></textarea></label>
  <div class="btns"><button class="btn pri" type="submit">Add task</button></div></form>`);
}
function addTask(){
  const p=cur(),type0=$("tf-type").value,title=$("tf-title").value.trim();if(!title)return;
  let type=type0,newC=null;
  if(type0==="__new"){const nm=$("tf-nname").value.trim();if(!nm){toast("Give the new task type a name.");return}
   newC={type:"c-"+slug(nm),name:nm,trigger:$("tf-trig").value.trim(),steps:$("tf-steps").value.split("\n").map(s=>s.trim()).filter(Boolean),added:ym,by:me,filter:"tasks"};
   type=newC.type;if(!(p.custom||[]).some(c=>c.type===type)&&!p.sample)put("partners",p.id,Object.assign({},p,{custom:(p.custom||[]).concat([newC])}));
   if(p.sample)p.custom=(p.custom||[]).concat([newC]);}
  const date=$("tf-date").value||TODAY,tm=$("tf-time").value,[H,M]=tm?tm.split(":").map(Number):[null,null];
  const tt=TT[type]||newC||(p.custom||[]).find(c=>c.type===type)||{};
  const id=`${p.id}-m-${Date.now().toString(36)}`;
  put("tasks",id,{id,partnerId:p.id,type,title,when:new Date(date+"T"+(tm||"12:00")).toLocaleString([], tm?{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}:{weekday:"short",day:"numeric",month:"short"}),date,at:date===TODAY&&tm?H+M/60:null,f:tt.filter||"tasks",s:tt.name||"Task",flags:[],source:"manual",notes:$("tf-notes").value.trim(),by:me});
  closeModal();openT=id;all();
  const p2=cur(),wi=Math.max(0,(p2.custom||[]).findIndex(c=>c.type===type));
  if(newC){modal(`<h3>Write the new task type back to ${esc(p.name)}'s profile</h3><p class="sub">Add this under “## Partner-specific tasks” in partners/${esc(slug(p.name))}.md, so the plugin and other EAs pick it up.</p><div class="block">${esc(wbBlock(p,newC))}</div><div class="btns"><button class="btn pri" data-wbn="1">Copy</button>${has("writeFile")?`<button class="btn" data-wbp="${wi}">Push to SharePoint (pending file)</button>`:""}<button class="btn" data-close="modal">Later</button></div><p class="sub">It also appears in the Profile view until it's written back.</p>`);
   $("mbox").dataset.block=wbBlock(p,newC)}
}
function addPartner(){
  const name=$("pf-name").value.trim();if(!name)return;
  const id=slug(name)+"-"+Date.now().toString(36).slice(-4);
  put("partners",id,{id,name,role:$("pf-role").value,practice:$("pf-prac").value,email:$("pf-email").value.trim(),eaIds:[me],custom:[],created:TODAY});
  pk=id;closeModal();view="dash";all();scan(id);
}

/* ============ STEP ACTIONS ============ */
async function pullSrc(src,t){
  const p=P(t.partnerId);
  if(has(src)){try{const r=await call(src,p);const raw=typeof r.payload==="string"?r.payload:JSON.stringify(r.payload);
     if(src==="mail"){mail[p.id]=parseEmails(r.payload,p);pulledAt[p.id]=hm()}
     if(sample){try{const a=await sample(`You help an executive assistant. From this Microsoft 365 ${src} data, extract only what matters for the task "${t.title}" (${typeOf(t).name}) for ${p.name}. Short bullet lines, no preamble.\n\nDATA:\n${raw.slice(0,12000)}`,{modelTier:"quick"});return a.text}catch(e){}}
     return raw.slice(0,2000)}catch(e){return connMsg(e)}}
  if(t.pull&&t.pull[src]){pulledAt[p.id]=hm()+" (sample)";return t.pull[src]}
  return"";
}
const FORMAT={prep:m=>`Write a one-page meeting brief. Sections in this order: ${m.brief.join("; ")}. Put any ⚠ flags at the top.`,
 triage:()=>"Classify each email P1/P2/P3, give a 5-bullet summary with decisions first, then short draft replies for items the EA can handle. Label client replies 'for the partner to send'.",
 travel:()=>"Give 3 travel options as a short table (route, times, layovers, class, indicative cost, rule fit), then a draft itinerary, then booking-request text. Loyalty numbers: 'see vault'. Prices are indicative.",
 pack:()=>"Produce: cover note, numbered agenda with paper references, papers index, missing/out-of-date papers, and a chase-list email draft.",
 profile:()=>"Write the partner profile markdown using the template sections, recording ONLY differences from the firm and practice defaults. Mark hard rules and delegation limits 'pending partner sign-off'."};
async function act(a,i,btn){
  const t=task(openT),p=P(t.partnerId),m=merged(p),S2=stepsOf(t);
  if(a==="pull"){btn.disabled=true;btn.textContent="Pulling…";const v=await pullSrc(btn.dataset.src,t);
    if(!v){toast("Microsoft 365 isn't set up here. Paste what you found into the box.");btn.disabled=false;btn.textContent="Pull";return}
    setProg(t.id,x=>{x.val[i]=v;x.done[i]=1});all();return}
  if(a==="claude"){const box=$(`s-${t.id}-${i}`);
    const ctx=S2.map((s,j)=>prog(t.id).val[j]&&j!==i?`## ${s[1]}\n${prog(t.id).val[j]}`:"").filter(Boolean).join("\n\n");
    const tmpl=`${typeOf(t).name}: ${t.title}\n${(t.flags||[]).map(f=>"⚠ "+f).join("\n")}\n\n`+(t.type==="prep"?m.brief.map(b=>b+":\n").join("\n"):"");
    if(!sample){setProg(t.id,x=>{x.val[i]="[Template: Claude isn't available in this view]\n\n"+tmpl;x.done[i]=1});all();return}
    btn.disabled=true;btn.textContent="Drafting…";
    const steps=TT[t.type]?"":`Task steps: ${(typeOf(t).steps||[]).join("; ")}.`;
    const prompt=`You are an executive assistant's drafting tool at a law firm. Task: ${typeOf(t).name}: "${t.title}" for ${p.name} (${p.role}), ${t.when||t.date}. ${steps}\nMerged profile (${m.using}):\n- Hard rules: ${m.hard.join("; ")}\n- EA must check: ${m.must.join("; ")}\n${m.text?"Partner profile text:\n"+m.text.slice(0,4000):""}\nFlags: ${(t.flags||[]).join("; ")||"none"}\nNotes: ${t.notes||"none"}\n\nWhat the EA has gathered:\n${ctx||"(nothing yet: say what's missing)"}\n\n${FORMAT[t.type]?FORMAT[t.type](m):"Write what this task needs, briefly."}\nUse only the facts given; write "[missing: …]" where something isn't known. Never claim anything was sent or booked. Plain text, no preamble.`;
    let out="";
    try{const r=await sample(prompt,{modelTier:"default",cache:false,onText:({text})=>{if(box)box.value=text}});out=r.text}
    catch(e){out=(e&&e.code==="rate_limited"?"Claude is busy. Try again in a minute.\n\n":e&&e.code==="not_granted"?"Claude isn't allowed for this page.\n\n":"")+tmpl}
    setProg(t.id,x=>{x.val[i]=out;x.done[i]=1});all();return}
  if(a==="copy"){const ci=S2.findIndex(s=>s[0]==="claude"),txt=prog(t.id).val[ci]||"";
    let msg;try{await navigator.clipboard.writeText(txt);msg="Copied at "+hm()+": paste into Outlook, review, then send it yourself."}catch(e){msg="Copy was blocked: select the draft text above and copy it."}
    setProg(t.id,x=>{x.val[i]=msg;x.done[i]=1});all();return}
  if(a==="pushdraft"){const ci=S2.findIndex(s=>s[0]==="claude");btn.disabled=true;let msg;
    try{await call("draft",p,{subject:t.title,body:prog(t.id).val[ci]||""});msg="Pushed to Outlook drafts at "+hm()+". Review and send from Outlook."}
    catch(e){msg=connMsg(e)+(/unavailable|upstream/.test(e&&e.code||"")?" Check Outlook drafts before pushing again.":"")}
    setProg(t.id,x=>{x.val[i]=msg;x.done[i]=1});all();return}
  if(a==="prefline"){const v=($(`s-${t.id}-${i}`)||{}).value||"";if(!v.trim())return;const line=`- ${ym}: ${v.trim()}`;
    try{await navigator.clipboard.writeText(line);btn.textContent="Copied: paste under Learned preferences"}catch(e){btn.textContent=line}
    setProg(t.id,x=>{x.val[i]=v;x.done[i]=1});return}
}
async function pushWB(idx){
  const p=cur(),c=(p.custom||[])[idx];if(!c)return;
  const content=`# Pending partner-specific tasks for ${p.name}\n> Written by EA Desk. Merge into partners/${slug(p.name)}.md at the next profile review (exec-profile-manager).\n\n`+(p.custom||[]).map(x=>wbBlock(p,x)).join("\n\n");
  try{await call("writeFile",p,{path:`EA-Profiles/partners/${slug(p.name)}.pending-tasks.md`,content});mark(p,idx,"Pushed to SharePoint pending file "+hm());toast("Written to the pending tasks file. It's merged into the profile at review.")}
  catch(e){toast(connMsg(e))}
}
function mark(p,idx,txt){if(p.sample){p.custom[idx].written=txt}else{const cu=(p.custom||[]).map((c,j)=>j===idx?Object.assign({},c,{written:txt}):c);put("partners",p.id,Object.assign({},p,{custom:cu}))}all()}

/* ============ EVENTS ============ */
document.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="pform")addPartner();if(e.target.id==="tform")addTask()});
document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;const D=b.dataset;
  if(b.id==="bgPick"){bgPicker();return}
  if(D.bgid){applyBg(D.bgid);document.querySelectorAll(".bgcard").forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.bgid===bgId)));pins();return}
  if(D.close){if(D.close==="flow")openT=null;else if(D.close==="modal"){closeModal();return}else view="dash";all();return}
  if(D.v){view=D.v;openT=null;all();return}
  if(D.f){filt.has(D.f)?filt.delete(D.f):filt.add(D.f);pins();return}
  if(D.m==="task"){taskModal();return}
  if(D.m==="partner"){modal(`<h3>Add a partner you support</h3>${addPartnerForm()}`);return}
  if(D.sel!=null&&!D.t){sel=D.sel;pins();return}
  if(D.t){if(D.sel)sel=D.sel;openT=D.t;all();return}
  if(D.a&&openT){act(D.a,+D.i,b);return}
  if(D.wb!=null){const p=cur(),c=p.custom[+D.wb];try{await navigator.clipboard.writeText(wbBlock(p,c));mark(p,+D.wb,"Copied "+hm()+": paste into the profile")}catch(x){toast("Copy was blocked: select the text and copy it.")}return}
  if(D.wbn){try{await navigator.clipboard.writeText($("mbox").dataset.block||"");const p=cur();mark(p,Math.max(0,(p.custom||[]).length-1),"Copied "+hm()+": paste into the profile");toast("Copied. Paste it under “## Partner-specific tasks”.")}catch(x){toast("Copy was blocked: select the text and copy it.")}closeModal();return}
  if(D.wbp!=null){pushWB(+D.wbp);return}
  if(D.test){const k=D.test,box=$("tr-"+k);box.hidden=false;box.textContent="Calling…";const t0=performance.now();
    try{const r=await call(k,cur(),{subject:"EA Desk test",body:"Test draft from EA Desk. Delete me.",path:"EA-Profiles/_ea-desk-test.md",content:"EA Desk connection test. Delete me."});box.textContent=`OK in ${Math.round(performance.now()-t0)} ms\n`+JSON.stringify(r.payload,null,1).slice(0,1200)}catch(x){box.textContent=connMsg(x)}return}
  if(D.res){const[id,st]=D.res.split("|");put("results",id,Object.assign({},S.results[id]||{},{status:st,by:me,at:new Date().toLocaleString()}));drawer();return}
  if(D.open){const[pp,tt]=D.open.split("|");if(simNew){simNew=false;try{localStorage.setItem(LK("simNew"),"0")}catch(x){}}pk=pp;openT=tt;all();return}
  const a2=D.a2;
  if(a2==="scan"){const p=cur();if(!p){toast("Add the partner you support first.");return}b.disabled=true;await scan(p.id);b.disabled=false;return}
  if(a2==="simnew"){simNew=!simNew;try{localStorage.setItem(LK("simNew"),simNew?"1":"0")}catch(x){}pk=null;openT=null;view="dash";all();return}
  if(a2==="copyres"){const txt=TESTS.map(t=>`${t.id}\t${S.results[t.id]?.status||"not run"}\t${S.results[t.id]?.note||""}`).join("\n");try{await navigator.clipboard.writeText(txt);toast("Results copied.")}catch(x){toast("Copy was blocked.")}return}
  if(a2==="deltask"){const id=openT;openT=null;delete S.tasks[id];try{localStorage.setItem(LK("tasks"),JSON.stringify(S.tasks))}catch(x){}if(db)db.doc("tasks/"+id).delete().catch(()=>{});all();return}
  if(a2==="editp"){const p=cur();modal(`<h3>Edit ${esc(p.name)}</h3><form class="form" id="eform"><label>Mailbox<input id="ef-email" type="email" value="${esc(p.email||"")}"></label><label>Practice<select id="ef-prac">${Object.entries(CAT.practices).map(([k,v])=>`<option value="${esc(k)}" ${k===p.practice?"selected":""}>${esc(v.name)}</option>`).join("")}</select></label><div class="btns"><button class="btn pri" data-a2="saveedit" type="button">Save</button><button class="btn" data-a2="unlink" type="button">Stop supporting ${esc(p.name.split(" ")[0])}</button></div></form>`);return}
  if(a2==="saveedit"){const p=cur();put("partners",p.id,Object.assign({},p,{email:$("ef-email").value.trim(),practice:$("ef-prac").value}));closeModal();all();return}
  if(a2==="unlink"){const p=cur();put("partners",p.id,Object.assign({},p,{eaIds:(p.eaIds||[]).filter(x=>x!==me)}));pk=null;closeModal();all();return}
  if(a2==="loadprof"){const p=cur();if(!has("files")){toast("SharePoint isn't set up in this dashboard yet.");return}b.disabled=true;
    try{const r=await call("files",p,{path:`EA-Profiles/partners/${slug(p.name)}.md`});const txt=typeof r.payload==="string"?r.payload:JSON.stringify(r.payload);put("partners",p.id,Object.assign({},p,{profileText:txt.slice(0,20000),profileAt:hm()}));toast("Profile loaded.")}catch(x){toast(connMsg(x))}b.disabled=false;return}
  if(a2==="findp"){const box=$("findres");box.textContent="Looking…";
    try{const r=await call("profiles",null);const raw=typeof r.payload==="string"?r.payload:JSON.stringify(r.payload);let list=null;
      if(sample&&sample.json)try{list=await sample.json(`From this EA-Profiles listing, return a JSON array of partners whose EA is "${meName}". Each item: {"name","practice","email"}. Practice is one of ${Object.keys(CAT.practices).join(", ")}. Return [] if none.\n\n${raw.slice(0,12000)}`)}catch(x){}
      if(Array.isArray(list)&&list.length){box.innerHTML=list.map((x,j)=>`<button class="btn" data-pick="${j}">Add ${esc(x.name)}</button>`).join(" ");box._list=list}else box.textContent="No partners listed for you. Add them above."}catch(x){box.textContent=connMsg(x)}return}
  if(D.pick!=null){const x=$("findres")._list[+D.pick];$("pf-name").value=x.name||"";$("pf-email").value=x.email||"";if(CAT.practices[x.practice])$("pf-prac").value=x.practice;return}
});
document.addEventListener("change",e=>{const x=e.target;
  if(x.dataset.tick!=null&&openT){const i=+x.dataset.tick;setProg(openT,p=>{if(x.checked)p.done[i]=1;else delete p.done[i]});all();return}
  if(x.id==="partner"){if(x.value==="__add"){x.value=pk||"";modal(`<h3>Add a partner you support</h3>${addPartnerForm()}`);return}pk=x.value||null;sel=null;openT=null;all();if(pk&&!pulledAt[pk])scan(pk,true);return}
  if(x.id==="tf-type"){$("tf-new").hidden=x.value!=="__new";$("tf-nname").required=x.value==="__new"}
});
document.addEventListener("input",e=>{const x=e.target;
  if(x.dataset.in!=null&&openT){const i=+x.dataset.in,v=x.value;setProg(openT,p=>{p.val[i]=v;if(v.trim()&&!/^(claude)$/.test(stepsOf(task(openT))[i][0]))p.done[i]=1})}
  if(x.dataset.note){const id=x.dataset.note;put("results",id,Object.assign({},S.results[id]||{},{note:x.value}))}
  if(x.id==="q"){search=x.value.trim().toLowerCase();pins();msgs();if(view==="tasks")drawer()}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("modal").classList.contains("on"))closeModal();else if(openT)openT=null;else view="dash";all()}});
const ro=new ResizeObserver(()=>pins());ro.observe(document.querySelector(".scene"));
all();

/* ============ CAPABILITIES ============ */
(async()=>{
  const cl=window.claude;if(!cl||!cl.use)return;
  cl.use("sample").then(s=>{sample=s;if(view==="conn")drawer()}).catch(()=>{});
  cl.use("mcp").then(async m=>{mcp=m;if(!m||!Object.values(M365).some(x=>x&&x.tool))return;
    try{const l=await m.listTools(M365.server);connOK=l.servers.some(s=>s.server===M365.server&&s.tools.length);all()}catch(e){connOK=false}}).catch(()=>{});
  try{const u=await cl.use("user");if(u){userCap=u;const id=await u.id();if(id)me=id;try{const mm=await u.me();meName=(mm&&mm.name)||""}catch(e){}}}catch(e){}
  try{const d=await cl.use("db");if(d){db=d;
    const watch=col=>db.collection(col).onSnapshot(snap=>{if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;const o={};for(const doc of snap.docs){const x=doc.data();if(x&&x.id)o[x.id]=JSON.parse(JSON.stringify(x))}S[col]=o;try{localStorage.setItem(LK(col),JSON.stringify(o))}catch(e){}
      const a=document.activeElement;if(!(a&&/TEXTAREA|INPUT|SELECT/.test(a.tagName)))all()},()=>{});
    ["partners","tasks","progress"].concat(MODE==="test"?["results"]:[]).forEach(watch);}}catch(e){}
  all();
  if(MODE==="live"){const p=cur();if(p&&!pulledAt[p.id])scan(p.id)}
})();
}
