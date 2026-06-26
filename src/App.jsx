import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/* ════════════════════════════════════════════════════════
   DATA
════════════════════════════════════════════════════════ */
const USERS_DB = [
  { id:1, name:"Alex Morgan",  email:"admin@nexflow.com", password:"admin123", role:"Director",  avatar:"AM", color:"#6366f1", dept:"Executive", phone:"+1 555-0101", timezone:"EST", skills:["Strategy","Management","Finance"] },
  { id:2, name:"Jordan Lee",   email:"lead@nexflow.com",  password:"lead123",  role:"Team Lead", avatar:"JL", color:"#0ea5e9", dept:"Engineering", phone:"+1 555-0102", timezone:"PST", skills:["React","Node","Leadership"] },
  { id:3, name:"Sam Rivera",   email:"dev@nexflow.com",   password:"dev123",   role:"Developer", avatar:"SR", color:"#10b981", dept:"Engineering", phone:"+1 555-0103", timezone:"CST", skills:["Python","API","Docker"] },
];

const INITIAL_PROJECTS = [
  { id:1, name:"NexFlow Redesign",          description:"Full UI/UX overhaul of the main product.", status:"active",    priority:"high",     progress:72,  deadline:"2026-07-15", budget:48000, spent:32000, team:[1,2,3], category:"Design",      pinned:false, tags:["UI","UX","Branding"],       milestones:[{id:1,title:"Research done",done:true},{id:2,title:"Wireframes approved",done:true},{id:3,title:"Dev handoff",done:false}], risks:"medium", healthScore:78 },
  { id:2, name:"API Integration v3",         description:"Connect third-party services and modernize REST endpoints.", status:"active",    priority:"critical", progress:45,  deadline:"2026-06-30", budget:62000, spent:28000, team:[1,3],   category:"Engineering", pinned:true,  tags:["Backend","API"],            milestones:[{id:1,title:"Auth endpoints",done:true},{id:2,title:"Rate limiting",done:false},{id:3,title:"Docs published",done:false}], risks:"high",   healthScore:55 },
  { id:3, name:"Mobile App Launch",          description:"iOS & Android release for Q3 milestone.", status:"planning",  priority:"medium",   progress:18,  deadline:"2026-09-01", budget:90000, spent:12000, team:[2,3],   category:"Mobile",      pinned:false, tags:["iOS","Android"],            milestones:[{id:1,title:"Design complete",done:false},{id:2,title:"MVP build",done:false},{id:3,title:"Beta launch",done:false}], risks:"low",    healthScore:90 },
  { id:4, name:"Data Analytics Dashboard",   description:"Real-time metrics and reporting panel for executives.", status:"review",     priority:"high",     progress:89,  deadline:"2026-06-10", budget:35000, spent:31000, team:[1,2],   category:"Analytics",   pinned:false, tags:["Data","BI"],                milestones:[{id:1,title:"Schema locked",done:true},{id:2,title:"Charts built",done:true},{id:3,title:"UAT",done:false}], risks:"low",    healthScore:85 },
  { id:5, name:"Security Audit 2026",        description:"Penetration testing and compliance review.", status:"completed", priority:"critical", progress:100, deadline:"2026-05-01", budget:25000, spent:24500, team:[1],     category:"Security",    pinned:false, tags:["Security","Compliance"],    milestones:[{id:1,title:"Scope defined",done:true},{id:2,title:"Testing complete",done:true},{id:3,title:"Report delivered",done:true}], risks:"none",   healthScore:100 },
];

const INITIAL_TASKS = [
  { id:1, projectId:1, title:"Finalize color system",       assignee:2, status:"done",       priority:"high",     due:"2026-06-05", comments:3,  subtasks:[{id:1,title:"Primary palette",done:true},{id:2,title:"Dark mode tokens",done:true}], timeLogged:6,  timeEstimate:8,  labels:["Design"] },
  { id:2, projectId:1, title:"Component library setup",     assignee:3, status:"inprogress", priority:"high",     due:"2026-06-12", comments:1,  subtasks:[{id:1,title:"Button variants",done:true},{id:2,title:"Form elements",done:false}], timeLogged:4,  timeEstimate:12, labels:["Dev"] },
  { id:3, projectId:1, title:"User testing round 2",        assignee:1, status:"todo",       priority:"medium",   due:"2026-07-01", comments:5,  subtasks:[], timeLogged:0,  timeEstimate:5,  labels:["QA","Research"] },
  { id:4, projectId:2, title:"OAuth 2.0 endpoints",         assignee:3, status:"inprogress", priority:"critical", due:"2026-06-20", comments:2,  subtasks:[{id:1,title:"Token refresh",done:false},{id:2,title:"Scope validation",done:false}], timeLogged:8,  timeEstimate:20, labels:["Backend"] },
  { id:5, projectId:2, title:"Rate limiter middleware",      assignee:3, status:"todo",       priority:"high",     due:"2026-06-25", comments:0,  subtasks:[], timeLogged:0,  timeEstimate:6,  labels:["Backend"] },
  { id:6, projectId:4, title:"Chart rendering engine",      assignee:2, status:"review",     priority:"high",     due:"2026-06-08", comments:4,  subtasks:[{id:1,title:"Line charts",done:true},{id:2,title:"Bar charts",done:true},{id:3,title:"Pie charts",done:false}], timeLogged:10, timeEstimate:12, labels:["Frontend"] },
];

const INITIAL_ANNOUNCEMENTS = [
  { id:1, author:1, text:"Q3 planning meeting scheduled for June 5th — all leads please confirm attendance.", time:"2h ago", pinned:true },
  { id:2, author:2, text:"API v3 staging environment is live. Testers please begin integration checks.", time:"5h ago", pinned:false },
  { id:3, author:1, text:"New budget guidelines have been posted. Please review before the next sprint.", time:"1d ago", pinned:false },
];

const ACTIVITY_LOG = [
  { id:1, user:2, action:"moved task",     detail:"Component library setup → In Progress", time:"30m ago", projectId:1 },
  { id:2, user:3, action:"completed task", detail:"Finalize color system",                 time:"2h ago",  projectId:1 },
  { id:3, user:1, action:"created project",detail:"Security Audit 2026",                  time:"1d ago",  projectId:5 },
  { id:4, user:2, action:"added comment",  detail:"User testing round 2 — 3 comments",    time:"3h ago",  projectId:1 },
  { id:5, user:3, action:"logged time",    detail:"OAuth 2.0 endpoints — 8h logged",      time:"4h ago",  projectId:2 },
];

const INITIAL_INVOICES = [
  { id:1, projectId:1, number:"INV-001", amount:12000, status:"paid",    due:"2026-05-15", client:"Acme Corp",     issued:"2026-05-01" },
  { id:2, projectId:2, number:"INV-002", amount:18500, status:"pending", due:"2026-06-30", client:"TechStart Inc",  issued:"2026-06-01" },
  { id:3, projectId:3, number:"INV-003", amount:25000, status:"draft",   due:"2026-07-15", client:"GlobalMedia Ltd",issued:"2026-06-10" },
  { id:4, projectId:4, number:"INV-004", amount:8000,  status:"overdue", due:"2026-05-20", client:"DataViz Co",     issued:"2026-04-20" },
];

const INITIAL_RISKS = [
  { id:1, projectId:2, title:"Third-party API deprecation",   severity:"high",   probability:"medium", status:"open",     mitigation:"Identify fallback vendor by June 20" },
  { id:2, projectId:1, title:"Designer availability conflict", severity:"medium", probability:"high",   status:"mitigated",mitigation:"Hired contract designer for July" },
  { id:3, projectId:3, title:"App store review delays",        severity:"low",    probability:"high",   status:"open",     mitigation:"Submit 3 weeks early" },
  { id:4, projectId:4, title:"Data privacy compliance gap",    severity:"high",   probability:"low",    status:"open",     mitigation:"Legal review scheduled" },
];

const INITIAL_SPRINTS = [
  { id:1, projectId:1, name:"Sprint 1", start:"2026-05-01", end:"2026-05-14", status:"completed", velocity:32 },
  { id:2, projectId:1, name:"Sprint 2", start:"2026-05-15", end:"2026-05-28", status:"completed", velocity:28 },
  { id:3, projectId:1, name:"Sprint 3", start:"2026-05-29", end:"2026-06-11", status:"active",    velocity:0  },
  { id:4, projectId:2, name:"Sprint 1", start:"2026-05-20", end:"2026-06-02", status:"completed", velocity:24 },
  { id:5, projectId:2, name:"Sprint 2", start:"2026-06-03", end:"2026-06-16", status:"active",    velocity:0  },
];

const INITIAL_TIMELOG = [
  { id:1, userId:2, taskId:1, projectId:1, hours:6,  date:"2026-05-30", note:"Finalized primary palette" },
  { id:2, userId:3, taskId:2, projectId:1, hours:4,  date:"2026-05-31", note:"Button system done" },
  { id:3, userId:3, taskId:4, projectId:2, hours:8,  date:"2026-05-31", note:"Auth flow implemented" },
  { id:4, userId:2, taskId:6, projectId:4, hours:10, date:"2026-05-29", note:"Line & bar charts complete" },
];

/* ════════════════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════════════════ */
const pct = (s, t) => t ? Math.round((s / t) * 100) : 0;
const fmtCur = n => "$" + Number(n).toLocaleString();
const daysLeft = d => Math.ceil((new Date(d) - new Date()) / 86400000);
const uid = () => Date.now() + Math.random();

const STATUS_CFG = {
  planning:  { label:"Planning",   color:"#f59e0b", bg:"#fef3c7" },
  active:    { label:"Active",     color:"#6366f1", bg:"#ede9fe" },
  review:    { label:"In Review",  color:"#0ea5e9", bg:"#e0f2fe" },
  completed: { label:"Completed",  color:"#10b981", bg:"#d1fae5" },
  paused:    { label:"Paused",     color:"#94a3b8", bg:"#f1f5f9" },
};
const PRIORITY_CFG = {
  low:      { label:"Low",      color:"#94a3b8" },
  medium:   { label:"Medium",   color:"#f59e0b" },
  high:     { label:"High",     color:"#f97316" },
  critical: { label:"Critical", color:"#ef4444" },
};
const TASK_STATUS = {
  todo:       { label:"To Do",       color:"#94a3b8", bg:"#f8fafc" },
  inprogress: { label:"In Progress", color:"#6366f1", bg:"#ede9fe" },
  review:     { label:"Review",      color:"#0ea5e9", bg:"#e0f2fe" },
  done:       { label:"Done",        color:"#10b981", bg:"#d1fae5" },
};
const INVOICE_STATUS = {
  draft:   { label:"Draft",   color:"#94a3b8", bg:"#f1f5f9" },
  pending: { label:"Pending", color:"#f59e0b", bg:"#fef3c7" },
  paid:    { label:"Paid",    color:"#10b981", bg:"#d1fae5" },
  overdue: { label:"Overdue", color:"#ef4444", bg:"#fee2e2" },
};
const RISK_SEV = {
  low:    { label:"Low",    color:"#10b981" },
  medium: { label:"Medium", color:"#f59e0b" },
  high:   { label:"High",   color:"#ef4444" },
};

/* ════════════════════════════════════════════════════════
   TINY COMPONENTS
════════════════════════════════════════════════════════ */
const Avatar = ({ user, size=32 }) => (
  <div style={{ width:size, height:size, borderRadius:"50%", background:user?.color||"#e2e8f0", color:"#fff", fontWeight:700, fontSize:size*.35, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontFamily:"'Plus Jakarta Sans',sans-serif", border:"2px solid #fff", boxShadow:"0 1px 4px rgba(0,0,0,.12)" }}>{user?.avatar||"?"}</div>
);

const Badge = ({ cfg, label }) => (
  <span style={{ padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:700, color:cfg.color, background:cfg.bg||cfg.color+"18", fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:".3px", whiteSpace:"nowrap" }}>{label||cfg.label}</span>
);

const ProgressBar = ({ value, color="#6366f1", height=6, animated=false }) => (
  <div style={{ background:"#f1f5f9", borderRadius:99, height, overflow:"hidden" }}>
    <div style={{ width:`${value}%`, height:"100%", borderRadius:99, background: value>=100?"#10b981":color, transition:"width .6s cubic-bezier(.4,0,.2,1)", backgroundImage:animated?"linear-gradient(90deg,transparent 0%,rgba(255,255,255,.3) 50%,transparent 100%)":undefined, backgroundSize:animated?"200% 100%":undefined }} />
  </div>
);

const ICON_MAP = {
    dashboard:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    folder:<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>,
    task:<><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></>,
    team:<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    calendar:<><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    bell:<><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
    settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
    logout:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    plus:<><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    search:<><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    chart:<><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    pin:<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
    chat:<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>,
    file:<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></>,
    edit:<><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash:<><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
    eye:<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    report:<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>,
    star:<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    activity:<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    upload:<><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></>,
    menu:<><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    x:<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    send:<><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
    timer:<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    budget:<><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    check:<polyline points="20 6 9 17 4 12"/>,
    grid:<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    list:<><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
    flag:<><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></>,
    zap:<><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>,
    award:<><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></>,
    invoice:<><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
    risk:<><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
    sprint:<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/><path d="M16 6l2-2"/></>,
    clock:<><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    gantt:<><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></>,
    goal:<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    note:<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
    link:<><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    copy:<><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    download:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    home:<><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    expand:<><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></>,
    refresh:<><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
};

const Icon = ({ name, size=18, color="currentColor" }) => {
  const P = { strokeWidth:"2", strokeLinecap:"round", strokeLinejoin:"round" };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} {...P}>{ICON_MAP[name]||null}</svg>;
};

/* ── shared form atoms ── */
const Input = ({ style:s, ...p }) => (
  <input {...p} style={{ width:"100%", padding:"10px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:14, outline:"none", boxSizing:"border-box", color:"#0f172a", background:"#f8fafc", fontFamily:"'Plus Jakarta Sans',sans-serif", ...s }}
    onFocus={e=>e.target.style.borderColor="#6366f1"} onBlur={e=>e.target.style.borderColor="#e2e8f0"} />
);
const Sel = ({ style:s, ...p }) => (
  <select {...p} style={{ width:"100%", padding:"10px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:14, outline:"none", boxSizing:"border-box", color:"#0f172a", background:"#f8fafc", fontFamily:"'Plus Jakarta Sans',sans-serif", ...s }}
    onFocus={e=>e.target.style.borderColor="#6366f1"} onBlur={e=>e.target.style.borderColor="#e2e8f0"} />
);
const FF = ({ label, children }) => (
  <div style={{ marginBottom:16 }}>
    <label style={{ display:"block", fontSize:12, fontWeight:700, color:"#374151", marginBottom:5, textTransform:"uppercase", letterSpacing:".4px" }}>{label}</label>
    {children}
  </div>
);
const Btn = ({ children, onClick, variant="primary", icon, disabled, small, style:xs }) => {
  const V = {
    primary:   { background:"linear-gradient(135deg,#6366f1,#818cf8)", color:"#fff", boxShadow:"0 4px 14px rgba(99,102,241,.35)", border:"none" },
    secondary: { background:"#f8fafc", color:"#374151", border:"1.5px solid #e2e8f0", boxShadow:"none" },
    danger:    { background:"#fee2e2", color:"#dc2626", border:"none", boxShadow:"none" },
    success:   { background:"#d1fae5", color:"#059669", border:"none", boxShadow:"none" },
    ghost:     { background:"transparent", color:"#6366f1", border:"1.5px solid #6366f1", boxShadow:"none" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ display:"inline-flex", alignItems:"center", gap:6, padding:small?"7px 13px":"10px 18px", borderRadius:11, cursor:disabled?"not-allowed":"pointer", fontSize:small?12:13, fontWeight:700, fontFamily:"'Plus Jakarta Sans',sans-serif", transition:"all .2s", opacity:disabled?.6:1, ...V[variant], ...xs }}>{icon&&<Icon name={icon} size={small?13:15} color="currentColor"/>}{children}</button>;
};
const Modal = ({ children, onClose, title, width=520 }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.4)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000, padding:20, backdropFilter:"blur(2px)" }} onClick={onClose}>
    <div style={{ background:"#fff", borderRadius:22, padding:30, width:"100%", maxWidth:width, maxHeight:"88vh", overflowY:"auto", boxShadow:"0 24px 64px rgba(0,0,0,.2)" }} onClick={e=>e.stopPropagation()}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
        <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:"#0f172a" }}>{title}</h2>
        <button onClick={onClose} style={{ background:"#f1f5f9", border:"none", borderRadius:10, cursor:"pointer", width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="x" size={16} color="#64748b"/></button>
      </div>
      {children}
    </div>
  </div>
);

/* ════════════════════════════════════════════════════════
   LOGIN
════════════════════════════════════════════════════════ */
/* ── inject font once at module level ── */
if (typeof document !== "undefined" && !document.getElementById("nf-font")) {
  const lk = document.createElement("link");
  lk.id = "nf-font";
  lk.rel = "stylesheet";
  lk.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap";
  document.head.appendChild(lk);
}

const LoginPage = ({ onLogin }) => {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [show,setShow]=useState(false); const [sel,setSel]=useState(null);
  const go = () => { setError(""); const u=USERS_DB.find(u=>u.email===email&&u.password===password); u?onLogin(u):setError("Invalid credentials. Use a demo account."); };
  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg,#f8faff 0%,#eef2ff 50%,#fafbff 100%)", fontFamily:"'Plus Jakarta Sans',sans-serif", padding:20, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:-100, right:-100, width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(99,102,241,.09) 0%,transparent 70%)" }}/>
      <div style={{ position:"absolute", bottom:-60, left:-60, width:380, height:380, borderRadius:"50%", background:"radial-gradient(circle,rgba(14,165,233,.07) 0%,transparent 70%)" }}/>
      <div style={{ width:"100%", maxWidth:460, zIndex:1 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", width:60, height:60, borderRadius:18, background:"linear-gradient(135deg,#6366f1,#818cf8)", boxShadow:"0 10px 28px rgba(99,102,241,.4)", marginBottom:14 }}><Icon name="activity" size={30} color="#fff"/></div>
          <h1 style={{ fontSize:30, fontWeight:900, color:"#0f172a", margin:0, letterSpacing:"-1px" }}>NexFlow</h1>
          <p style={{ color:"#64748b", fontSize:14, marginTop:5, marginBottom:0 }}>Project Management Platform</p>
        </div>
        <div style={{ background:"#fff", borderRadius:24, padding:34, boxShadow:"0 4px 6px -1px rgba(0,0,0,.04),0 24px 64px -10px rgba(99,102,241,.14)", border:"1px solid rgba(99,102,241,.1)" }}>
          <h2 style={{ fontSize:20, fontWeight:800, color:"#0f172a", margin:"0 0 4px" }}>Welcome back</h2>
          <p style={{ color:"#64748b", fontSize:13, margin:"0 0 24px" }}>Sign in to your workspace</p>
          <FF label="Email"><Input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@nexflow.com"/></FF>
          <FF label="Password">
            <div style={{ position:"relative" }}>
              <Input value={password} onChange={e=>setPassword(e.target.value)} type={show?"text":"password"} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&go()} style={{ paddingRight:42 }}/>
              <button onClick={()=>setShow(!show)} style={{ position:"absolute", right:11, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#94a3b8", padding:3 }}><Icon name="eye" size={16}/></button>
            </div>
          </FF>
          {error&&<div style={{ background:"#fef2f2", border:"1px solid #fecaca", color:"#dc2626", borderRadius:10, padding:"10px 14px", fontSize:13, marginBottom:14 }}>{error}</div>}
          <button onClick={go} style={{ width:"100%", padding:13, borderRadius:12, border:"none", cursor:"pointer", background:"linear-gradient(135deg,#6366f1,#818cf8)", color:"#fff", fontSize:15, fontWeight:800, marginBottom:22, boxShadow:"0 4px 16px rgba(99,102,241,.4)", transition:"all .2s" }}>Sign In →</button>
          <div style={{ borderTop:"1px solid #f1f5f9", paddingTop:18 }}>
            <p style={{ fontSize:11, color:"#94a3b8", marginBottom:12, textAlign:"center", fontWeight:700, letterSpacing:".5px", textTransform:"uppercase" }}>Quick Demo Access</p>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {USERS_DB.map(u=>(
                <button key={u.id} onClick={()=>{setEmail(u.email);setPassword(u.password);setSel(u.id);setError("");}} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", borderRadius:12, border:`1.5px solid ${sel===u.id?u.color:"#e2e8f0"}`, background:sel===u.id?u.color+"0d":"#f8fafc", cursor:"pointer", transition:"all .2s", textAlign:"left" }}>
                  <Avatar user={u} size={34}/>
                  <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{u.name}</div><div style={{ fontSize:11, color:"#64748b" }}>{u.role} · {u.email}</div></div>
                  <span style={{ fontSize:11, color:u.color, fontWeight:700, background:u.color+"15", padding:"2px 8px", borderRadius:20 }}>{u.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <p style={{ textAlign:"center", fontSize:12, color:"#94a3b8", marginTop:14 }}>© 2026 NexFlow · Enterprise Workspace</p>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   SIDEBAR
════════════════════════════════════════════════════════ */
const Sidebar = ({ active, setActive, user, onLogout, collapsed, setCollapsed }) => {
  const nav = [
    { id:"dashboard", label:"Dashboard",   icon:"dashboard" },
    { id:"projects",  label:"Projects",    icon:"folder" },
    { id:"tasks",     label:"My Tasks",    icon:"task" },
    { id:"sprints",   label:"Sprints",     icon:"sprint" },
    { id:"gantt",     label:"Gantt Chart", icon:"gantt" },
    { id:"team",      label:"Team",        icon:"team" },
    { id:"calendar",  label:"Calendar",    icon:"calendar" },
    { id:"timelog",   label:"Time Tracker",icon:"clock" },
    { id:"risks",     label:"Risk Register",icon:"risk" },
    { id:"invoices",  label:"Invoices",    icon:"invoice" },
    { id:"reports",   label:"Reports",     icon:"report" },
    { id:"files",     label:"Files",       icon:"file" },
    { id:"chat",      label:"Messages",    icon:"chat" },
    { id:"goals",     label:"OKR / Goals", icon:"goal" },
    { id:"settings",  label:"Settings",    icon:"settings" },
  ];
  const restricted = ["reports","invoices","risks"];
  const visible = nav.filter(n=>user.role==="Director"||!restricted.includes(n.id));
  return (
    <div style={{ width:collapsed?68:240, minHeight:"100vh", background:"#fff", borderRight:"1px solid #f1f5f9", display:"flex", flexDirection:"column", transition:"width .3s cubic-bezier(.4,0,.2,1)", flexShrink:0, boxShadow:"2px 0 8px rgba(0,0,0,.03)", zIndex:100 }}>
      <div style={{ padding:collapsed?"18px 0":"18px 18px", display:"flex", alignItems:"center", gap:10, borderBottom:"1px solid #f8fafc" }}>
        <div style={{ width:36, height:36, borderRadius:11, flexShrink:0, background:"linear-gradient(135deg,#6366f1,#818cf8)", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 12px rgba(99,102,241,.3)", marginLeft:collapsed?"auto":0, marginRight:collapsed?"auto":0 }}><Icon name="activity" size={18} color="#fff"/></div>
        {!collapsed&&<div style={{ flex:1 }}><div style={{ fontWeight:900, fontSize:16, color:"#0f172a", letterSpacing:"-0.5px" }}>NexFlow</div><div style={{ fontSize:10, color:"#94a3b8", fontWeight:700, letterSpacing:".5px", textTransform:"uppercase" }}>Workspace</div></div>}
        {!collapsed&&<button onClick={()=>setCollapsed(true)} style={{ background:"none", border:"none", cursor:"pointer", color:"#cbd5e1", padding:4, borderRadius:6, display:"flex" }}><Icon name="x" size={16}/></button>}
      </div>
      <nav style={{ flex:1, padding:"8px 0", overflowY:"auto" }}>
        {visible.map(item=>{
          const isA=active===item.id;
          return (
            <button key={item.id} onClick={()=>setActive(item.id)} title={collapsed?item.label:undefined} style={{ width:"100%", display:"flex", alignItems:"center", gap:11, padding:collapsed?"10px 0":"10px 14px", justifyContent:collapsed?"center":"flex-start", background:isA?"linear-gradient(90deg,#eef2ff,#f5f3ff)":"transparent", border:"none", cursor:"pointer", color:isA?"#6366f1":"#64748b", borderLeft:isA?"3px solid #6366f1":"3px solid transparent", transition:"all .15s", fontFamily:"'Plus Jakarta Sans',sans-serif", position:"relative" }}>
              <Icon name={item.icon} size={17} color={isA?"#6366f1":"#94a3b8"}/>
              {!collapsed&&<span style={{ fontSize:13, fontWeight:isA?700:500 }}>{item.label}</span>}
            </button>
          );
        })}
      </nav>
      <div style={{ padding:collapsed?"10px 0":"10px 12px", borderTop:"1px solid #f1f5f9" }}>
        {collapsed
          ? <button onClick={onLogout} style={{ width:"100%", display:"flex", justifyContent:"center", padding:"8px 0", background:"none", border:"none", cursor:"pointer", color:"#94a3b8" }}><Icon name="logout" size={16}/></button>
          : <div style={{ display:"flex", alignItems:"center", gap:8, padding:8, borderRadius:12, background:"#f8fafc" }}>
              <Avatar user={user} size={32}/>
              <div style={{ flex:1, overflow:"hidden" }}><div style={{ fontSize:12, fontWeight:700, color:"#0f172a", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{user.name}</div><div style={{ fontSize:10, color:"#94a3b8" }}>{user.role}</div></div>
              <button onClick={onLogout} style={{ background:"none", border:"none", cursor:"pointer", color:"#94a3b8", padding:3 }} title="Logout"><Icon name="logout" size={14}/></button>
            </div>
        }
      </div>
      {collapsed&&<button onClick={()=>setCollapsed(false)} style={{ margin:"0 auto 12px", width:36, height:36, borderRadius:11, background:"#f8fafc", border:"1.5px solid #e2e8f0", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="menu" size={16} color="#64748b"/></button>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   TOPBAR
════════════════════════════════════════════════════════ */
const TopBar = ({ title, subtitle, user, searchTerm, onSearch, onToggle, notifications }) => (
  <div style={{ background:"#fff", borderBottom:"1px solid #f1f5f9", padding:"0 24px", height:62, display:"flex", alignItems:"center", gap:16, position:"sticky", top:0, zIndex:50, boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
    <button onClick={onToggle} style={{ background:"none", border:"none", cursor:"pointer", color:"#94a3b8", padding:6, borderRadius:8, display:"flex" }}><Icon name="menu" size={19}/></button>
    <div style={{ flex:1 }}><h1 style={{ margin:0, fontSize:17, fontWeight:800, color:"#0f172a", letterSpacing:"-0.5px" }}>{title}</h1>{subtitle&&<p style={{ margin:0, fontSize:11, color:"#94a3b8" }}>{subtitle}</p>}</div>
    <div style={{ display:"flex", alignItems:"center", gap:7, background:"#f8fafc", border:"1.5px solid #e2e8f0", borderRadius:12, padding:"7px 13px", width:210 }}>
      <Icon name="search" size={14} color="#94a3b8"/><input value={searchTerm} onChange={e=>onSearch(e.target.value)} placeholder="Search…" style={{ border:"none", background:"none", outline:"none", fontSize:13, color:"#374151", width:"100%", fontFamily:"'Plus Jakarta Sans',sans-serif" }}/>
    </div>
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <button style={{ background:"#f8fafc", border:"1.5px solid #e2e8f0", borderRadius:11, padding:8, cursor:"pointer", display:"flex", position:"relative" }}>
        <Icon name="bell" size={16} color="#64748b"/>
        {notifications>0&&<span style={{ position:"absolute", top:5, right:5, width:7, height:7, borderRadius:"50%", background:"#ef4444", border:"2px solid #fff" }}/>}
      </button>
      <Avatar user={user} size={34}/>
    </div>
  </div>
);

/* ════════════════════════════════════════════════════════
   STAT CARD
════════════════════════════════════════════════════════ */
const StatCard = ({ label, value, sub, icon, color, trend }) => (
  <div style={{ background:"#fff", borderRadius:18, padding:"18px 20px", border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,.04)", flex:1, minWidth:140 }}>
    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:10 }}>
      <div style={{ width:40, height:40, borderRadius:11, background:color+"18", display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name={icon} size={19} color={color}/></div>
      {trend!=null&&<span style={{ fontSize:11, fontWeight:700, color:trend>0?"#10b981":"#ef4444" }}>{trend>0?"↑":"↓"} {Math.abs(trend)}%</span>}
    </div>
    <div style={{ fontSize:26, fontWeight:900, color:"#0f172a", letterSpacing:"-1px" }}>{value}</div>
    <div style={{ fontSize:12, fontWeight:600, color:"#64748b", marginTop:2 }}>{label}</div>
    {sub&&<div style={{ fontSize:11, color:"#94a3b8", marginTop:1 }}>{sub}</div>}
  </div>
);

/* ════════════════════════════════════════════════════════
   PROJECT CARD
════════════════════════════════════════════════════════ */
const ProjectCard = ({ project, users, onClick, onPin, onDelete, canDelete }) => {
  const st=STATUS_CFG[project.status]||STATUS_CFG.planning;
  const pr=PRIORITY_CFG[project.priority]||PRIORITY_CFG.medium;
  const dl=daysLeft(project.deadline);
  const members=project.team.map(id=>users.find(u=>u.id===id)).filter(Boolean);
  const health=project.healthScore||50;
  const hColor=health>=75?"#10b981":health>=50?"#f59e0b":"#ef4444";
  return (
    <div onClick={onClick} style={{ background:"#fff", borderRadius:18, padding:20, cursor:"pointer", border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,.04)", transition:"all .2s", position:"relative", borderTop:`3px solid ${pr.color}` }}
      onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 8px 28px rgba(0,0,0,.1)";e.currentTarget.style.transform="translateY(-2px)";}}
      onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 1px 4px rgba(0,0,0,.04)";e.currentTarget.style.transform="none";}}
    >
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <Badge cfg={st}/>
        <div style={{ display:"flex", gap:4 }}>
          <button onClick={e=>{e.stopPropagation();onPin(project.id);}} style={{ background:"none", border:"none", cursor:"pointer", color:project.pinned?"#f59e0b":"#cbd5e1", padding:3, borderRadius:6 }}><Icon name="star" size={14}/></button>
          {canDelete&&<button onClick={e=>{e.stopPropagation();onDelete(project.id);}} style={{ background:"none", border:"none", cursor:"pointer", color:"#f87171", padding:3, borderRadius:6 }}><Icon name="trash" size={14}/></button>}
        </div>
      </div>
      <h3 style={{ margin:"0 0 4px", fontSize:14, fontWeight:800, color:"#0f172a" }}>{project.name}</h3>
      <p style={{ margin:"0 0 12px", fontSize:12, color:"#94a3b8", lineHeight:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{project.description}</p>
      <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:10 }}>
        <div style={{ fontSize:10, fontWeight:700, color:hColor, background:hColor+"15", padding:"2px 8px", borderRadius:99, display:"flex", alignItems:"center", gap:4 }}>
          <span style={{ width:6, height:6, borderRadius:"50%", background:hColor, display:"inline-block" }}/>
          Health {health}%
        </div>
        <span style={{ fontSize:10, color:pr.color, fontWeight:700, background:pr.color+"15", padding:"2px 8px", borderRadius:99 }}>{pr.label}</span>
      </div>
      <div style={{ marginBottom:12 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}><span style={{ fontSize:11, color:"#64748b", fontWeight:600 }}>Progress</span><span style={{ fontSize:11, color:"#0f172a", fontWeight:700 }}>{project.progress}%</span></div>
        <ProgressBar value={project.progress}/>
      </div>
      <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:12 }}>
        {project.tags.slice(0,3).map(t=><span key={t} style={{ fontSize:10, fontWeight:600, color:"#6366f1", background:"#eef2ff", padding:"2px 7px", borderRadius:99 }}>{t}</span>)}
      </div>
      {/* Milestones mini */}
      <div style={{ display:"flex", gap:4, marginBottom:12 }}>
        {project.milestones.map(m=><div key={m.id} title={m.title} style={{ flex:1, height:4, borderRadius:99, background:m.done?"#6366f1":"#e2e8f0" }}/>)}
      </div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", borderTop:"1px solid #f8fafc", paddingTop:11 }}>
        <div style={{ display:"flex" }}>{members.slice(0,3).map((u,i)=><div key={u.id} style={{ marginLeft:i>0?-7:0, border:"2px solid #fff", borderRadius:"50%" }}><Avatar user={u} size={24}/></div>)}{members.length>3&&<div style={{ width:24, height:24, borderRadius:"50%", background:"#f1f5f9", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:"#64748b", marginLeft:-7, border:"2px solid #fff" }}>+{members.length-3}</div>}</div>
        <div style={{ display:"flex", alignItems:"center", gap:3, fontSize:11, color:dl<7&&dl>=0?"#ef4444":"#94a3b8", fontWeight:600 }}><Icon name="timer" size={11} color={dl<7&&dl>=0?"#ef4444":"#94a3b8"}/>{dl<0?"Overdue":`${dl}d left`}</div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════════════════════ */
const Dashboard = ({ projects, tasks, users, user, announcements, setAnnouncements, activityLog, onNewProject }) => {
  const total=projects.length, active=projects.filter(p=>p.status==="active").length;
  const mine=useMemo(()=>tasks.filter(t=>t.assignee===user.id),[tasks,user.id]);
  const done=useMemo(()=>mine.filter(t=>t.status==="done").length,[mine]);
  const overdue=useMemo(()=>tasks.filter(t=>daysLeft(t.due)<0&&t.status!=="done").length,[tasks]);
  const totalB=useMemo(()=>projects.reduce((a,p)=>a+p.budget,0),[projects]);
  const totalS=useMemo(()=>projects.reduce((a,p)=>a+p.spent,0),[projects]);
  const pinned=useMemo(()=>projects.filter(p=>p.pinned),[projects]);
  const [newAnn,setNewAnn]=useState(""); const [showAnn,setShowAnn]=useState(false);
  const postAnn = () => { if(!newAnn.trim())return; setAnnouncements(prev=>[{ id:uid(), author:user.id, text:newAnn, time:"just now", pinned:false },...prev]); setNewAnn(""); setShowAnn(false); };
  return (
    <div style={{ padding:26 }}>
      {/* Hero */}
      <div style={{ background:"linear-gradient(135deg,#6366f1 0%,#818cf8 60%,#a5b4fc 100%)", borderRadius:20, padding:"24px 28px", marginBottom:22, position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", right:-20, top:-20, width:160, height:160, borderRadius:"50%", background:"rgba(255,255,255,.07)" }}/>
        <div style={{ position:"absolute", right:40, bottom:-30, width:100, height:100, borderRadius:"50%", background:"rgba(255,255,255,.05)" }}/>
        <h2 style={{ margin:"0 0 5px", fontSize:21, fontWeight:900, color:"#fff", letterSpacing:"-0.5px" }}>Good morning, {user.name.split(" ")[0]} 👋</h2>
        <p style={{ margin:"0 0 16px", color:"rgba(255,255,255,.75)", fontSize:13 }}>You have <b>{mine.filter(t=>t.status!=="done").length}</b> open tasks and <b style={{ color:overdue?"#fca5a5":"inherit" }}>{overdue}</b> overdue. Let's crush it!</p>
        <div style={{ display:"flex", gap:10 }}>
          <Btn onClick={onNewProject} icon="plus" style={{ background:"rgba(255,255,255,.2)", color:"#fff", backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,.3)", boxShadow:"none" }}>New Project</Btn>
          {user.role!=="Developer"&&<Btn onClick={()=>setShowAnn(true)} icon="bell" style={{ background:"rgba(255,255,255,.15)", color:"#fff", backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,.25)", boxShadow:"none" }}>Announce</Btn>}
        </div>
      </div>
      {/* Stats */}
      <div style={{ display:"flex", gap:14, marginBottom:22, flexWrap:"wrap" }}>
        <StatCard label="Total Projects" value={total} sub={`${active} active`} icon="folder" color="#6366f1" trend={12}/>
        <StatCard label="My Tasks" value={mine.length} sub={`${done} completed`} icon="task" color="#0ea5e9" trend={5}/>
        <StatCard label="Overdue" value={overdue} sub="need attention" icon="timer" color="#ef4444" trend={-8}/>
        <StatCard label="Budget Used" value={pct(totalS,totalB)+"%"} sub={`${fmtCur(totalS)} / ${fmtCur(totalB)}`} icon="budget" color="#10b981"/>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 330px", gap:18 }}>
        <div>
          {pinned.length>0&&<div style={{ marginBottom:20 }}>
            <p style={{ fontSize:13, fontWeight:700, color:"#0f172a", margin:"0 0 10px", display:"flex", alignItems:"center", gap:5 }}><Icon name="star" size={14} color="#f59e0b"/>Pinned Projects</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:12 }}>
              {pinned.map(p=><div key={p.id} style={{ background:"#fffbeb", border:"1.5px solid #fde68a", borderRadius:13, padding:14 }}>
                <div style={{ fontWeight:700, fontSize:13, color:"#0f172a", marginBottom:6 }}>{p.name}</div>
                <ProgressBar value={p.progress} color="#f59e0b"/>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:6, fontSize:11 }}><span style={{ color:"#92400e" }}>{p.progress}%</span><span style={{ color:"#92400e" }}>{daysLeft(p.deadline)}d left</span></div>
              </div>)}
            </div>
          </div>}
          <p style={{ fontSize:13, fontWeight:700, color:"#0f172a", margin:"0 0 10px" }}>Active Projects</p>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[...projects].sort((a,b)=>b.progress-a.progress).slice(0,5).map(p=>{
              const st=STATUS_CFG[p.status]; const members=p.team.map(id=>users.find(u=>u.id===id)).filter(Boolean);
              return <div key={p.id} style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:13, padding:"12px 16px", display:"flex", alignItems:"center", gap:14 }}>
                <div style={{ flex:1 }}><div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:5 }}><span style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{p.name}</span><Badge cfg={st}/></div><ProgressBar value={p.progress} height={5}/></div>
                <div style={{ textAlign:"right", minWidth:68 }}><div style={{ fontSize:15, fontWeight:800, color:"#0f172a" }}>{p.progress}%</div><div style={{ fontSize:10, color:"#94a3b8" }}>{daysLeft(p.deadline)}d left</div></div>
                <div style={{ display:"flex" }}>{members.slice(0,2).map((u,i)=><div key={u.id} style={{ marginLeft:i>0?-6:0 }}><Avatar user={u} size={24}/></div>)}</div>
              </div>;
            })}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {/* Announcements */}
          <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:18, padding:18 }}>
            <p style={{ fontSize:13, fontWeight:700, color:"#0f172a", margin:"0 0 12px", display:"flex", alignItems:"center", gap:5 }}><Icon name="bell" size={14} color="#6366f1"/>Announcements</p>
            {announcements.slice(0,3).map(a=>{ const au=users.find(u=>u.id===a.author); return <div key={a.id} style={{ display:"flex", gap:9, marginBottom:12, paddingBottom:12, borderBottom:"1px solid #f8fafc" }}><Avatar user={au} size={28}/><div><div style={{ fontSize:12, color:"#374151", lineHeight:1.5 }}>{a.text}</div><div style={{ fontSize:10, color:"#94a3b8", marginTop:3 }}>{au?.name} · {a.time}</div></div></div>; })}
          </div>
          {/* Activity */}
          <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:18, padding:18 }}>
            <p style={{ fontSize:13, fontWeight:700, color:"#0f172a", margin:"0 0 12px", display:"flex", alignItems:"center", gap:5 }}><Icon name="activity" size={14} color="#6366f1"/>Recent Activity</p>
            {activityLog.map(a=>{ const au=users.find(u=>u.id===a.user); return <div key={a.id} style={{ display:"flex", gap:9, marginBottom:10 }}><Avatar user={au} size={26}/><div><div style={{ fontSize:11, color:"#374151" }}><b style={{ color:"#0f172a" }}>{au?.name}</b> {a.action}</div><div style={{ fontSize:10, color:"#6366f1" }}>{a.detail}</div><div style={{ fontSize:9, color:"#94a3b8" }}>{a.time}</div></div></div>; })}
          </div>
        </div>
      </div>
      {showAnn&&<Modal title="Post Announcement" onClose={()=>setShowAnn(false)}>
        <FF label="Message"><textarea value={newAnn} onChange={e=>setNewAnn(e.target.value)} rows={4} placeholder="Write your announcement…" style={{ width:"100%", padding:"10px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"'Plus Jakarta Sans',sans-serif", resize:"vertical" }}/></FF>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowAnn(false)}>Cancel</Btn><Btn onClick={postAnn} icon="send">Post</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   PROJECTS PAGE
════════════════════════════════════════════════════════ */
const ProjectsPage = ({ projects, setProjects, users, user, tasks, onView }) => {
  const [view,setView]=useState("grid"); const [filter,setFilter]=useState("all"); const [sort,setSort]=useState("deadline"); const [showModal,setShowModal]=useState(false); const [search,setSearch]=useState("");
  const [form,setForm]=useState({ name:"", description:"", status:"planning", priority:"medium", deadline:"", budget:"", category:"Engineering", tags:"" });
  const canCreate=user.role!=="Developer"; const canDelete=user.role==="Director";
  const filtered=useMemo(()=>projects.filter(p=>(filter==="all"||p.status===filter)&&(p.name.toLowerCase().includes(search.toLowerCase())||p.description.toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>{
    if(sort==="deadline")return new Date(a.deadline)-new Date(b.deadline);
    if(sort==="progress")return b.progress-a.progress;
    if(sort==="priority"){const o={critical:0,high:1,medium:2,low:3};return o[a.priority]-o[b.priority];}
    if(sort==="health")return b.healthScore-a.healthScore;
    return 0;
  }),[projects,filter,search,sort]);
  const create=()=>{
    if(!form.name||!form.deadline)return;
    setProjects(prev=>[...prev,{ id:uid(), ...form, budget:parseInt(form.budget)||0, spent:0, progress:0, team:[user.id], pinned:false, tags:form.tags.split(",").map(t=>t.trim()).filter(Boolean), milestones:[], risks:"low", healthScore:100 }]);
    setShowModal(false); setForm({ name:"", description:"", status:"planning", priority:"medium", deadline:"", budget:"", category:"Engineering", tags:"" });
  };
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:18, flexWrap:"wrap" }}>
        <div style={{ display:"flex", background:"#f1f5f9", borderRadius:11, padding:3, gap:2 }}>
          {[["all","All"],...Object.entries(STATUS_CFG).map(([k,v])=>[k,v.label])].map(([k,l])=>(
            <button key={k} onClick={()=>setFilter(k)} style={{ padding:"6px 12px", borderRadius:9, border:"none", cursor:"pointer", background:filter===k?"#fff":"transparent", color:filter===k?"#0f172a":"#64748b", fontSize:12, fontWeight:600, boxShadow:filter===k?"0 1px 4px rgba(0,0,0,.1)":"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{l}</button>
          ))}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:7, background:"#f8fafc", border:"1.5px solid #e2e8f0", borderRadius:10, padding:"7px 12px" }}>
          <Icon name="search" size={13} color="#94a3b8"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects…" style={{ border:"none", background:"none", outline:"none", fontSize:12, fontFamily:"'Plus Jakarta Sans',sans-serif", width:150 }}/>
        </div>
        <Sel value={sort} onChange={e=>setSort(e.target.value)} style={{ width:160 }}>
          <option value="deadline">Sort: Deadline</option><option value="progress">Sort: Progress</option><option value="priority">Sort: Priority</option><option value="health">Sort: Health</option>
        </Sel>
        <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
          <button onClick={()=>setView("grid")} style={{ padding:"8px 10px", borderRadius:10, border:`1.5px solid ${view==="grid"?"#6366f1":"#e2e8f0"}`, background:view==="grid"?"#eef2ff":"#fff", cursor:"pointer", color:view==="grid"?"#6366f1":"#94a3b8" }}><Icon name="grid" size={16}/></button>
          <button onClick={()=>setView("list")} style={{ padding:"8px 10px", borderRadius:10, border:`1.5px solid ${view==="list"?"#6366f1":"#e2e8f0"}`, background:view==="list"?"#eef2ff":"#fff", cursor:"pointer", color:view==="list"?"#6366f1":"#94a3b8" }}><Icon name="list" size={16}/></button>
          {canCreate&&<Btn onClick={()=>setShowModal(true)} icon="plus">New Project</Btn>}
        </div>
      </div>
      <p style={{ fontSize:12, color:"#94a3b8", marginBottom:16, fontWeight:600 }}>{filtered.length} project{filtered.length!==1?"s":""} found</p>
      {view==="grid"
        ? <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:16 }}>
            {filtered.map(p=><ProjectCard key={p.id} project={p} users={users} canDelete={canDelete} onClick={()=>onView(p)}
              onPin={id=>setProjects(prev=>prev.map(pr=>pr.id===id?{...pr,pinned:!pr.pinned}:pr))}
              onDelete={id=>setProjects(prev=>prev.filter(pr=>pr.id!==id))}/>)}
          </div>
        : <div style={{ background:"#fff", borderRadius:18, border:"1px solid #f1f5f9", overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["Project","Status","Priority","Health","Progress","Deadline","Budget","Team"].map(h=><th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".5px" }}>{h}</th>)}</tr></thead>
              <tbody>{filtered.map(p=>{
                const st=STATUS_CFG[p.status]; const pr=PRIORITY_CFG[p.priority]; const hc=p.healthScore>=75?"#10b981":p.healthScore>=50?"#f59e0b":"#ef4444"; const members=p.team.map(id=>users.find(u=>u.id===id)).filter(Boolean);
                return <tr key={p.id} onClick={()=>onView(p)} style={{ borderBottom:"1px solid #f8fafc", cursor:"pointer" }} onMouseEnter={e=>e.currentTarget.style.background="#fafbff"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{ padding:"13px 16px" }}><div style={{ fontWeight:700, fontSize:13, color:"#0f172a" }}>{p.name}</div><div style={{ fontSize:10, color:"#94a3b8" }}>{p.category}</div></td>
                  <td style={{ padding:"13px 16px" }}><Badge cfg={st}/></td>
                  <td style={{ padding:"13px 16px" }}><span style={{ color:pr.color, fontWeight:700, fontSize:12 }}>{pr.label}</span></td>
                  <td style={{ padding:"13px 16px" }}><span style={{ color:hc, fontWeight:700, fontSize:12 }}>{p.healthScore}%</span></td>
                  <td style={{ padding:"13px 16px", minWidth:110 }}><div style={{ display:"flex", alignItems:"center", gap:6 }}><ProgressBar value={p.progress} height={5}/><span style={{ fontSize:11, fontWeight:700, minWidth:28 }}>{p.progress}%</span></div></td>
                  <td style={{ padding:"13px 16px", fontSize:12, color:daysLeft(p.deadline)<7?"#ef4444":"#374151", fontWeight:600 }}>{p.deadline}</td>
                  <td style={{ padding:"13px 16px" }}><div style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{fmtCur(p.spent)}</div><div style={{ fontSize:10, color:"#94a3b8" }}>/ {fmtCur(p.budget)}</div></td>
                  <td style={{ padding:"13px 16px" }}><div style={{ display:"flex" }}>{members.slice(0,3).map((u,i)=><div key={u.id} style={{ marginLeft:i>0?-6:0 }}><Avatar user={u} size={24}/></div>)}</div></td>
                </tr>;
              })}</tbody>
            </table>
          </div>
      }
      {showModal&&<Modal title="Create Project" onClose={()=>setShowModal(false)}>
        <FF label="Project Name *"><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Website Redesign"/></FF>
        <FF label="Description"><textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3} placeholder="Brief description…" style={{ width:"100%", padding:"10px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"'Plus Jakarta Sans',sans-serif", resize:"vertical" }}/></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Status"><Sel value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{Object.entries(STATUS_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</Sel></FF>
          <FF label="Priority"><Sel value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>{Object.entries(PRIORITY_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</Sel></FF>
          <FF label="Deadline *"><Input type="date" value={form.deadline} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))}/></FF>
          <FF label="Budget ($)"><Input type="number" value={form.budget} onChange={e=>setForm(f=>({...f,budget:e.target.value}))} placeholder="50000"/></FF>
        </div>
        <FF label="Category"><Sel value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{["Engineering","Design","Marketing","Analytics","Security","Mobile","Operations"].map(c=><option key={c}>{c}</option>)}</Sel></FF>
        <FF label="Tags (comma separated)"><Input value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} placeholder="UI, Backend, API"/></FF>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:6 }}><Btn variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Btn><Btn onClick={create} icon="check">Create Project</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   PROJECT DETAIL (with milestones, edit)
════════════════════════════════════════════════════════ */
const ProjectDetail = ({ project, allTasks, users, user, onBack, setProjects, setTasks }) => {
  const [tab,setTab]=useState("overview"); const [showTask,setShowTask]=useState(false);
  const [showEdit,setShowEdit]=useState(false);
  const [form,setForm]=useState({...project});
  const [newTask,setNewTask]=useState({ title:"", assignee:user.id, priority:"medium", due:"", status:"todo", subtasks:[], timeEstimate:4, labels:"" });
  const pTasks=allTasks.filter(t=>t.projectId===project.id);
  const st=STATUS_CFG[project.status]; const pr=PRIORITY_CFG[project.priority];
  const members=project.team.map(id=>users.find(u=>u.id===id)).filter(Boolean);
  const addTask=()=>{ if(!newTask.title)return; setTasks(prev=>[...prev,{ id:uid(), projectId:project.id, ...newTask, labels:newTask.labels.split(",").map(l=>l.trim()).filter(Boolean), comments:0, timeLogged:0, subtasks:[] }]); setShowTask(false); setNewTask({ title:"", assignee:user.id, priority:"medium", due:"", status:"todo", subtasks:[], timeEstimate:4, labels:"" }); };
  const saveEdit=()=>{ setProjects(prev=>prev.map(p=>p.id===project.id?{...p,...form}:p)); setShowEdit(false); };
  const moveTask=(id,s)=>setTasks(prev=>prev.map(t=>t.id===id?{...t,status:s}:t));
  const toggleMilestone=(mid)=>setProjects(prev=>prev.map(p=>p.id===project.id?{...p,milestones:p.milestones.map(m=>m.id===mid?{...m,done:!m.done}:m)}:p));
  const milestoneDone=project.milestones.filter(m=>m.done).length;
  const COLS=["todo","inprogress","review","done"];
  return (
    <div style={{ padding:26 }}>
      <button onClick={onBack} style={{ display:"flex", alignItems:"center", gap:5, background:"none", border:"none", cursor:"pointer", color:"#6366f1", fontSize:13, fontWeight:700, marginBottom:16, padding:0 }}>← Back to Projects</button>
      {/* Header */}
      <div style={{ background:"#fff", borderRadius:20, padding:26, border:"1px solid #f1f5f9", marginBottom:18 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:7 }}><Badge cfg={st}/><span style={{ color:pr.color, fontWeight:700, fontSize:12 }}>{pr.label}</span>{project.pinned&&<span style={{ color:"#f59e0b", fontSize:11, fontWeight:700 }}>★ Pinned</span>}</div>
            <h2 style={{ margin:"0 0 5px", fontSize:22, fontWeight:900, color:"#0f172a", letterSpacing:"-0.5px" }}>{project.name}</h2>
            <p style={{ margin:0, color:"#64748b", fontSize:13 }}>{project.description}</p>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            {(user.role!=="Developer")&&<Btn small variant="secondary" icon="edit" onClick={()=>setShowEdit(true)}>Edit</Btn>}
            <div style={{ textAlign:"right" }}><div style={{ fontSize:30, fontWeight:900, color:"#6366f1", letterSpacing:"-2px" }}>{project.progress}%</div><div style={{ fontSize:11, color:"#94a3b8", fontWeight:600 }}>Complete</div></div>
          </div>
        </div>
        <ProgressBar value={project.progress} height={8} animated/>
        <div style={{ display:"flex", gap:22, marginTop:18, flexWrap:"wrap" }}>
          {[["DEADLINE",`${project.deadline} (${daysLeft(project.deadline)}d)`,daysLeft(project.deadline)<7?"#ef4444":"#0f172a"],["BUDGET",`${fmtCur(project.spent)} / ${fmtCur(project.budget)}`,"#0f172a"],["CATEGORY",project.category,"#0f172a"],["TASKS",`${pTasks.filter(t=>t.status==="done").length}/${pTasks.length} done`,"#0f172a"],["HEALTH",`${project.healthScore}%`,project.healthScore>=75?"#10b981":project.healthScore>=50?"#f59e0b":"#ef4444"]].map(([k,v,c])=>(
            <div key={k}><div style={{ fontSize:10, color:"#94a3b8", fontWeight:700, letterSpacing:".5px", marginBottom:2 }}>{k}</div><div style={{ fontSize:13, fontWeight:700, color:c }}>{v}</div></div>
          ))}
          <div><div style={{ fontSize:10, color:"#94a3b8", fontWeight:700, letterSpacing:".5px", marginBottom:2 }}>TEAM</div><div style={{ display:"flex" }}>{members.map((u,i)=><div key={u.id} style={{ marginLeft:i>0?-6:0 }}><Avatar user={u} size={26}/></div>)}</div></div>
        </div>
        {/* Milestones */}
        {project.milestones.length>0&&<div style={{ marginTop:18, background:"#f8fafc", borderRadius:14, padding:14 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}><span style={{ fontSize:12, fontWeight:700, color:"#374151" }}>Milestones ({milestoneDone}/{project.milestones.length})</span><span style={{ fontSize:11, fontWeight:700, color:"#6366f1" }}>{pct(milestoneDone,project.milestones.length)}%</span></div>
          <ProgressBar value={pct(milestoneDone,project.milestones.length)} color="#6366f1" height={5}/>
          <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
            {project.milestones.map(m=><button key={m.id} onClick={()=>toggleMilestone(m.id)} style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 10px", borderRadius:99, border:`1.5px solid ${m.done?"#10b981":"#e2e8f0"}`, background:m.done?"#d1fae5":"#fff", cursor:"pointer", fontSize:11, fontWeight:600, color:m.done?"#059669":"#64748b" }}>{m.done?<Icon name="check" size={11} color="#059669"/>:<div style={{ width:11, height:11, borderRadius:"50%", border:"2px solid #cbd5e1" }}/>}{m.title}</button>)}
          </div>
        </div>}
      </div>
      {/* Tabs */}
      <div style={{ display:"flex", gap:2, background:"#f1f5f9", borderRadius:12, padding:3, marginBottom:18, width:"fit-content" }}>
        {[["overview","Overview"],["kanban","Kanban"],["timelog","Time Log"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{ padding:"8px 16px", borderRadius:10, border:"none", cursor:"pointer", background:tab===k?"#fff":"transparent", color:tab===k?"#0f172a":"#64748b", fontSize:12, fontWeight:700, boxShadow:tab===k?"0 1px 4px rgba(0,0,0,.1)":"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{l}</button>
        ))}
      </div>
      {tab==="overview"&&<div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:16 }}>
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}><h3 style={{ margin:0, fontSize:14, fontWeight:700, color:"#0f172a" }}>Tasks</h3><Btn small onClick={()=>setShowTask(true)} icon="plus">Add Task</Btn></div>
          {pTasks.length===0&&<div style={{ textAlign:"center", padding:36, color:"#94a3b8", background:"#f8fafc", borderRadius:14, border:"1px dashed #e2e8f0" }}>No tasks yet. Add one!</div>}
          {pTasks.map(t=>{
            const ts=TASK_STATUS[t.status]; const tp=PRIORITY_CFG[t.priority]; const au=users.find(u=>u.id===t.assignee); const timeP=pct(t.timeLogged,t.timeEstimate);
            return <div key={t.id} style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:13, padding:"13px 16px", marginBottom:8, display:"flex", alignItems:"center", gap:13 }}>
              <button onClick={()=>moveTask(t.id,t.status==="done"?"todo":"done")} style={{ width:19, height:19, borderRadius:6, border:`2px solid ${t.status==="done"?"#10b981":"#cbd5e1"}`, background:t.status==="done"?"#10b981":"transparent", cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>{t.status==="done"&&<Icon name="check" size={10} color="#fff"/>}</button>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, color:t.status==="done"?"#94a3b8":"#0f172a", textDecoration:t.status==="done"?"line-through":"none" }}>{t.title}</div>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:5 }}>
                  <div style={{ width:80 }}><ProgressBar value={timeP} height={4} color="#0ea5e9"/></div>
                  <span style={{ fontSize:10, color:"#94a3b8" }}>{t.timeLogged}h/{t.timeEstimate}h</span>
                  {t.labels?.map(l=><span key={l} style={{ fontSize:9, fontWeight:700, color:"#6366f1", background:"#eef2ff", padding:"1px 6px", borderRadius:99 }}>{l}</span>)}
                </div>
              </div>
              <Badge cfg={ts}/><span style={{ fontSize:10, color:tp.color, fontWeight:700 }}>{tp.label}</span><Avatar user={au} size={24}/>
            </div>;
          })}
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:16, padding:18 }}>
            <h4 style={{ margin:"0 0 12px", fontSize:13, fontWeight:700, color:"#0f172a" }}>Budget</h4>
            <ProgressBar value={pct(project.spent,project.budget)} color={pct(project.spent,project.budget)>85?"#ef4444":"#6366f1"}/>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}><span style={{ fontSize:12, color:"#64748b" }}>Spent</span><span style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{fmtCur(project.spent)}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}><span style={{ fontSize:12, color:"#64748b" }}>Remaining</span><span style={{ fontSize:12, fontWeight:700, color:project.budget-project.spent<5000?"#ef4444":"#10b981" }}>{fmtCur(project.budget-project.spent)}</span></div>
          </div>
          <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:16, padding:18 }}>
            <h4 style={{ margin:"0 0 12px", fontSize:13, fontWeight:700, color:"#0f172a" }}>Team</h4>
            {members.map(u=><div key={u.id} style={{ display:"flex", alignItems:"center", gap:9, marginBottom:10 }}><Avatar user={u} size={30}/><div><div style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{u.name}</div><div style={{ fontSize:10, color:"#94a3b8" }}>{u.role}</div></div></div>)}
          </div>
          <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:16, padding:18 }}>
            <h4 style={{ margin:"0 0 12px", fontSize:13, fontWeight:700, color:"#0f172a" }}>Tags</h4>
            <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>{project.tags.map(t=><span key={t} style={{ fontSize:11, fontWeight:600, color:"#6366f1", background:"#eef2ff", padding:"3px 10px", borderRadius:99 }}>{t}</span>)}</div>
          </div>
        </div>
      </div>}
      {tab==="kanban"&&<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:12 }}><Btn small onClick={()=>setShowTask(true)} icon="plus">Add Task</Btn></div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
          {COLS.map(col=>{
            const ts=TASK_STATUS[col]; const colTasks=pTasks.filter(t=>t.status===col); const next={todo:"inprogress",inprogress:"review",review:"done",done:"todo"};
            return <div key={col} style={{ background:"#f8fafc", borderRadius:15, padding:12, minHeight:280 }}>
              <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:12 }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:ts.color, display:"inline-block" }}/>
                <span style={{ fontSize:12, fontWeight:700, color:"#374151" }}>{ts.label}</span>
                <span style={{ marginLeft:"auto", background:ts.color+"22", color:ts.color, borderRadius:99, fontSize:10, fontWeight:700, padding:"1px 7px" }}>{colTasks.length}</span>
              </div>
              {colTasks.map(t=>{ const au=users.find(u=>u.id===t.assignee); const tp=PRIORITY_CFG[t.priority]; return <div key={t.id} style={{ background:"#fff", borderRadius:11, padding:11, marginBottom:8, border:"1px solid #f1f5f9", boxShadow:"0 1px 3px rgba(0,0,0,.04)", borderLeft:`3px solid ${tp.color}` }}>
                <div style={{ fontSize:12, fontWeight:600, color:"#0f172a", marginBottom:7 }}>{t.title}</div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <Avatar user={au} size={20}/>
                  <span style={{ fontSize:9, color:"#94a3b8" }}>{t.due}</span>
                  <button onClick={()=>moveTask(t.id,next[col])} style={{ fontSize:9, color:ts.color, background:ts.color+"18", border:"none", borderRadius:5, padding:"2px 7px", cursor:"pointer", fontWeight:700 }}>→</button>
                </div>
              </div>; })}
            </div>;
          })}
        </div>
      </div>}
      {tab==="timelog"&&<div style={{ background:"#fff", borderRadius:18, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        <div style={{ padding:"16px 20px", borderBottom:"1px solid #f1f5f9", fontSize:14, fontWeight:700, color:"#0f172a" }}>Time Logged on This Project</div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["Team Member","Task","Hours","Date","Note"].map(h=><th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{INITIAL_TIMELOG.filter(l=>l.projectId===project.id).map(l=>{ const u=users.find(u=>u.id===l.userId); const t=allTasks.find(t=>t.id===l.taskId); return <tr key={l.id} style={{ borderBottom:"1px solid #f8fafc" }}>
            <td style={{ padding:"11px 16px" }}><div style={{ display:"flex", alignItems:"center", gap:8 }}><Avatar user={u} size={26}/><span style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>{u?.name}</span></div></td>
            <td style={{ padding:"11px 16px", fontSize:13, color:"#374151" }}>{t?.title||"—"}</td>
            <td style={{ padding:"11px 16px" }}><span style={{ fontSize:13, fontWeight:700, color:"#6366f1" }}>{l.hours}h</span></td>
            <td style={{ padding:"11px 16px", fontSize:12, color:"#64748b" }}>{l.date}</td>
            <td style={{ padding:"11px 16px", fontSize:12, color:"#94a3b8" }}>{l.note}</td>
          </tr>; })}</tbody>
        </table>
      </div>}
      {showTask&&<Modal title="Add Task" onClose={()=>setShowTask(false)}>
        <FF label="Task Title *"><Input value={newTask.title} onChange={e=>setNewTask(t=>({...t,title:e.target.value}))} placeholder="e.g. Build login screen"/></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Assignee"><Sel value={newTask.assignee} onChange={e=>setNewTask(t=>({...t,assignee:parseInt(e.target.value)}))}>{users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</Sel></FF>
          <FF label="Priority"><Sel value={newTask.priority} onChange={e=>setNewTask(t=>({...t,priority:e.target.value}))}>{Object.entries(PRIORITY_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</Sel></FF>
          <FF label="Status"><Sel value={newTask.status} onChange={e=>setNewTask(t=>({...t,status:e.target.value}))}>{Object.entries(TASK_STATUS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</Sel></FF>
          <FF label="Due Date"><Input type="date" value={newTask.due} onChange={e=>setNewTask(t=>({...t,due:e.target.value}))}/></FF>
          <FF label="Estimate (hrs)"><Input type="number" value={newTask.timeEstimate} onChange={e=>setNewTask(t=>({...t,timeEstimate:parseInt(e.target.value)||4}))}/></FF>
          <FF label="Labels"><Input value={newTask.labels} onChange={e=>setNewTask(t=>({...t,labels:e.target.value}))} placeholder="Dev, QA"/></FF>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowTask(false)}>Cancel</Btn><Btn onClick={addTask} icon="check">Add Task</Btn></div>
      </Modal>}
      {showEdit&&<Modal title="Edit Project" onClose={()=>setShowEdit(false)}>
        <FF label="Name"><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></FF>
        <FF label="Description"><textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3} style={{ width:"100%", padding:"10px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"'Plus Jakarta Sans',sans-serif", resize:"vertical" }}/></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Status"><Sel value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{Object.entries(STATUS_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</Sel></FF>
          <FF label="Priority"><Sel value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>{Object.entries(PRIORITY_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</Sel></FF>
          <FF label="Progress (%)"><Input type="number" min={0} max={100} value={form.progress} onChange={e=>setForm(f=>({...f,progress:parseInt(e.target.value)||0}))}/></FF>
          <FF label="Health Score"><Input type="number" min={0} max={100} value={form.healthScore} onChange={e=>setForm(f=>({...f,healthScore:parseInt(e.target.value)||0}))}/></FF>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowEdit(false)}>Cancel</Btn><Btn onClick={saveEdit} icon="check">Save Changes</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   TASKS PAGE
════════════════════════════════════════════════════════ */
const TasksPage = ({ tasks, setTasks, projects, users, user }) => {
  const [filter,setFilter]=useState("mine");
  const shown=tasks.filter(t=>filter==="all"?true:filter==="mine"?t.assignee===user.id:t.status===filter);
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", gap:6, marginBottom:20, background:"#f1f5f9", borderRadius:11, padding:3, width:"fit-content", flexWrap:"wrap" }}>
        {[["all","All"],["mine","Mine"],["todo","To Do"],["inprogress","In Progress"],["review","Review"],["done","Done"]].map(([k,l])=>(
          <button key={k} onClick={()=>setFilter(k)} style={{ padding:"6px 13px", borderRadius:9, border:"none", cursor:"pointer", background:filter===k?"#fff":"transparent", color:filter===k?"#0f172a":"#64748b", fontSize:12, fontWeight:600, boxShadow:filter===k?"0 1px 4px rgba(0,0,0,.1)":"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{l}</button>
        ))}
      </div>
      <div style={{ background:"#fff", borderRadius:18, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["","Task","Project","Assignee","Status","Priority","Time","Due",""].map((h,i)=><th key={i} style={{ padding:"11px 15px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{shown.map(t=>{
            const proj=projects.find(p=>p.id===t.projectId); const au=users.find(u=>u.id===t.assignee); const ts=TASK_STATUS[t.status]; const tp=PRIORITY_CFG[t.priority]; const dl=daysLeft(t.due); const tPct=pct(t.timeLogged,t.timeEstimate);
            return <tr key={t.id} style={{ borderBottom:"1px solid #f8fafc" }}>
              <td style={{ padding:"11px 15px" }}><button onClick={()=>setTasks(prev=>prev.map(tk=>tk.id===t.id?{...tk,status:tk.status==="done"?"todo":"done"}:tk))} style={{ width:19, height:19, borderRadius:6, border:`2px solid ${t.status==="done"?"#10b981":"#cbd5e1"}`, background:t.status==="done"?"#10b981":"transparent", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>{t.status==="done"&&<Icon name="check" size={10} color="#fff"/>}</button></td>
              <td style={{ padding:"11px 15px" }}>
                <div style={{ fontSize:13, fontWeight:600, color:t.status==="done"?"#94a3b8":"#0f172a", textDecoration:t.status==="done"?"line-through":"none" }}>{t.title}</div>
                <div style={{ display:"flex", gap:4, marginTop:3 }}>{t.labels?.map(l=><span key={l} style={{ fontSize:9, fontWeight:700, color:"#6366f1", background:"#eef2ff", padding:"1px 6px", borderRadius:99 }}>{l}</span>)}</div>
              </td>
              <td style={{ padding:"11px 15px" }}><span style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", padding:"2px 7px", borderRadius:6, fontWeight:600 }}>{proj?.name||"—"}</span></td>
              <td style={{ padding:"11px 15px" }}><div style={{ display:"flex", alignItems:"center", gap:6 }}><Avatar user={au} size={22}/><span style={{ fontSize:12, color:"#374151" }}>{au?.name}</span></div></td>
              <td style={{ padding:"11px 15px" }}><Badge cfg={ts}/></td>
              <td style={{ padding:"11px 15px" }}><span style={{ color:tp.color, fontWeight:700, fontSize:12 }}>{tp.label}</span></td>
              <td style={{ padding:"11px 15px", minWidth:80 }}>
                <ProgressBar value={tPct} height={4} color="#0ea5e9"/>
                <span style={{ fontSize:10, color:"#94a3b8" }}>{t.timeLogged}h/{t.timeEstimate}h</span>
              </td>
              <td style={{ padding:"11px 15px", fontSize:11, color:dl<0?"#ef4444":dl<3?"#f97316":"#374151", fontWeight:600 }}>{t.due}{dl<0?" ⚠":""}</td>
              <td style={{ padding:"11px 15px" }}><button onClick={()=>setTasks(prev=>prev.filter(tk=>tk.id!==t.id))} style={{ background:"none", border:"none", cursor:"pointer", color:"#f87171", padding:3, borderRadius:6 }}><Icon name="trash" size={13}/></button></td>
            </tr>;
          })}</tbody>
        </table>
        {shown.length===0&&<div style={{ textAlign:"center", padding:44, color:"#94a3b8" }}>No tasks found ✓</div>}
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   SPRINTS PAGE  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const SprintsPage = ({ sprints, setSprints, projects, tasks, user }) => {
  const [showModal,setShowModal]=useState(false);
  const [form,setForm]=useState({ name:"", projectId:projects[0]?.id||1, start:"", end:"" });
  const create=()=>{ if(!form.name||!form.start||!form.end)return; setSprints(prev=>[...prev,{ id:uid(), ...form, projectId:parseInt(form.projectId), status:"planning", velocity:0 }]); setShowModal(false); };
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h2 style={{ margin:"0 0 2px", fontSize:18, fontWeight:800, color:"#0f172a" }}>Sprint Board</h2><p style={{ margin:0, fontSize:12, color:"#94a3b8" }}>Agile sprint management</p></div>
        {user.role!=="Developer"&&<Btn icon="plus" onClick={()=>setShowModal(true)}>New Sprint</Btn>}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:16 }}>
        {sprints.map(sp=>{
          const proj=projects.find(p=>p.id===sp.projectId); const sprintTasks=tasks.filter(t=>t.projectId===sp.projectId);
          const done=sprintTasks.filter(t=>t.status==="done").length; const statusColors={ planning:"#f59e0b", active:"#6366f1", completed:"#10b981" }; const sColor=statusColors[sp.status]||"#94a3b8";
          return <div key={sp.id} style={{ background:"#fff", borderRadius:18, padding:20, border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,.04)", borderTop:`3px solid ${sColor}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <div><div style={{ fontSize:14, fontWeight:800, color:"#0f172a" }}>{sp.name}</div><div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{proj?.name||"—"}</div></div>
              <span style={{ fontSize:11, fontWeight:700, color:sColor, background:sColor+"15", padding:"3px 9px", borderRadius:99 }}>{sp.status.charAt(0).toUpperCase()+sp.status.slice(1)}</span>
            </div>
            <div style={{ display:"flex", gap:6, marginBottom:14, fontSize:11, color:"#64748b" }}>
              <Icon name="calendar" size={12} color="#94a3b8"/>
              {sp.start} → {sp.end}
            </div>
            <ProgressBar value={sprintTasks.length?pct(done,sprintTasks.length):0}/>
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
              <span style={{ fontSize:11, color:"#64748b" }}>{done}/{sprintTasks.length} tasks done</span>
              {sp.velocity>0&&<span style={{ fontSize:11, fontWeight:700, color:"#6366f1" }}>⚡ {sp.velocity} pts velocity</span>}
            </div>
            {sp.status==="active"&&<div style={{ marginTop:14, display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:6 }}>
              {Object.entries(TASK_STATUS).map(([k,v])=>{ const cnt=sprintTasks.filter(t=>t.status===k).length; return <div key={k} style={{ textAlign:"center", background:v.bg, borderRadius:10, padding:"8px 4px" }}><div style={{ fontSize:16, fontWeight:800, color:v.color }}>{cnt}</div><div style={{ fontSize:9, fontWeight:600, color:v.color }}>{v.label}</div></div>; })}
            </div>}
          </div>;
        })}
      </div>
      {showModal&&<Modal title="Create Sprint" onClose={()=>setShowModal(false)}>
        <FF label="Sprint Name"><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Sprint 4"/></FF>
        <FF label="Project"><Sel value={form.projectId} onChange={e=>setForm(f=>({...f,projectId:parseInt(e.target.value)}))}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Sel></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Start Date"><Input type="date" value={form.start} onChange={e=>setForm(f=>({...f,start:e.target.value}))}/></FF>
          <FF label="End Date"><Input type="date" value={form.end} onChange={e=>setForm(f=>({...f,end:e.target.value}))}/></FF>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Btn><Btn onClick={create} icon="check">Create</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   GANTT PAGE  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const GanttPage = ({ projects }) => {
  const today=new Date(); const months=["Jun","Jul","Aug","Sep"]; const startDate=new Date("2026-06-01"); const totalDays=122;
  const daysPassed=Math.ceil((today-startDate)/86400000);
  return (
    <div style={{ padding:26 }}>
      <h2 style={{ margin:"0 0 4px", fontSize:18, fontWeight:800, color:"#0f172a" }}>Gantt Chart</h2>
      <p style={{ margin:"0 0 20px", fontSize:12, color:"#94a3b8" }}>Project timeline — Jun to Sep 2026</p>
      <div style={{ background:"#fff", borderRadius:20, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        {/* Header months */}
        <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", borderBottom:"1px solid #f1f5f9" }}>
          <div style={{ padding:"12px 18px", fontSize:12, fontWeight:700, color:"#94a3b8", borderRight:"1px solid #f1f5f9" }}>PROJECT</div>
          <div style={{ display:"flex" }}>{months.map(m=><div key={m} style={{ flex:1, padding:"12px 0", textAlign:"center", fontSize:12, fontWeight:700, color:"#374151", borderRight:"1px solid #f8fafc" }}>{m}</div>)}</div>
        </div>
        {/* Rows */}
        {projects.map((p,idx)=>{
          const pStart=new Date(p.status==="completed"?"2026-05-01":"2026-06-01");
          const pEnd=new Date(p.deadline);
          const startOff=Math.max(0,Math.ceil((pStart-startDate)/86400000));
          const endOff=Math.min(totalDays,Math.ceil((pEnd-startDate)/86400000));
          const leftPct=(startOff/totalDays)*100; const widthPct=Math.max(2,((endOff-startOff)/totalDays)*100);
          const pr=PRIORITY_CFG[p.priority]; const isOver=daysLeft(p.deadline)<0;
          return <div key={p.id} style={{ display:"grid", gridTemplateColumns:"220px 1fr", borderBottom:"1px solid #f8fafc", background:idx%2===0?"#fff":"#fafbff" }}>
            <div style={{ padding:"14px 18px", borderRight:"1px solid #f1f5f9", display:"flex", alignItems:"center", gap:9 }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:pr.color, flexShrink:0 }}/>
              <div><div style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{p.name}</div><div style={{ fontSize:10, color:"#94a3b8" }}>{p.progress}% done</div></div>
            </div>
            <div style={{ position:"relative", height:54, display:"flex", alignItems:"center" }}>
              {/* Today line */}
              <div style={{ position:"absolute", left:`${(daysPassed/totalDays)*100}%`, top:0, bottom:0, width:2, background:"#ef444466", zIndex:2 }}/>
              {/* Bar */}
              <div style={{ position:"absolute", left:`${leftPct}%`, width:`${widthPct}%`, height:28, borderRadius:8, background:p.status==="completed"?"#10b981":isOver?"#ef4444":pr.color, opacity:.85, display:"flex", alignItems:"center", paddingLeft:8, overflow:"hidden", zIndex:1 }}>
                <span style={{ fontSize:10, fontWeight:700, color:"#fff", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{p.name}</span>
              </div>
              {/* Progress overlay */}
              <div style={{ position:"absolute", left:`${leftPct}%`, width:`${widthPct*(p.progress/100)}%`, height:28, borderRadius:8, background:"rgba(255,255,255,.25)", zIndex:1 }}/>
            </div>
          </div>;
        })}
        <div style={{ padding:"10px 18px", borderTop:"1px solid #f1f5f9", fontSize:11, color:"#94a3b8", display:"flex", gap:16 }}>
          <span style={{ display:"flex", alignItems:"center", gap:5 }}><div style={{ width:16, height:3, background:"#ef444466", borderRadius:99 }}/>Today</span>
          <span style={{ display:"flex", alignItems:"center", gap:5 }}><div style={{ width:16, height:10, background:"#6366f1", borderRadius:3, opacity:.8 }}/>Active</span>
          <span style={{ display:"flex", alignItems:"center", gap:5 }}><div style={{ width:16, height:10, background:"#10b981", borderRadius:3, opacity:.8 }}/>Completed</span>
          <span style={{ display:"flex", alignItems:"center", gap:5 }}><div style={{ width:16, height:10, background:"#ef4444", borderRadius:3, opacity:.8 }}/>Overdue</span>
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   TEAM PAGE
════════════════════════════════════════════════════════ */
const TeamPage = ({ users, projects, tasks }) => (
  <div style={{ padding:26 }}>
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:16 }}>
      {users.map(u=>{ const up=projects.filter(p=>p.team.includes(u.id)); const ut=tasks.filter(t=>t.assignee===u.id); const done=ut.filter(t=>t.status==="done").length; const hours=INITIAL_TIMELOG.filter(l=>l.userId===u.id).reduce((a,l)=>a+l.hours,0);
        return <div key={u.id} style={{ background:"#fff", borderRadius:20, padding:22, border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
            <Avatar user={u} size={52}/><div><div style={{ fontSize:15, fontWeight:800, color:"#0f172a" }}>{u.name}</div><div style={{ fontSize:12, color:u.color, fontWeight:700 }}>{u.role}</div><div style={{ fontSize:11, color:"#94a3b8" }}>{u.dept} · {u.email}</div></div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:14 }}>
            {[[up.length,"Projects","#6366f1"],[`${done}/${ut.length}`,"Tasks","#10b981"],[`${hours}h`,"Logged","#0ea5e9"]].map(([v,l,c])=><div key={l} style={{ background:"#f8fafc", borderRadius:11, padding:10, textAlign:"center" }}><div style={{ fontSize:16, fontWeight:800, color:c }}>{v}</div><div style={{ fontSize:9, color:"#94a3b8", fontWeight:600 }}>{l}</div></div>)}
          </div>
          <ProgressBar value={ut.length?pct(done,ut.length):0}/>
          <div style={{ fontSize:11, color:"#94a3b8", marginTop:5, marginBottom:12 }}>{ut.length?pct(done,ut.length):0}% completion rate</div>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {u.skills.map(s=><span key={s} style={{ fontSize:10, fontWeight:600, color:"#6366f1", background:"#eef2ff", padding:"2px 8px", borderRadius:99 }}>{s}</span>)}
          </div>
        </div>;
      })}
    </div>
  </div>
);

/* ════════════════════════════════════════════════════════
   CALENDAR PAGE
════════════════════════════════════════════════════════ */
const CalendarPage = ({ projects, tasks }) => {
  const today=new Date(); const [month,setMonth]=useState(today.getMonth()); const [year,setYear]=useState(today.getFullYear());
  const dim=new Date(year,month+1,0).getDate(); const first=new Date(year,month,1).getDay();
  const MN=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const ev=(d)=>{ const ds=`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; return { p:projects.filter(p=>p.deadline===ds), t:tasks.filter(t=>t.due===ds) }; };
  return (
    <div style={{ padding:26 }}>
      <div style={{ background:"#fff", borderRadius:20, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        <div style={{ padding:"18px 22px", display:"flex", alignItems:"center", justifyContent:"space-between", borderBottom:"1px solid #f1f5f9" }}>
          <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:"#0f172a" }}>{MN[month]} {year}</h2>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={()=>{ if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1); }} style={{ padding:"7px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", background:"#f8fafc", cursor:"pointer", fontWeight:700 }}>‹</button>
            <button onClick={()=>{ if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1); }} style={{ padding:"7px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", background:"#f8fafc", cursor:"pointer", fontWeight:700 }}>›</button>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)" }}>
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><div key={d} style={{ padding:"11px 0", textAlign:"center", fontSize:11, fontWeight:700, color:"#94a3b8", borderBottom:"1px solid #f1f5f9", letterSpacing:".5px" }}>{d}</div>)}
          {Array.from({length:first}).map((_,i)=><div key={`e${i}`} style={{ minHeight:88, borderRight:"1px solid #f8fafc", borderBottom:"1px solid #f8fafc", background:"#fafbff" }}/>)}
          {Array.from({length:dim}).map((_,i)=>{ const d=i+1; const isT=d===today.getDate()&&month===today.getMonth()&&year===today.getFullYear(); const e=ev(d);
            return <div key={d} style={{ minHeight:88, padding:"7px 8px", borderRight:"1px solid #f8fafc", borderBottom:"1px solid #f8fafc", background:isT?"#faf5ff":"#fff" }}>
              <div style={{ width:26, height:26, borderRadius:"50%", background:isT?"#6366f1":"transparent", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:3 }}><span style={{ fontSize:12, fontWeight:isT?800:500, color:isT?"#fff":"#0f172a" }}>{d}</span></div>
              {e.p.map(p=><div key={p.id} style={{ fontSize:9, fontWeight:700, color:"#6366f1", background:"#eef2ff", borderRadius:4, padding:"2px 5px", marginBottom:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>📁 {p.name}</div>)}
              {e.t.slice(0,2).map(t=><div key={t.id} style={{ fontSize:9, fontWeight:700, color:"#0ea5e9", background:"#e0f2fe", borderRadius:4, padding:"2px 5px", marginBottom:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>✓ {t.title}</div>)}
            </div>; })}
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   TIME TRACKER  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const TimeTrackerPage = ({ timelog, setTimelog, tasks, projects, users, user }) => {
  const [running,setRunning]=useState(false); const [seconds,setSeconds]=useState(0); const [selTask,setSelTask]=useState(tasks[0]?.id||null); const [note,setNote]=useState(""); const [showAdd,setShowAdd]=useState(false);
  const [manual,setManual]=useState({ taskId:tasks[0]?.id||"", hours:"", date:"2026-05-31", note:"" });
  const timerRef=useRef(null);
  useEffect(()=>{ if(running){ timerRef.current=setInterval(()=>setSeconds(s=>s+1),1000); }else clearInterval(timerRef.current); return()=>clearInterval(timerRef.current); },[running]);
  const fmt=s=>{ const h=Math.floor(s/3600); const m=Math.floor((s%3600)/60); const sc=s%60; return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sc).padStart(2,"0")}`; };
  const stop=()=>{ setRunning(false); if(seconds>60){ const t=tasks.find(t=>t.id===selTask); const hrs=parseFloat((seconds/3600).toFixed(2)); setTimelog(prev=>[{ id:uid(), userId:user.id, taskId:selTask, projectId:t?.projectId, hours:hrs, date:"2026-05-31", note:note||"Via timer" },...prev]); } setSeconds(0); setNote(""); };
  const addManual=()=>{ if(!manual.taskId||!manual.hours)return; const t=tasks.find(t=>t.id===parseInt(manual.taskId)); setTimelog(prev=>[{ id:uid(), userId:user.id, taskId:parseInt(manual.taskId), projectId:t?.projectId, hours:parseFloat(manual.hours), date:manual.date, note:manual.note },...prev]); setShowAdd(false); };
  const myLog=timelog.filter(l=>l.userId===user.id); const totalH=myLog.reduce((a,l)=>a+l.hours,0);
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"grid", gridTemplateColumns:"340px 1fr", gap:18 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {/* Timer widget */}
          <div style={{ background:"linear-gradient(135deg,#6366f1,#818cf8)", borderRadius:20, padding:26, textAlign:"center" }}>
            <div style={{ fontSize:48, fontWeight:900, color:"#fff", letterSpacing:"-2px", fontVariantNumeric:"tabular-nums", marginBottom:6 }}>{fmt(seconds)}</div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,.7)", marginBottom:20 }}>Timer</div>
            <Sel value={selTask||""} onChange={e=>setSelTask(parseInt(e.target.value))} style={{ marginBottom:10, background:"rgba(255,255,255,.15)", color:"#fff", border:"1px solid rgba(255,255,255,.3)" }}>
              {tasks.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}
            </Sel>
            <Input value={note} onChange={e=>setNote(e.target.value)} placeholder="Note (optional)" style={{ marginBottom:14, background:"rgba(255,255,255,.15)", color:"#fff", border:"1px solid rgba(255,255,255,.3)" }}/>
            <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
              <button onClick={()=>setRunning(!running)} style={{ padding:"12px 28px", borderRadius:12, border:"none", cursor:"pointer", background:running?"#fee2e2":"rgba(255,255,255,.9)", color:running?"#dc2626":"#6366f1", fontWeight:800, fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{running?"⏸ Pause":"▶ Start"}</button>
              {seconds>0&&<button onClick={stop} style={{ padding:"12px 18px", borderRadius:12, border:"1px solid rgba(255,255,255,.4)", cursor:"pointer", background:"transparent", color:"#fff", fontWeight:700, fontSize:13, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>Log</button>}
            </div>
          </div>
          {/* Stats */}
          <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:18, padding:20 }}>
            <h4 style={{ margin:"0 0 14px", fontSize:13, fontWeight:700, color:"#0f172a" }}>My Time Summary</h4>
            {[["Total Logged",`${totalH.toFixed(1)}h`,"#6366f1"],["Today","0h","#0ea5e9"],["This Week",`${myLog.slice(0,3).reduce((a,l)=>a+l.hours,0).toFixed(1)}h`,"#10b981"]].map(([l,v,c])=><div key={l} style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}><span style={{ fontSize:12, color:"#64748b" }}>{l}</span><span style={{ fontSize:14, fontWeight:800, color:c }}>{v}</span></div>)}
          </div>
          <Btn icon="plus" onClick={()=>setShowAdd(true)}>Log Time Manually</Btn>
        </div>
        {/* Log table */}
        <div style={{ background:"#fff", border:"1px solid #f1f5f9", borderRadius:18, overflow:"hidden" }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid #f1f5f9", fontSize:14, fontWeight:700, color:"#0f172a" }}>Time Log</div>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["Member","Task","Project","Hours","Date","Note"].map(h=><th key={h} style={{ padding:"10px 15px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
            <tbody>{[...timelog].map(l=>{ const u=users.find(u=>u.id===l.userId); const t=tasks.find(t=>t.id===l.taskId); const p=projects.find(p=>p.id===l.projectId); return <tr key={l.id} style={{ borderBottom:"1px solid #f8fafc" }}>
              <td style={{ padding:"10px 15px" }}><div style={{ display:"flex", alignItems:"center", gap:7 }}><Avatar user={u} size={24}/><span style={{ fontSize:12, fontWeight:600, color:"#0f172a" }}>{u?.name}</span></div></td>
              <td style={{ padding:"10px 15px", fontSize:12, color:"#374151" }}>{t?.title||"—"}</td>
              <td style={{ padding:"10px 15px" }}><span style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", padding:"2px 7px", borderRadius:6, fontWeight:600 }}>{p?.name||"—"}</span></td>
              <td style={{ padding:"10px 15px" }}><span style={{ fontSize:13, fontWeight:800, color:"#6366f1" }}>{l.hours}h</span></td>
              <td style={{ padding:"10px 15px", fontSize:11, color:"#64748b" }}>{l.date}</td>
              <td style={{ padding:"10px 15px", fontSize:11, color:"#94a3b8" }}>{l.note}</td>
            </tr>; })}</tbody>
          </table>
        </div>
      </div>
      {showAdd&&<Modal title="Log Time Manually" onClose={()=>setShowAdd(false)}>
        <FF label="Task"><Sel value={manual.taskId} onChange={e=>setManual(m=>({...m,taskId:e.target.value}))}>{tasks.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</Sel></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Hours"><Input type="number" step="0.5" value={manual.hours} onChange={e=>setManual(m=>({...m,hours:e.target.value}))} placeholder="2.5"/></FF>
          <FF label="Date"><Input type="date" value={manual.date} onChange={e=>setManual(m=>({...m,date:e.target.value}))}/></FF>
        </div>
        <FF label="Note"><Input value={manual.note} onChange={e=>setManual(m=>({...m,note:e.target.value}))} placeholder="What did you work on?"/></FF>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowAdd(false)}>Cancel</Btn><Btn onClick={addManual} icon="check">Log</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   RISK REGISTER  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const RisksPage = ({ risks, setRisks, projects, user }) => {
  const [showModal,setShowModal]=useState(false);
  const [form,setForm]=useState({ projectId:projects[0]?.id||1, title:"", severity:"medium", probability:"medium", status:"open", mitigation:"" });
  const add=()=>{ if(!form.title)return; setRisks(prev=>[...prev,{ id:uid(), ...form, projectId:parseInt(form.projectId) }]); setShowModal(false); };
  const toggle=(id)=>setRisks(prev=>prev.map(r=>r.id===id?{...r,status:r.status==="open"?"mitigated":"open"}:r));
  const sevMap={ high:3, medium:2, low:1 }; const sorted=[...risks].sort((a,b)=>sevMap[b.severity]-sevMap[a.severity]);
  const open=risks.filter(r=>r.status==="open").length;
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h2 style={{ margin:"0 0 2px", fontSize:18, fontWeight:800, color:"#0f172a" }}>Risk Register</h2><p style={{ margin:0, fontSize:12, color:"#94a3b8" }}>{open} open risk{open!==1?"s":""} requiring attention</p></div>
        {user.role!=="Developer"&&<Btn icon="plus" onClick={()=>setShowModal(true)}>Add Risk</Btn>}
      </div>
      {/* Summary */}
      <div style={{ display:"flex", gap:14, marginBottom:20 }}>
        {[["high","High","#ef4444"],["medium","Medium","#f59e0b"],["low","Low","#10b981"]].map(([k,l,c])=>{ const cnt=risks.filter(r=>r.severity===k&&r.status==="open").length; return <div key={k} style={{ flex:1, background:"#fff", borderRadius:14, padding:"14px 18px", border:`1px solid ${c}30`, boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}><div style={{ fontSize:22, fontWeight:900, color:c }}>{cnt}</div><div style={{ fontSize:12, color:"#64748b", fontWeight:600 }}>{l} Risks</div></div>; })}
      </div>
      <div style={{ background:"#fff", borderRadius:18, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["Risk","Project","Severity","Probability","Status","Mitigation",""].map(h=><th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{sorted.map(r=>{ const p=projects.find(p=>p.id===r.projectId); const sc=RISK_SEV[r.severity]; return <tr key={r.id} style={{ borderBottom:"1px solid #f8fafc" }}>
            <td style={{ padding:"13px 16px", fontSize:13, fontWeight:700, color:"#0f172a" }}>{r.title}</td>
            <td style={{ padding:"13px 16px" }}><span style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", padding:"2px 7px", borderRadius:6, fontWeight:600 }}>{p?.name||"—"}</span></td>
            <td style={{ padding:"13px 16px" }}><span style={{ color:sc.color, fontWeight:700, fontSize:12 }}>{sc.label}</span></td>
            <td style={{ padding:"13px 16px", fontSize:12, color:"#64748b", fontWeight:600, textTransform:"capitalize" }}>{r.probability}</td>
            <td style={{ padding:"13px 16px" }}><span style={{ fontSize:11, fontWeight:700, color:r.status==="open"?"#ef4444":"#10b981", background:r.status==="open"?"#fee2e2":"#d1fae5", padding:"3px 9px", borderRadius:99 }}>{r.status==="open"?"Open":"Mitigated"}</span></td>
            <td style={{ padding:"13px 16px", fontSize:11, color:"#64748b", maxWidth:180 }}>{r.mitigation}</td>
            <td style={{ padding:"13px 16px" }}><button onClick={()=>toggle(r.id)} style={{ fontSize:11, fontWeight:700, color:r.status==="open"?"#10b981":"#ef4444", background:r.status==="open"?"#d1fae5":"#fee2e2", border:"none", borderRadius:8, padding:"5px 10px", cursor:"pointer" }}>{r.status==="open"?"Resolve":"Reopen"}</button></td>
          </tr>; })}</tbody>
        </table>
      </div>
      {showModal&&<Modal title="Add Risk" onClose={()=>setShowModal(false)}>
        <FF label="Risk Title"><Input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Key developer leaves"/></FF>
        <FF label="Project"><Sel value={form.projectId} onChange={e=>setForm(f=>({...f,projectId:parseInt(e.target.value)}))}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Sel></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Severity"><Sel value={form.severity} onChange={e=>setForm(f=>({...f,severity:e.target.value}))}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Sel></FF>
          <FF label="Probability"><Sel value={form.probability} onChange={e=>setForm(f=>({...f,probability:e.target.value}))}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Sel></FF>
        </div>
        <FF label="Mitigation Plan"><textarea value={form.mitigation} onChange={e=>setForm(f=>({...f,mitigation:e.target.value}))} rows={3} placeholder="How will this be handled?" style={{ width:"100%", padding:"10px 13px", borderRadius:10, border:"1.5px solid #e2e8f0", fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"'Plus Jakarta Sans',sans-serif", resize:"vertical" }}/></FF>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Btn><Btn onClick={add} icon="check">Add Risk</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   INVOICES  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const InvoicesPage = ({ invoices, setInvoices, projects, user }) => {
  const [showModal,setShowModal]=useState(false);
  const [form,setForm]=useState({ projectId:projects[0]?.id||1, client:"", amount:"", status:"draft", due:"", issued:"2026-06-01" });
  const add=()=>{ if(!form.client||!form.amount)return; const num=`INV-${String(invoices.length+1).padStart(3,"0")}`; setInvoices(prev=>[...prev,{ id:uid(), number:num, ...form, projectId:parseInt(form.projectId), amount:parseFloat(form.amount) }]); setShowModal(false); };
  const total=invoices.reduce((a,i)=>a+i.amount,0); const paid=invoices.filter(i=>i.status==="paid").reduce((a,i)=>a+i.amount,0); const pending=invoices.filter(i=>i.status==="pending").reduce((a,i)=>a+i.amount,0);
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h2 style={{ margin:"0 0 2px", fontSize:18, fontWeight:800, color:"#0f172a" }}>Invoices</h2><p style={{ margin:0, fontSize:12, color:"#94a3b8" }}>Track billing and payments</p></div>
        {user.role==="Director"&&<Btn icon="plus" onClick={()=>setShowModal(true)}>New Invoice</Btn>}
      </div>
      <div style={{ display:"flex", gap:14, marginBottom:20 }}>
        {[["Total Value",fmtCur(total),"#6366f1"],["Paid",fmtCur(paid),"#10b981"],["Pending",fmtCur(pending),"#f59e0b"],["Overdue",fmtCur(invoices.filter(i=>i.status==="overdue").reduce((a,i)=>a+i.amount,0)),"#ef4444"]].map(([l,v,c])=>(
          <div key={l} style={{ flex:1, background:"#fff", borderRadius:14, padding:"14px 18px", border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}><div style={{ fontSize:20, fontWeight:900, color:c, letterSpacing:"-0.5px" }}>{v}</div><div style={{ fontSize:12, color:"#64748b", fontWeight:600 }}>{l}</div></div>
        ))}
      </div>
      <div style={{ background:"#fff", borderRadius:18, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["Invoice","Client","Project","Amount","Status","Due","Issued",""].map(h=><th key={h} style={{ padding:"11px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{invoices.map(inv=>{ const p=projects.find(p=>p.id===inv.projectId); const sc=INVOICE_STATUS[inv.status]; return <tr key={inv.id} style={{ borderBottom:"1px solid #f8fafc" }}>
            <td style={{ padding:"13px 16px" }}><span style={{ fontSize:13, fontWeight:700, color:"#6366f1" }}>{inv.number}</span></td>
            <td style={{ padding:"13px 16px", fontSize:13, color:"#0f172a", fontWeight:600 }}>{inv.client}</td>
            <td style={{ padding:"13px 16px" }}><span style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", padding:"2px 7px", borderRadius:6, fontWeight:600 }}>{p?.name||"—"}</span></td>
            <td style={{ padding:"13px 16px" }}><span style={{ fontSize:14, fontWeight:800, color:"#0f172a" }}>{fmtCur(inv.amount)}</span></td>
            <td style={{ padding:"13px 16px" }}><Badge cfg={sc}/></td>
            <td style={{ padding:"13px 16px", fontSize:12, color:daysLeft(inv.due)<0?"#ef4444":"#374151", fontWeight:600 }}>{inv.due}</td>
            <td style={{ padding:"13px 16px", fontSize:12, color:"#94a3b8" }}>{inv.issued}</td>
            <td style={{ padding:"13px 16px" }}>
              {inv.status!=="paid"&&user.role==="Director"&&<button onClick={()=>setInvoices(prev=>prev.map(i=>i.id===inv.id?{...i,status:"paid"}:i))} style={{ fontSize:11, fontWeight:700, color:"#10b981", background:"#d1fae5", border:"none", borderRadius:8, padding:"5px 10px", cursor:"pointer" }}>Mark Paid</button>}
            </td>
          </tr>; })}</tbody>
        </table>
      </div>
      {showModal&&<Modal title="Create Invoice" onClose={()=>setShowModal(false)}>
        <FF label="Client Name"><Input value={form.client} onChange={e=>setForm(f=>({...f,client:e.target.value}))} placeholder="e.g. Acme Corp"/></FF>
        <FF label="Project"><Sel value={form.projectId} onChange={e=>setForm(f=>({...f,projectId:parseInt(e.target.value)}))}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</Sel></FF>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <FF label="Amount ($)"><Input type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} placeholder="5000"/></FF>
          <FF label="Status"><Sel value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{Object.keys(INVOICE_STATUS).map(k=><option key={k} value={k}>{INVOICE_STATUS[k].label}</option>)}</Sel></FF>
          <FF label="Issue Date"><Input type="date" value={form.issued} onChange={e=>setForm(f=>({...f,issued:e.target.value}))}/></FF>
          <FF label="Due Date"><Input type="date" value={form.due} onChange={e=>setForm(f=>({...f,due:e.target.value}))}/></FF>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Btn><Btn onClick={add} icon="check">Create</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   REPORTS PAGE
════════════════════════════════════════════════════════ */
const ReportsPage = ({ projects, tasks, users }) => {
  const bySt=Object.entries(STATUS_CFG).map(([k,v])=>({ label:v.label, count:projects.filter(p=>p.status===k).length, color:v.color }));
  const maxC=Math.max(...bySt.map(s=>s.count),1);
  const totalB=projects.reduce((a,p)=>a+p.budget,0), totalS=projects.reduce((a,p)=>a+p.spent,0);
  const avgHealth=Math.round(projects.reduce((a,p)=>a+p.healthScore,0)/projects.length);
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", gap:14, marginBottom:20, flexWrap:"wrap" }}>
        {[["Total Budget",fmtCur(totalB),"budget","#6366f1"],["Total Spent",fmtCur(totalS),"chart","#ef4444"],["Remaining",fmtCur(totalB-totalS),"award","#10b981"],["Avg Health",`${avgHealth}%`,"activity","#0ea5e9"]].map(([l,v,ic,c])=>(
          <StatCard key={l} label={l} value={v} icon={ic} color={c}/>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>
        <div style={{ background:"#fff", borderRadius:18, padding:22, border:"1px solid #f1f5f9" }}>
          <h3 style={{ margin:"0 0 18px", fontSize:14, fontWeight:700, color:"#0f172a" }}>Projects by Status</h3>
          {bySt.map(s=><div key={s.label} style={{ marginBottom:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}><span style={{ fontSize:12, color:"#374151", fontWeight:600 }}>{s.label}</span><span style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{s.count}</span></div>
            <div style={{ background:"#f1f5f9", borderRadius:99, height:10, overflow:"hidden" }}><div style={{ width:`${pct(s.count,maxC)}%`, height:"100%", borderRadius:99, background:s.color, transition:"width .6s" }}/></div>
          </div>)}
        </div>
        <div style={{ background:"#fff", borderRadius:18, padding:22, border:"1px solid #f1f5f9" }}>
          <h3 style={{ margin:"0 0 18px", fontSize:14, fontWeight:700, color:"#0f172a" }}>Project Health Overview</h3>
          {projects.map(p=>{ const hc=p.healthScore>=75?"#10b981":p.healthScore>=50?"#f59e0b":"#ef4444"; return <div key={p.id} style={{ marginBottom:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}><span style={{ fontSize:12, fontWeight:600, color:"#374151" }}>{p.name}</span><span style={{ fontSize:12, fontWeight:700, color:hc }}>{p.healthScore}%</span></div>
            <div style={{ background:"#f1f5f9", borderRadius:99, height:7 }}><div style={{ width:`${p.healthScore}%`, height:"100%", borderRadius:99, background:hc }}/></div>
          </div>; })}
        </div>
      </div>
      <div style={{ background:"#fff", borderRadius:18, padding:22, border:"1px solid #f1f5f9" }}>
        <h3 style={{ margin:"0 0 18px", fontSize:14, fontWeight:700, color:"#0f172a" }}>Full Project Performance Table</h3>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["Project","Status","Progress","Health","Budget Used","Tasks Done","Deadline"].map(h=><th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{projects.map(p=>{ const pTasks=tasks.filter(t=>t.projectId===p.id); const done=pTasks.filter(t=>t.status==="done").length; const st=STATUS_CFG[p.status]; const hc=p.healthScore>=75?"#10b981":p.healthScore>=50?"#f59e0b":"#ef4444"; return <tr key={p.id} style={{ borderBottom:"1px solid #f8fafc" }}>
            <td style={{ padding:"12px 14px", fontSize:13, fontWeight:700, color:"#0f172a" }}>{p.name}</td>
            <td style={{ padding:"12px 14px" }}><Badge cfg={st}/></td>
            <td style={{ padding:"12px 14px", minWidth:110 }}><div style={{ display:"flex", alignItems:"center", gap:7 }}><ProgressBar value={p.progress} height={5}/><span style={{ fontSize:11, fontWeight:700 }}>{p.progress}%</span></div></td>
            <td style={{ padding:"12px 14px" }}><span style={{ color:hc, fontWeight:700, fontSize:12 }}>{p.healthScore}%</span></td>
            <td style={{ padding:"12px 14px" }}><span style={{ fontSize:12, fontWeight:700, color:pct(p.spent,p.budget)>85?"#ef4444":"#0f172a" }}>{pct(p.spent,p.budget)}%</span><span style={{ fontSize:10, color:"#94a3b8", marginLeft:4 }}>({fmtCur(p.spent)})</span></td>
            <td style={{ padding:"12px 14px", fontSize:12, fontWeight:700, color:"#374151" }}>{done}/{pTasks.length}</td>
            <td style={{ padding:"12px 14px", fontSize:11, color:daysLeft(p.deadline)<0?"#ef4444":"#374151", fontWeight:600 }}>{p.deadline}</td>
          </tr>; })}</tbody>
        </table>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   FILES PAGE
════════════════════════════════════════════════════════ */
const FilesPage = () => {
  const mockFiles=[
    { name:"Brand_Guidelines_v3.pdf", size:"4.2 MB", type:"pdf", project:"NexFlow Redesign", uploaded:"2026-05-28" },
    { name:"API_Spec_v3.docx", size:"1.1 MB", type:"doc", project:"API Integration v3", uploaded:"2026-05-25" },
    { name:"Mobile_Wireframes.fig", size:"18 MB", type:"fig", project:"Mobile App Launch", uploaded:"2026-05-20" },
    { name:"Q2_Report_Final.xlsx", size:"890 KB", type:"xls", project:"Data Analytics", uploaded:"2026-05-15" },
    { name:"Security_Audit_Results.pdf", size:"2.3 MB", type:"pdf", project:"Security Audit", uploaded:"2026-05-01" },
    { name:"Component_Library.sketch", size:"32 MB", type:"skch", project:"NexFlow Redesign", uploaded:"2026-05-10" },
  ];
  const tc={ pdf:"#ef4444", doc:"#2563eb", fig:"#a855f7", xls:"#10b981", skch:"#f97316" };
  return (
    <div style={{ padding:26 }}>
      <div style={{ background:"#fff", borderRadius:20, border:"1px solid #f1f5f9", overflow:"hidden" }}>
        <div style={{ padding:"18px 22px", borderBottom:"1px solid #f1f5f9", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 style={{ margin:0, fontSize:16, fontWeight:800, color:"#0f172a" }}>Project Files</h2>
          <Btn icon="upload">Upload File</Btn>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr style={{ borderBottom:"1px solid #f1f5f9" }}>{["File","Project","Size","Uploaded",""].map(h=><th key={h} style={{ padding:"11px 20px", textAlign:"left", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase" }}>{h}</th>)}</tr></thead>
          <tbody>{mockFiles.map(f=><tr key={f.name} style={{ borderBottom:"1px solid #f8fafc" }}>
            <td style={{ padding:"13px 20px" }}><div style={{ display:"flex", alignItems:"center", gap:11 }}><div style={{ width:36, height:36, borderRadius:10, background:(tc[f.type]||"#94a3b8")+"20", display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{ fontSize:9, fontWeight:800, color:tc[f.type]||"#94a3b8", textTransform:"uppercase" }}>{f.type}</span></div><span style={{ fontSize:13, fontWeight:600, color:"#0f172a" }}>{f.name}</span></div></td>
            <td style={{ padding:"13px 20px" }}><span style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", padding:"2px 7px", borderRadius:6, fontWeight:600 }}>{f.project}</span></td>
            <td style={{ padding:"13px 20px", fontSize:12, color:"#64748b" }}>{f.size}</td>
            <td style={{ padding:"13px 20px", fontSize:12, color:"#64748b" }}>{f.uploaded}</td>
            <td style={{ padding:"13px 20px" }}><button style={{ background:"#f1f5f9", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:11, fontWeight:700, color:"#374151", display:"flex", alignItems:"center", gap:5 }}><Icon name="download" size={12}/>Download</button></td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   CHAT PAGE
════════════════════════════════════════════════════════ */
const ChatPage = ({ users, user }) => {
  const [active,setActive]=useState(users.find(u=>u.id!==user.id)?.id);
  const [msgs,setMsgs]=useState({
    [users[1]?.id]:[{ from:users[1]?.id, text:"Hey! Did you check the latest API spec?", time:"10:32 AM" },{ from:users[0]?.id, text:"Yes! Looks solid. Will review tonight.", time:"10:35 AM" }],
    [users[2]?.id]:[{ from:users[2]?.id, text:"Design files are in the shared folder.", time:"9:15 AM" }],
  });
  const [input,setInput]=useState(""); const [emoji,setEmoji]=useState(false);
  const au=users.find(u=>u.id===active); const conv=msgs[active]||[]; const endRef=useRef(null);
  useEffect(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),[conv]);
  const send=()=>{ if(!input.trim())return; setMsgs(prev=>({...prev,[active]:[...(prev[active]||[]),{ from:user.id, text:input, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) }]})); setInput(""); };
  const EMOJIS=["👍","❤️","🔥","✅","😂","🎉","💡","⚠️"];
  return (
    <div style={{ padding:26 }}>
      <div style={{ background:"#fff", borderRadius:20, border:"1px solid #f1f5f9", display:"flex", height:580, overflow:"hidden" }}>
        <div style={{ width:240, borderRight:"1px solid #f1f5f9", display:"flex", flexDirection:"column" }}>
          <div style={{ padding:"14px 16px", borderBottom:"1px solid #f1f5f9", fontSize:14, fontWeight:800, color:"#0f172a" }}>Messages</div>
          {users.filter(u=>u.id!==user.id).map(u=><button key={u.id} onClick={()=>setActive(u.id)} style={{ display:"flex", alignItems:"center", gap:10, padding:"12px 16px", border:"none", background:active===u.id?"#eef2ff":"transparent", cursor:"pointer", textAlign:"left", borderLeft:active===u.id?"3px solid #6366f1":"3px solid transparent" }}>
            <div style={{ position:"relative" }}><Avatar user={u} size={36}/><div style={{ position:"absolute", bottom:0, right:0, width:10, height:10, borderRadius:"50%", background:"#10b981", border:"2px solid #fff" }}/></div>
            <div><div style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{u.name}</div><div style={{ fontSize:11, color:"#94a3b8" }}>{u.role}</div></div>
          </button>)}
        </div>
        <div style={{ flex:1, display:"flex", flexDirection:"column" }}>
          <div style={{ padding:"13px 18px", borderBottom:"1px solid #f1f5f9", display:"flex", alignItems:"center", gap:11 }}>
            <Avatar user={au} size={36}/>
            <div><div style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{au?.name}</div><div style={{ fontSize:11, color:"#10b981", fontWeight:600 }}>● Online</div></div>
          </div>
          <div style={{ flex:1, padding:"14px 18px", overflowY:"auto", display:"flex", flexDirection:"column", gap:10 }}>
            {conv.map((m,i)=>{ const isMe=m.from===user.id; const sender=users.find(u=>u.id===m.from); return <div key={i} style={{ display:"flex", gap:9, flexDirection:isMe?"row-reverse":"row" }}>
              <Avatar user={sender} size={26}/>
              <div style={{ maxWidth:"68%" }}>
                <div style={{ background:isMe?"linear-gradient(135deg,#6366f1,#818cf8)":"#f1f5f9", color:isMe?"#fff":"#0f172a", padding:"10px 14px", borderRadius:isMe?"18px 4px 18px 18px":"4px 18px 18px 18px", fontSize:13, lineHeight:1.5 }}>{m.text}</div>
                <div style={{ fontSize:10, color:"#94a3b8", marginTop:3, textAlign:isMe?"right":"left" }}>{m.time}</div>
              </div>
            </div>; })}<div ref={endRef}/>
          </div>
          {emoji&&<div style={{ padding:"8px 18px", background:"#f8fafc", borderTop:"1px solid #f1f5f9", display:"flex", gap:6 }}>{EMOJIS.map(e=><button key={e} onClick={()=>{ setInput(i=>i+e); setEmoji(false); }} style={{ fontSize:20, background:"none", border:"none", cursor:"pointer", borderRadius:8, padding:4 }}>{e}</button>)}</div>}
          <div style={{ padding:"12px 18px", borderTop:"1px solid #f1f5f9", display:"flex", gap:8 }}>
            <button onClick={()=>setEmoji(!emoji)} style={{ background:"#f1f5f9", border:"none", borderRadius:10, padding:"9px 11px", cursor:"pointer", fontSize:16 }}>😊</button>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type a message…" style={{ flex:1, padding:"10px 13px", borderRadius:11, border:"1.5px solid #e2e8f0", fontSize:13, outline:"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}/>
            <button onClick={send} style={{ background:"linear-gradient(135deg,#6366f1,#818cf8)", border:"none", borderRadius:11, padding:"10px 15px", cursor:"pointer", display:"flex", alignItems:"center" }}><Icon name="send" size={15} color="#fff"/></button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   OKR / GOALS  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const GoalsPage = ({ user }) => {
  const [goals,setGoals]=useState([
    { id:1, title:"Ship NexFlow 2.0 by Q3", owner:1, progress:62, status:"active", keyResults:[{ id:1, text:"Complete all 3 design milestones", progress:66 },{ id:2, text:"Achieve 95% test coverage", progress:45 },{ id:3, text:"Zero critical bugs at launch", progress:80 }] },
    { id:2, title:"Grow API client base by 40%", owner:2, progress:38, status:"active", keyResults:[{ id:1, text:"Onboard 8 new enterprise clients", progress:50 },{ id:2, text:"Publish API documentation v3", progress:30 },{ id:3, text:"Launch partner integration program", progress:20 }] },
    { id:3, title:"Achieve SOC 2 compliance", owner:1, progress:100, status:"completed", keyResults:[{ id:1, text:"Complete security audit", progress:100 },{ id:2, text:"Implement all controls", progress:100 },{ id:3, text:"Receive certification", progress:100 }] },
  ]);
  const [showModal,setShowModal]=useState(false);
  const [form,setForm]=useState({ title:"", kr1:"", kr2:"", kr3:"" });
  const add=()=>{ if(!form.title)return; setGoals(prev=>[...prev,{ id:uid(), title:form.title, owner:user.id, progress:0, status:"active", keyResults:[form.kr1,form.kr2,form.kr3].filter(Boolean).map((t,i)=>({ id:i+1, text:t, progress:0 })) }]); setShowModal(false); };
  const updateKR=(gid,kid,val)=>{ setGoals(prev=>prev.map(g=>{ if(g.id!==gid)return g; const krs=g.keyResults.map(k=>k.id===kid?{...k,progress:val}:k); return { ...g, keyResults:krs, progress:Math.round(krs.reduce((a,k)=>a+k.progress,0)/krs.length) }; })); };
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div><h2 style={{ margin:"0 0 2px", fontSize:18, fontWeight:800, color:"#0f172a" }}>OKR / Goals</h2><p style={{ margin:0, fontSize:12, color:"#94a3b8" }}>Objectives & Key Results</p></div>
        <Btn icon="plus" onClick={()=>setShowModal(true)}>New Goal</Btn>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        {goals.map(g=>{ const owner=USERS_DB.find(u=>u.id===g.owner); const gc=g.progress>=75?"#10b981":g.progress>=50?"#f59e0b":"#ef4444"; return <div key={g.id} style={{ background:"#fff", borderRadius:18, padding:22, border:"1px solid #f1f5f9", boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
            <div><div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}><Icon name="goal" size={16} color="#6366f1"/><h3 style={{ margin:0, fontSize:15, fontWeight:800, color:"#0f172a" }}>{g.title}</h3></div><div style={{ display:"flex", alignItems:"center", gap:7 }}><Avatar user={owner} size={22}/><span style={{ fontSize:11, color:"#64748b" }}>{owner?.name}</span><span style={{ fontSize:11, fontWeight:700, color:g.status==="completed"?"#10b981":"#6366f1", background:g.status==="completed"?"#d1fae5":"#eef2ff", padding:"2px 7px", borderRadius:99 }}>{g.status}</span></div></div>
            <div style={{ textAlign:"right" }}><div style={{ fontSize:26, fontWeight:900, color:gc, letterSpacing:"-1px" }}>{g.progress}%</div><div style={{ fontSize:10, color:"#94a3b8" }}>Overall</div></div>
          </div>
          <ProgressBar value={g.progress} color={gc} height={8}/>
          <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:10 }}>
            {g.keyResults.map(kr=><div key={kr.id} style={{ background:"#f8fafc", borderRadius:12, padding:"12px 14px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}><span style={{ fontSize:12, color:"#374151", fontWeight:600 }}>{kr.text}</span><span style={{ fontSize:12, fontWeight:700, color:"#6366f1" }}>{kr.progress}%</span></div>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <ProgressBar value={kr.progress} height={5} color="#6366f1"/>
                <input type="range" min={0} max={100} value={kr.progress} onChange={e=>updateKR(g.id,kr.id,parseInt(e.target.value))} style={{ width:80, accentColor:"#6366f1" }}/>
              </div>
            </div>)}
          </div>
        </div>; })}
      </div>
      {showModal&&<Modal title="Create Goal (OKR)" onClose={()=>setShowModal(false)}>
        <FF label="Objective"><Input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Launch mobile app in Q3"/></FF>
        <FF label="Key Result 1"><Input value={form.kr1} onChange={e=>setForm(f=>({...f,kr1:e.target.value}))} placeholder="e.g. 1000 beta users signed up"/></FF>
        <FF label="Key Result 2"><Input value={form.kr2} onChange={e=>setForm(f=>({...f,kr2:e.target.value}))} placeholder="e.g. App store rating ≥ 4.5"/></FF>
        <FF label="Key Result 3"><Input value={form.kr3} onChange={e=>setForm(f=>({...f,kr3:e.target.value}))} placeholder="e.g. 0 P1 bugs at launch"/></FF>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}><Btn variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Btn><Btn onClick={add} icon="check">Create Goal</Btn></div>
      </Modal>}
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   SETTINGS PAGE
════════════════════════════════════════════════════════ */
const SettingsPage = ({ user }) => {
  const [name,setName]=useState(user.name); const [saved,setSaved]=useState(false); const [tab,setTab]=useState("profile");
  const save=()=>{ setSaved(true); setTimeout(()=>setSaved(false),2500); };
  const NotifRow=({ label, def })=>{ const [on,setOn]=useState(def); return <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 0", borderBottom:"1px solid #f8fafc" }}><span style={{ fontSize:13, color:"#374151" }}>{label}</span><button onClick={()=>setOn(!on)} style={{ width:42, height:23, borderRadius:99, background:on?"#6366f1":"#e2e8f0", border:"none", cursor:"pointer", position:"relative", transition:"background .2s" }}><div style={{ width:17, height:17, borderRadius:"50%", background:"#fff", position:"absolute", top:3, left:on?22:3, transition:"left .2s", boxShadow:"0 1px 4px rgba(0,0,0,.2)" }}/></button></div>; };
  return (
    <div style={{ padding:26 }}>
      <div style={{ display:"flex", gap:2, background:"#f1f5f9", borderRadius:11, padding:3, marginBottom:20, width:"fit-content" }}>
        {[["profile","Profile"],["notifications","Notifications"],["security","Security"],user.role==="Director"&&["workspace","Workspace"]].filter(Boolean).map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{ padding:"7px 15px", borderRadius:9, border:"none", cursor:"pointer", background:tab===k?"#fff":"transparent", color:tab===k?"#0f172a":"#64748b", fontSize:12, fontWeight:700, boxShadow:tab===k?"0 1px 4px rgba(0,0,0,.1)":"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{l}</button>
        ))}
      </div>
      <div style={{ maxWidth:560 }}>
        {tab==="profile"&&<div style={{ background:"#fff", borderRadius:20, padding:28, border:"1px solid #f1f5f9" }}>
          <h3 style={{ margin:"0 0 20px", fontSize:16, fontWeight:800, color:"#0f172a" }}>Profile Settings</h3>
          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:22 }}>
            <Avatar user={user} size={64}/><div><div style={{ fontSize:15, fontWeight:800, color:"#0f172a" }}>{user.name}</div><div style={{ fontSize:12, color:user.color, fontWeight:700 }}>{user.role}</div><div style={{ fontSize:11, color:"#94a3b8" }}>{user.email}</div></div>
          </div>
          <FF label="Full Name"><Input value={name} onChange={e=>setName(e.target.value)}/></FF>
          <FF label="Email"><Input value={user.email} disabled style={{ opacity:.6 }}/></FF>
          <FF label="Department"><Input value={user.dept} disabled style={{ opacity:.6 }}/></FF>
          <FF label="Timezone"><Input value={user.timezone} disabled style={{ opacity:.6 }}/></FF>
          {saved&&<div style={{ background:"#d1fae5", color:"#065f46", borderRadius:10, padding:"10px 13px", fontSize:12, marginBottom:12, fontWeight:600 }}>✓ Profile updated!</div>}
          <Btn onClick={save} icon="check">Save Changes</Btn>
        </div>}
        {tab==="notifications"&&<div style={{ background:"#fff", borderRadius:20, padding:28, border:"1px solid #f1f5f9" }}>
          <h3 style={{ margin:"0 0 20px", fontSize:16, fontWeight:800, color:"#0f172a" }}>Notifications</h3>
          <NotifRow label="Email alerts for task assignments" def={true}/>
          <NotifRow label="Push notifications for deadlines" def={true}/>
          <NotifRow label="Weekly digest email" def={false}/>
          <NotifRow label="Team announcements" def={true}/>
          <NotifRow label="Overdue task reminders" def={true}/>
          <NotifRow label="Budget threshold alerts" def={true}/>
        </div>}
        {tab==="security"&&<div style={{ background:"#fff", borderRadius:20, padding:28, border:"1px solid #f1f5f9" }}>
          <h3 style={{ margin:"0 0 20px", fontSize:16, fontWeight:800, color:"#0f172a" }}>Security</h3>
          <FF label="Current Password"><Input type="password" placeholder="••••••••"/></FF>
          <FF label="New Password"><Input type="password" placeholder="••••••••"/></FF>
          <FF label="Confirm Password"><Input type="password" placeholder="••••••••"/></FF>
          <Btn icon="check">Update Password</Btn>
          <div style={{ marginTop:20, paddingTop:20, borderTop:"1px solid #f1f5f9" }}>
            <h4 style={{ margin:"0 0 12px", fontSize:13, fontWeight:700, color:"#0f172a" }}>Two-Factor Authentication</h4>
            <p style={{ fontSize:13, color:"#64748b", marginBottom:12 }}>Add an extra layer of security to your account.</p>
            <Btn variant="ghost" icon="zap">Enable 2FA</Btn>
          </div>
        </div>}
        {tab==="workspace"&&user.role==="Director"&&<div style={{ background:"#fff", borderRadius:20, padding:28, border:"1px solid #f1f5f9" }}>
          <h3 style={{ margin:"0 0 20px", fontSize:16, fontWeight:800, color:"#0f172a" }}>Workspace Settings</h3>
          <FF label="Workspace Name"><Input defaultValue="NexFlow HQ"/></FF>
          <FF label="Default Currency"><Sel><option>USD ($)</option><option>EUR (€)</option><option>GBP (£)</option></Sel></FF>
          <FF label="Fiscal Year Start"><Sel><option>January</option><option>April</option><option>July</option></Sel></FF>
          <Btn icon="check">Save Workspace</Btn>
          <div style={{ marginTop:20, paddingTop:20, borderTop:"1px solid #f1f5f9", display:"flex", flexDirection:"column", gap:10 }}>
            <h4 style={{ margin:"0 0 10px", fontSize:13, fontWeight:700, color:"#0f172a" }}>Advanced</h4>
            <Btn variant="secondary" icon="team">Manage User Roles</Btn>
            <Btn variant="secondary" icon="link">API Keys & Integrations</Btn>
            <Btn variant="danger" icon="trash">Delete Workspace</Btn>
          </div>
        </div>}
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   NOTIFICATIONS PANEL  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const NOTIF_DATA = [
  { id:1, type:"overdue",  title:"Task overdue",          body:"OAuth 2.0 endpoints is past due.",            time:"5m ago",  read:false, icon:"timer",   color:"#ef4444" },
  { id:2, type:"mention",  title:"You were mentioned",    body:"Jordan mentioned you in API Integration v3.", time:"22m ago", read:false, icon:"chat",    color:"#6366f1" },
  { id:3, type:"budget",   title:"Budget alert",          body:"Data Analytics is at 89% of budget.",         time:"1h ago",  read:false, icon:"budget",  color:"#f59e0b" },
  { id:4, type:"task",     title:"Task assigned to you",  body:"User testing round 2 assigned by Alex.",      time:"2h ago",  read:true,  icon:"task",    color:"#0ea5e9" },
  { id:5, type:"complete", title:"Project completed",     body:"Security Audit 2026 marked complete! 🎉",     time:"1d ago",  read:true,  icon:"award",   color:"#10b981" },
  { id:6, type:"sprint",   title:"Sprint starting soon",  body:"Sprint 3 for NexFlow Redesign starts today.", time:"1d ago",  read:true,  icon:"sprint",  color:"#8b5cf6" },
];

const NotificationsPanel = ({ onClose }) => {
  const [notifs, setNotifs] = useState(NOTIF_DATA);
  const unread = notifs.filter(n => !n.read).length;
  const markAll = () => setNotifs(prev => prev.map(n => ({ ...n, read:true })));
  const markOne = (id) => setNotifs(prev => prev.map(n => n.id===id ? { ...n, read:true } : n));
  return (
    <div style={{ position:"fixed", top:62, right:16, width:360, background:"#fff", borderRadius:20, boxShadow:"0 20px 60px rgba(0,0,0,.18)", border:"1px solid #f1f5f9", zIndex:500, overflow:"hidden" }}>
      <div style={{ padding:"16px 18px", borderBottom:"1px solid #f1f5f9", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <span style={{ fontSize:15, fontWeight:800, color:"#0f172a" }}>Notifications</span>
          {unread>0 && <span style={{ background:"#ef4444", color:"#fff", borderRadius:99, fontSize:11, fontWeight:700, padding:"1px 8px" }}>{unread} new</span>}
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {unread>0 && <button onClick={markAll} style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", border:"none", borderRadius:8, padding:"4px 10px", cursor:"pointer", fontWeight:700 }}>Mark all read</button>}
          <button onClick={onClose} style={{ background:"#f1f5f9", border:"none", borderRadius:9, cursor:"pointer", width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="x" size={14} color="#64748b"/></button>
        </div>
      </div>
      <div style={{ maxHeight:420, overflowY:"auto" }}>
        {notifs.map(n => (
          <div key={n.id} onClick={() => markOne(n.id)} style={{ display:"flex", gap:12, padding:"14px 18px", borderBottom:"1px solid #f8fafc", cursor:"pointer", background:n.read?"#fff":"#f8faff", transition:"background .15s" }}
            onMouseEnter={e => e.currentTarget.style.background="#f1f5f9"}
            onMouseLeave={e => e.currentTarget.style.background=n.read?"#fff":"#f8faff"}
          >
            <div style={{ width:36, height:36, borderRadius:11, background:n.color+"18", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <Icon name={n.icon} size={16} color={n.color}/>
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <span style={{ fontSize:13, fontWeight:700, color:"#0f172a" }}>{n.title}</span>
                {!n.read && <span style={{ width:8, height:8, borderRadius:"50%", background:"#6366f1", flexShrink:0, marginTop:4 }}/>}
              </div>
              <div style={{ fontSize:12, color:"#64748b", marginTop:2, lineHeight:1.4 }}>{n.body}</div>
              <div style={{ fontSize:11, color:"#94a3b8", marginTop:4 }}>{n.time}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding:"12px 18px", borderTop:"1px solid #f1f5f9", textAlign:"center" }}>
        <button style={{ fontSize:12, color:"#6366f1", fontWeight:700, background:"none", border:"none", cursor:"pointer" }}>View all notifications →</button>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   GLOBAL SEARCH OVERLAY  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const SearchOverlay = ({ projects, tasks, users, onClose, onViewProject }) => {
  const [q, setQ] = useState("");
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const matchProjects = q.length>1 ? projects.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(q.toLowerCase())) ||
    p.category.toLowerCase().includes(q.toLowerCase())
  ) : [];
  const matchTasks = q.length>1 ? tasks.filter(t =>
    t.title.toLowerCase().includes(q.toLowerCase())
  ) : [];
  const matchUsers = q.length>1 ? users.filter(u =>
    u.name.toLowerCase().includes(q.toLowerCase()) || u.role.toLowerCase().includes(q.toLowerCase())
  ) : [];

  const hasResults = matchProjects.length + matchTasks.length + matchUsers.length > 0;

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", zIndex:1000, display:"flex", alignItems:"flex-start", justifyContent:"center", paddingTop:80, backdropFilter:"blur(3px)" }} onClick={onClose}>
      <div style={{ width:"100%", maxWidth:580, background:"#fff", borderRadius:20, boxShadow:"0 32px 80px rgba(0,0,0,.25)", overflow:"hidden" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 20px", borderBottom:"1px solid #f1f5f9" }}>
          <Icon name="search" size={18} color="#94a3b8"/>
          <input ref={inputRef} value={q} onChange={e=>setQ(e.target.value)} placeholder="Search projects, tasks, people…" style={{ flex:1, border:"none", outline:"none", fontSize:16, color:"#0f172a", fontFamily:"'Plus Jakarta Sans',sans-serif", background:"transparent" }}/>
          <kbd style={{ fontSize:11, color:"#94a3b8", background:"#f1f5f9", padding:"2px 6px", borderRadius:5, fontFamily:"monospace" }}>ESC</kbd>
        </div>
        {q.length<2 && (
          <div style={{ padding:"20px 20px", color:"#94a3b8", fontSize:13, textAlign:"center" }}>
            <Icon name="search" size={32} color="#e2e8f0"/><br/>
            <span style={{ marginTop:8, display:"block" }}>Type at least 2 characters to search</span>
            <div style={{ display:"flex", gap:8, justifyContent:"center", marginTop:14, flexWrap:"wrap" }}>
              {["API","Design","Mobile","Security"].map(s=>(
                <button key={s} onClick={()=>setQ(s)} style={{ fontSize:12, color:"#6366f1", background:"#eef2ff", border:"none", borderRadius:99, padding:"4px 12px", cursor:"pointer", fontWeight:600 }}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {q.length>=2 && !hasResults && (
          <div style={{ padding:"32px 20px", textAlign:"center", color:"#94a3b8", fontSize:13 }}>No results for "<b style={{ color:"#374151" }}>{q}</b>"</div>
        )}
        <div style={{ maxHeight:420, overflowY:"auto" }}>
          {matchProjects.length>0 && (
            <div>
              <div style={{ padding:"10px 20px 6px", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".5px" }}>Projects</div>
              {matchProjects.map(p => {
                const st = STATUS_CFG[p.status];
                return (
                  <div key={p.id} onClick={()=>{ onViewProject(p); onClose(); }} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 20px", cursor:"pointer", transition:"background .12s" }}
                    onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                  >
                    <div style={{ width:36, height:36, borderRadius:10, background:"#eef2ff", display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="folder" size={16} color="#6366f1"/></div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14, fontWeight:700, color:"#0f172a" }}>{p.name}</div>
                      <div style={{ fontSize:11, color:"#94a3b8" }}>{p.category} · {p.progress}% complete</div>
                    </div>
                    <Badge cfg={st}/>
                  </div>
                );
              })}
            </div>
          )}
          {matchTasks.length>0 && (
            <div>
              <div style={{ padding:"10px 20px 6px", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".5px" }}>Tasks</div>
              {matchTasks.map(t => {
                const ts = TASK_STATUS[t.status];
                return (
                  <div key={t.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 20px" }}>
                    <div style={{ width:36, height:36, borderRadius:10, background:"#f0fdf4", display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="task" size={16} color="#10b981"/></div>
                    <div style={{ flex:1 }}><div style={{ fontSize:14, fontWeight:700, color:"#0f172a" }}>{t.title}</div><div style={{ fontSize:11, color:"#94a3b8" }}>Due {t.due}</div></div>
                    <Badge cfg={ts}/>
                  </div>
                );
              })}
            </div>
          )}
          {matchUsers.length>0 && (
            <div>
              <div style={{ padding:"10px 20px 6px", fontSize:11, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".5px" }}>People</div>
              {matchUsers.map(u => (
                <div key={u.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 20px" }}>
                  <Avatar user={u} size={36}/>
                  <div><div style={{ fontSize:14, fontWeight:700, color:"#0f172a" }}>{u.name}</div><div style={{ fontSize:11, color:"#94a3b8" }}>{u.role} · {u.dept}</div></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   ONBOARDING TOUR  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const TOUR_STEPS = [
  { title:"Welcome to NexFlow! 🎉", body:"This is your project management command center. Let's take a 30-second tour to show you around.", icon:"activity" },
  { title:"📊 Dashboard", body:"Your dashboard shows key stats, pinned projects, team activity, and announcements at a glance.", icon:"dashboard" },
  { title:"📁 Projects", body:"Create and manage all projects. Use grid or list view, filter by status, and drill into any project for a Kanban board.", icon:"folder" },
  { title:"✅ Tasks & Sprints", body:"Track individual tasks and organize them into 2-week sprints. Use the Kanban board to visualize workflow.", icon:"task" },
  { title:"⏱ Time Tracker", body:"Log hours with the built-in stopwatch or add entries manually. See time breakdowns by project and person.", icon:"clock" },
  { title:"⚠️ Risks & Invoices", body:"Directors can track project risks and manage client invoices with payment status. Never miss a billing deadline.", icon:"risk" },
  { title:"🎯 OKR Goals", body:"Set company objectives with measurable key results. Drag sliders to update progress in real time.", icon:"goal" },
  { title:"You're all set! 🚀", body:"Explore at your own pace. Use the sidebar to navigate between all 15 sections. Good luck!", icon:"award" },
];

const OnboardingTour = ({ onFinish }) => {
  const [step, setStep] = useState(0);
  const current = TOUR_STEPS[step];
  const isLast = step === TOUR_STEPS.length - 1;
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:3000, display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(4px)" }}>
      <div style={{ background:"#fff", borderRadius:24, padding:36, maxWidth:460, width:"100%", boxShadow:"0 32px 80px rgba(0,0,0,.25)", textAlign:"center" }}>
        <div style={{ width:64, height:64, borderRadius:20, background:"linear-gradient(135deg,#6366f1,#818cf8)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px", boxShadow:"0 8px 24px rgba(99,102,241,.35)" }}>
          <Icon name={current.icon} size={28} color="#fff"/>
        </div>
        <h2 style={{ margin:"0 0 10px", fontSize:20, fontWeight:900, color:"#0f172a", letterSpacing:"-0.5px" }}>{current.title}</h2>
        <p style={{ margin:"0 0 28px", color:"#64748b", fontSize:14, lineHeight:1.65 }}>{current.body}</p>
        {/* Progress dots */}
        <div style={{ display:"flex", justifyContent:"center", gap:6, marginBottom:24 }}>
          {TOUR_STEPS.map((_, i) => (
            <div key={i} onClick={()=>setStep(i)} style={{ width: i===step?24:8, height:8, borderRadius:99, background:i===step?"#6366f1":i<step?"#a5b4fc":"#e2e8f0", transition:"all .3s", cursor:"pointer" }}/>
          ))}
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
          {step>0 && <Btn variant="secondary" onClick={()=>setStep(s=>s-1)}>← Back</Btn>}
          <Btn onClick={isLast ? onFinish : ()=>setStep(s=>s+1)}>{isLast?"Start Exploring 🚀":"Next →"}</Btn>
          {!isLast && <button onClick={onFinish} style={{ background:"none", border:"none", cursor:"pointer", color:"#94a3b8", fontSize:12, fontFamily:"'Plus Jakarta Sans',sans-serif", textDecoration:"underline" }}>Skip tour</button>}
        </div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════
   STICKY NOTES WIDGET  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const StickyNotes = () => {
  const COLORS = ["#fef9c3","#dcfce7","#dbeafe","#fce7f3","#f3e8ff"];
  const [notes, setNotes] = useState([
    { id:1, text:"Review API spec before Thursday standup", color:"#fef9c3", x:20, y:20 },
    { id:2, text:"Ask Jordan about mobile timeline", color:"#dcfce7", x:220, y:30 },
  ]);
  const [show, setShow] = useState(false);
  const addNote = () => setNotes(prev=>[...prev,{ id:uid(), text:"New note…", color:COLORS[Math.floor(Math.random()*COLORS.length)], x:30+Math.random()*100, y:30+Math.random()*60 }]);
  const updateNote = (id, text) => setNotes(prev=>prev.map(n=>n.id===id?{...n,text}:n));
  const deleteNote = (id) => setNotes(prev=>prev.filter(n=>n.id!==id));
  return (
    <>
      <button onClick={()=>setShow(!show)} title="Sticky Notes" style={{ position:"fixed", bottom:24, right:24, width:50, height:50, borderRadius:"50%", background:"linear-gradient(135deg,#f59e0b,#fbbf24)", border:"none", cursor:"pointer", boxShadow:"0 4px 16px rgba(245,158,11,.4)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, fontSize:22 }}>📝</button>
      {show && (
        <div style={{ position:"fixed", bottom:86, right:16, width:420, background:"#fff", borderRadius:20, boxShadow:"0 20px 60px rgba(0,0,0,.18)", border:"1px solid #f1f5f9", zIndex:200, overflow:"hidden" }}>
          <div style={{ padding:"14px 18px", borderBottom:"1px solid #f1f5f9", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:14, fontWeight:800, color:"#0f172a" }}>📝 Sticky Notes</span>
            <div style={{ display:"flex", gap:8 }}>
              <Btn small icon="plus" onClick={addNote}>Add</Btn>
              <button onClick={()=>setShow(false)} style={{ background:"#f1f5f9", border:"none", borderRadius:9, cursor:"pointer", width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center" }}><Icon name="x" size={14} color="#64748b"/></button>
            </div>
          </div>
          <div style={{ padding:14, display:"flex", flexWrap:"wrap", gap:10, maxHeight:300, overflowY:"auto" }}>
            {notes.map(n=>(
              <div key={n.id} style={{ background:n.color, borderRadius:12, padding:12, width:"calc(50% - 5px)", boxSizing:"border-box", boxShadow:"0 2px 8px rgba(0,0,0,.08)", position:"relative" }}>
                <textarea value={n.text} onChange={e=>updateNote(n.id,e.target.value)} style={{ width:"100%", background:"transparent", border:"none", outline:"none", resize:"none", fontSize:12, color:"#374151", fontFamily:"'Plus Jakarta Sans',sans-serif", lineHeight:1.5, minHeight:60 }}/>
                <button onClick={()=>deleteNote(n.id)} style={{ position:"absolute", top:6, right:6, background:"rgba(0,0,0,.1)", border:"none", borderRadius:6, cursor:"pointer", width:20, height:20, display:"flex", alignItems:"center", justifyContent:"center", opacity:.6 }}><Icon name="x" size={10} color="#374151"/></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

/* ════════════════════════════════════════════════════════
   KEYBOARD SHORTCUTS MODAL  ← NEW FEATURE
════════════════════════════════════════════════════════ */
const ShortcutsModal = ({ onClose }) => {
  const shortcuts = [
    ["Ctrl + K", "Open global search"],
    ["Ctrl + N", "New project"],
    ["Ctrl + /", "Show keyboard shortcuts"],
    ["G + D",    "Go to Dashboard"],
    ["G + P",    "Go to Projects"],
    ["G + T",    "Go to Tasks"],
    ["G + C",    "Go to Calendar"],
    ["G + R",    "Go to Reports"],
    ["Esc",      "Close modal / overlay"],
  ];
  return (
    <Modal title="⌨️ Keyboard Shortcuts" onClose={onClose} width={440}>
      <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
        {shortcuts.map(([key, desc]) => (
          <div key={key} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", borderRadius:10, background:"#f8fafc" }}>
            <span style={{ fontSize:13, color:"#374151" }}>{desc}</span>
            <kbd style={{ fontSize:11, color:"#6366f1", background:"#eef2ff", padding:"3px 10px", borderRadius:7, fontFamily:"monospace", fontWeight:700, border:"1px solid #c7d2fe" }}>{key}</kbd>
          </div>
        ))}
      </div>
      <p style={{ fontSize:11, color:"#94a3b8", marginTop:14, textAlign:"center" }}>More shortcuts coming soon</p>
    </Modal>
  );
};

/* ════════════════════════════════════════════════════════
   ENHANCED TOPBAR (with notifications + search button)
════════════════════════════════════════════════════════ */
const EnhancedTopBar = ({ title, subtitle, user, onToggle, onOpenSearch, onOpenNotifs, showNotifDot, onOpenShortcuts }) => (
  <div style={{ background:"#fff", borderBottom:"1px solid #f1f5f9", padding:"0 24px", height:62, display:"flex", alignItems:"center", gap:14, position:"sticky", top:0, zIndex:50, boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
    <button onClick={onToggle} style={{ background:"none", border:"none", cursor:"pointer", color:"#94a3b8", padding:6, borderRadius:8, display:"flex" }}><Icon name="menu" size={19}/></button>
    <div style={{ flex:1 }}><h1 style={{ margin:0, fontSize:17, fontWeight:800, color:"#0f172a", letterSpacing:"-0.5px" }}>{title}</h1>{subtitle&&<p style={{ margin:0, fontSize:11, color:"#94a3b8" }}>{subtitle}</p>}</div>
    {/* Search trigger */}
    <button onClick={onOpenSearch} style={{ display:"flex", alignItems:"center", gap:8, background:"#f8fafc", border:"1.5px solid #e2e8f0", borderRadius:12, padding:"8px 14px", cursor:"pointer", transition:"all .2s", width:210 }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="#6366f1";e.currentTarget.style.background="#fafbff";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor="#e2e8f0";e.currentTarget.style.background="#f8fafc";}}
    >
      <Icon name="search" size={14} color="#94a3b8"/>
      <span style={{ fontSize:13, color:"#94a3b8", flex:1, textAlign:"left", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>Search…</span>
      <kbd style={{ fontSize:10, color:"#94a3b8", background:"#e2e8f0", padding:"1px 5px", borderRadius:4, fontFamily:"monospace" }}>⌘K</kbd>
    </button>
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      {/* Shortcuts */}
      <button onClick={onOpenShortcuts} title="Keyboard shortcuts" style={{ background:"#f8fafc", border:"1.5px solid #e2e8f0", borderRadius:11, padding:8, cursor:"pointer", display:"flex" }}>
        <Icon name="zap" size={16} color="#64748b"/>
      </button>
      {/* Notifications */}
      <button onClick={onOpenNotifs} style={{ background:"#f8fafc", border:"1.5px solid #e2e8f0", borderRadius:11, padding:8, cursor:"pointer", display:"flex", position:"relative" }}>
        <Icon name="bell" size={16} color="#64748b"/>
        {showNotifDot && <span style={{ position:"absolute", top:5, right:5, width:7, height:7, borderRadius:"50%", background:"#ef4444", border:"2px solid #fff" }}/>}
      </button>
      <Avatar user={user} size={34}/>
    </div>
  </div>
);

/* ════════════════════════════════════════════════════════
   ROOT APP
════════════════════════════════════════════════════════ */
export default function App() {
  const [authUser,    setAuthUser]    = useState(null);
  const [tab,         setTab]         = useState("dashboard");
  const [collapsed,   setCollapsed]   = useState(false);
  const [projects,    setProjects]    = useState(INITIAL_PROJECTS);
  const [tasks,       setTasks]       = useState(INITIAL_TASKS);
  const [sprints,     setSprints]     = useState(INITIAL_SPRINTS);
  const [timelog,     setTimelog]     = useState(INITIAL_TIMELOG);
  const [risks,       setRisks]       = useState(INITIAL_RISKS);
  const [invoices,    setInvoices]    = useState(INITIAL_INVOICES);
  const [announcements,setAnnouncements]=useState(INITIAL_ANNOUNCEMENTS);
  const [selectedProject,setSelectedProject]=useState(null);

  /* NEW STATE */
  const [showSearch,    setShowSearch]    = useState(false);
  const [showNotifs,    setShowNotifs]    = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showTour,      setShowTour]      = useState(false);

  /* Load / persist session */
  useEffect(()=>{
    try { const s=sessionStorage.getItem("nf_user"); if(s)setAuthUser(JSON.parse(s)); } catch{}
  },[]);

  const login = (u) => {
    try { sessionStorage.setItem("nf_user", JSON.stringify(u)); } catch{}
    setAuthUser(u);
    try { const toured=sessionStorage.getItem("nf_toured"); if(!toured)setShowTour(true); } catch{}
  };
  const logout = () => {
    try { sessionStorage.removeItem("nf_user"); } catch{}
    setAuthUser(null); setSelectedProject(null);
  };
  const finishTour = () => {
    setShowTour(false);
    try { sessionStorage.setItem("nf_toured","1"); } catch{}
  };
  const setActiveTab = useCallback((t) => { setTab(t); setSelectedProject(null); },[]);

  /* Keyboard shortcuts */
  useEffect(()=>{
    const handler = (e) => {
      if((e.ctrlKey||e.metaKey) && e.key==="k"){ e.preventDefault(); setShowSearch(true); }
      if((e.ctrlKey||e.metaKey) && e.key==="/"){ e.preventDefault(); setShowShortcuts(true); }
      if(e.key==="Escape"){ setShowSearch(false); setShowNotifs(false); setShowShortcuts(false); }
      if(e.key==="g"){ /* handled via next keypress — simplified */ }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  },[]);

  if(!authUser) return <LoginPage onLogin={login}/>;

  const TITLES={
    dashboard:["Dashboard",      `Welcome back, ${authUser.name}`],
    projects: ["Projects",       "All your projects"],
    tasks:    ["My Tasks",       "Track your work"],
    sprints:  ["Sprint Board",   "Agile sprints"],
    gantt:    ["Gantt Chart",    "Visual timeline"],
    team:     ["Team",           "Workspace members"],
    calendar: ["Calendar",       "Deadlines & milestones"],
    timelog:  ["Time Tracker",   "Log & track hours"],
    risks:    ["Risk Register",  "Monitor project risks"],
    invoices: ["Invoices",       "Billing & payments"],
    reports:  ["Reports",        "Performance analytics"],
    files:    ["Files",          "Shared assets"],
    chat:     ["Messages",       "Team chat"],
    goals:    ["OKR / Goals",    "Objectives & Key Results"],
    settings: ["Settings",       "Account preferences"],
  };
  const [title, subtitle] = TITLES[tab] || ["NexFlow",""];
  const shared = { projects, setProjects, tasks, setTasks, users:USERS_DB, user:authUser };

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#f8fafc", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>

      {/* Onboarding Tour */}
      {showTour && <OnboardingTour onFinish={finishTour}/>}

      {/* Global Search */}
      {showSearch && <SearchOverlay projects={projects} tasks={tasks} users={USERS_DB} onClose={()=>setShowSearch(false)} onViewProject={(p)=>{ setSelectedProject(p); setTab("projects"); }}/>}

      {/* Notifications Panel */}
      {showNotifs && <><div style={{ position:"fixed", inset:0, zIndex:499 }} onClick={()=>setShowNotifs(false)}/><NotificationsPanel onClose={()=>setShowNotifs(false)}/></>}

      {/* Keyboard Shortcuts */}
      {showShortcuts && <ShortcutsModal onClose={()=>setShowShortcuts(false)}/>}

      {/* Sidebar */}
      <Sidebar active={tab} setActive={setActiveTab} user={authUser} onLogout={logout} collapsed={collapsed} setCollapsed={setCollapsed}/>

      {/* Main content */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>
        <EnhancedTopBar
          title={selectedProject ? selectedProject.name : title}
          subtitle={selectedProject ? "Project Detail" : subtitle}
          user={authUser}
          onToggle={()=>setCollapsed(!collapsed)}
          onOpenSearch={()=>setShowSearch(true)}
          onOpenNotifs={()=>setShowNotifs(s=>!s)}
          showNotifDot={true}
          onOpenShortcuts={()=>setShowShortcuts(true)}
        />

        <div style={{ flex:1, overflowY:"auto" }}>
          {selectedProject
            ? <ProjectDetail project={selectedProject} allTasks={tasks} users={USERS_DB} user={authUser} onBack={()=>setSelectedProject(null)} setProjects={setProjects} setTasks={setTasks}/>
            : <>
                {tab==="dashboard" && <Dashboard {...shared} announcements={announcements} setAnnouncements={setAnnouncements} activityLog={ACTIVITY_LOG} onNewProject={()=>setActiveTab("projects")}/>}
                {tab==="projects"  && <ProjectsPage {...shared} onView={setSelectedProject}/>}
                {tab==="tasks"     && <TasksPage tasks={tasks} setTasks={setTasks} projects={projects} users={USERS_DB} user={authUser}/>}
                {tab==="sprints"   && <SprintsPage sprints={sprints} setSprints={setSprints} projects={projects} tasks={tasks} user={authUser}/>}
                {tab==="gantt"     && <GanttPage projects={projects}/>}
                {tab==="team"      && <TeamPage users={USERS_DB} projects={projects} tasks={tasks}/>}
                {tab==="calendar"  && <CalendarPage projects={projects} tasks={tasks}/>}
                {tab==="timelog"   && <TimeTrackerPage timelog={timelog} setTimelog={setTimelog} tasks={tasks} projects={projects} users={USERS_DB} user={authUser}/>}
                {tab==="risks"     && <RisksPage risks={risks} setRisks={setRisks} projects={projects} user={authUser}/>}
                {tab==="invoices"  && <InvoicesPage invoices={invoices} setInvoices={setInvoices} projects={projects} user={authUser}/>}
                {tab==="reports"   && <ReportsPage projects={projects} tasks={tasks} users={USERS_DB}/>}
                {tab==="files"     && <FilesPage/>}
                {tab==="chat"      && <ChatPage users={USERS_DB} user={authUser}/>}
                {tab==="goals"     && <GoalsPage user={authUser}/>}
                {tab==="settings"  && <SettingsPage user={authUser}/>}
              </>
          }
        </div>
      </div>

      {/* Floating Sticky Notes */}
      <StickyNotes/>
    </div>
  );
}
