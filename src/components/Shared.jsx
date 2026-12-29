import {useEffect,useRef} from 'react';
import {Scale,Globe2,CodeXml,BrainCircuit,Bot,ShieldCheck,ScanEye,Database,ChartNoAxesCombined,Network,Bookmark,Check,FileText,X,ChevronRight} from 'lucide-react';
import {modules} from '../data/course-content.js';
import {recall} from '../data/recall.js';
import {useStudy} from '../lib/study.js';
import {toggle} from '../lib/progress.js';

export const icons=[Scale,Globe2,CodeXml,BrainCircuit,Bot,ShieldCheck,ScanEye,Database,ChartNoAxesCombined,Network];
export const tones=['mint','blue','apricot','violet','rose','blue','mint','apricot','violet','rose'];
export const num=n=>String(n).padStart(2,'0');
export function Tile({icon:Icon,tone='mint',size=21}){
  return <span className={'tile '+tone}><Icon size={size}/></span>;
}
export function Mark({q}){
  const {p,patch}=useStudy(), marked=p.bookmarks.includes(q.id);
  return <button className={'icon-btn '+(marked?'is-marked':'')} aria-label={marked?'Remove bookmark':'Bookmark question'} aria-pressed={marked} title={marked?'Remove bookmark':'Bookmark question'} onClick={()=>patch({bookmarks:toggle(p.bookmarks,q.id)})}><Bookmark size={19} fill={marked?'currentColor':'none'}/></button>;
}
export function Arabic({n,always=false}){
  const {p}=useStudy();
  return (always||p.settings.arabic)?<div lang="ar-EG" dir="rtl" className="arabic">{recall[n-1].ar}</div>:null;
}
export function Source({n,page,label,related=false}){
  const key='L'+n;
  const props={className:'citation',title:modules[n-1].pdf};
  const inside=<><FileText size={14}/>{label||((related?'Related · ':'')+'Lecture '+n+' · PDF p. '+page)}</>;
  if(!window.coursePDFs?.[key])return <span {...props}>{inside}</span>;
  return <button {...props} onClick={()=>{
    const bytes=Uint8Array.from(atob(window.coursePDFs[key]),x=>x.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    window.open(url+'#page='+parseInt(page),'_blank','noopener');
    setTimeout(()=>URL.revokeObjectURL(url),120000);
  }}>{inside}</button>;
}
export function Refs({q}){
  return <div className="row wrap refs">{q.ref&&<span>{q.ref}</span>}<Source n={q.n} page={q.source.page} related={q.unverified}/></div>
}
export function Dialog({title,children,close}){
  const ref=useRef();
  useEffect(()=>{const el=ref.current;el.showModal();return ()=>el.close()},[]);
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialog-box"><div className="row between"><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={close}><X/></button></div>{children}</div>
  </dialog>;
}
export function Head({title,sub,children}){
  return <div className="page-head"><div><h1>{title}</h1>{sub&&<p>{sub}</p>}</div>{children}</div>
}
export function BlockTitle({title,link,onClick}){
  return <div className="row between block-title"><h2>{title}</h2>{link&&<button className="link" onClick={onClick}>{link}<ChevronRight size={16}/></button>}</div>
}
export function CheckRow({label,checked,change}){
  return <label className="switch-row"><span>{label}</span><input type="checkbox" role="switch" checked={!!checked} onChange={e=>change(e.target.checked)}/></label>;
}
export function Done({done}){return <span className={'check-circle '+(done?'checked':'')}>{done&&<Check size={15}/>}</span>}
