import {useState} from 'react';
import {Search,ArrowRight,BookOpen,ChevronRight,Check,Play,Languages} from 'lucide-react';
import {modules,summaries,topicById} from '../data/course-content.js';
import {questions} from '../data/questions.js';
import {recall} from '../data/recall.js';
import {useStudy} from '../lib/study.js';
import {toggle} from '../lib/progress.js';
import {Head,Source,Tile,tones,icons,Arabic,Done} from './Shared.jsx';
export function TipSwitch(){
  const {setting,p}=useStudy();
  return <button className={'secondary sm '+(p.settings.arabic?'active':'')} aria-pressed={!!p.settings.arabic} onClick={()=>setting({arabic:!p.settings.arabic})}><Languages size={17}/> بالمصري</button>;
}
export default function SummariesPage(){
  const {p,patch,lecture:n,setLecture,start,go}=useStudy(), r=recall[n-1],m=modules[n-1];
  const [search,setSearch]=useState('');
  const text=search.toLowerCase().trim();
  const hits=summaries.filter(t=>(t.title+' '+t.summary+' '+modules.find(x=>x.id===t.moduleId).title).toLowerCase().includes(text));
  const choose=number=>{setLecture(number);setSearch('');window.scrollTo(0,0)};
  const pool=questions.filter(q=>q.moduleId===m.id);
  const read=p.read.includes(m.id);
  return <>
    <Head title="Lectures" sub={p.read.length+' of 10 read · '+summaries.length+' topics'}><TipSwitch/></Head>
    <div className="explorer">
      <aside className="card lesson-nav">
        <label className="search"><Search size={17}/><input type="search" value={search} aria-label="Search notes" placeholder="Search notes" onChange={e=>setSearch(e.target.value)}/></label>
        <nav aria-label="Lectures">{modules.map((x,i)=><button key={x.id} className={m.id===x.id&&!text?'active':''} onClick={()=>choose(i+1)}>
          <span>{x.number}</span>{x.shortTitle}{p.read.includes(x.id)&&<Check size={15}/>}
        </button>)}</nav>
        <select className="mobile-only" aria-label="Choose lecture" value={n} onChange={e=>choose(+e.target.value)}>{modules.map((x,i)=><option key={x.id} value={i+1}>{x.number} · {x.shortTitle}</option>)}</select>
      </aside>
      <div className="flow">
        {!text?<article className="card pad lesson" key={n}>
          <div className="row between"><span className="eyebrow">Lecture {m.number}</span><button className="link" onClick={()=>patch({read:toggle(p.read,m.id)})}><Done done={read}/>{read?'Read':'Mark as read'}</button></div>
          <h2>{m.title}</h2>
          <div className="key-take"><strong>{r.title}</strong><p>{r.answer}</p><Source n={n} page={r.page}/><Arabic n={n}/></div>
          {m.topics.map(id=><Topic key={id} t={topicById[id]}/>)}
          <section className="case-block"><div className="eyebrow">Apply it</div><h3>{r.scenario}</h3><details><summary>Read the worked example</summary><p>{r.solution}</p><Source n={n} page={r.casePage}/></details></section>
          <div className="misconception"><b>True or false?</b><p>{r.statement}</p><details><summary>Check the reasoning</summary><p><b>{r.truth?'True. ':'False. '}</b>{r.reason}</p><Source n={n} page={r.tfPage}/></details></div>
          <div className="row between wrap">
            <button className="primary" onClick={()=>start(pool,m.shortTitle,{count:10})}>Practice this lecture <ArrowRight size={17}/></button>
            <button className="link" onClick={()=>{if(!read)patch({read:[...p.read,m.id]});if(n<10)choose(n+1);else go('night')}}>{n<10?'Read & next':'Finish & review'}<ChevronRight size={17}/></button>
          </div>
        </article>:<section className="card pad lesson"><h2>{hits.length} matching topics</h2>{!hits.length&&<p>Try a term like consent, oversight or audit.</p>}{hits.map(t=><div key={t.id}><button className="link" onClick={()=>choose(Number(t.moduleId.split('-')[1]))}>Open Lecture {t.moduleId.split('-')[1]}<ChevronRight size={15}/></button><Topic t={t}/></div>)}</section>}
      </div>
    </div>
  </>
}
function Topic({t}){
  const {go}=useStudy();
  const pages=t.sources.map(x=>x.page);
  const n=Number(t.moduleId.split('-')[1]);
  return <section className="topic"><h3>{t.title}</h3><p>{t.summary}</p>
    <div className="row between wrap"><Source n={n} page={pages[0]} label={'L'+n+' · PDF pp. '+pages.join(', ')}/><button className="link" onClick={()=>go('practice',{lecture:t.moduleId,topic:t.id})}>Practice topic <ArrowRight size={15}/></button></div>
  </section>
}