import {useState} from 'react';
import {Search,SlidersHorizontal,ArrowRight,Timer,Archive,ChevronRight,History,RotateCcw,Check} from 'lucide-react';
import {modules,summaries,topicById} from '../data/course-content.js';
import {questions,types,sources,pastPaper,coursePool} from '../data/questions.js';
import {useStudy,uniqueVariants,fromIDs} from '../lib/study.js';
import {toggle} from '../lib/progress.js';
import {Head,Mark,CheckRow,Tile,BlockTitle} from './Shared.jsx';
import {formatDate,SelectField} from './ui.jsx';

function Pick({label,value,change,entries,all='All'}){
  return <SelectField id={'filter-'+label.replace(/\s/g,'-')} label={label} value={value||''} onChange={change} options={[{value:'',label:all},...Object.entries(entries).map(([value,label])=>({value,label}))]}/>;
}
const groupNames=Object.fromEntries(Object.entries(sources).filter(([k])=>k!=='paper'));
const levels={Easy:'Easy',Medium:'Medium',Hard:'Hard'};
export function HistoryRows({records}){
  const {showResult,start}=useStudy();
  return <div className="history">{records.map(r=><button key={r.id} onClick={()=>r.answers?showResult(r):start(fromIDs(r.questionIds),'Retry · '+r.topicName)} disabled={!r.questionIds.length}>
    <Tile icon={r.kind==='paper'?Archive:History} tone="blue" size={18}/><span className="grow"><strong>{r.topicName}</strong><small>{formatDate(r.completedAt)} · {r.answers?'Review answers':'Retry original set'}</small></span><b>{r.score} / {r.total}</b><ChevronRight size={17}/>
  </button>)}</div>;
}
function ExamBuilder({archive}){
  const {p,start,stats}=useStudy();
  const [minutes,setMinutes]=useState(archive?90:30), [count,setCount]=useState(20),[selected,setSelected]=useState(modules.map(m=>m.id));
  const [type,setType]=useState(''), [level,setLevel]=useState(''), [source,setSource]=useState('');
  const pool=archive?pastPaper:coursePool(questions).filter(q=>selected.includes(q.moduleId)&&(!type||type===q.type)&&(!level||level===q.difficulty)&&(!source||source===q.group||(source==='check'&&q.check)));
  const total=archive?80:uniqueVariants(pool).length;
  const size=archive?80:Math.min(total,Number(count));
  const valid=size>0&&Number.isInteger(size)&&Number.isInteger(+minutes)&&+minutes>0&&+minutes<=300;
  const graded=pastPaper.filter(q=>!q.unverified).length;
  const history=archive?p.paperHistory:p.sessions.filter(s=>s.kind==='mock');
  return <>
    <Head title={archive?'Past paper':'Mock exams'} sub={archive?'Archived reference · Separate syllabus':'Timed practice using this year’s HU2100 material.'}/>
    <div className="columns">
      <section className="card pad flow">
        <div className="row"><Tile icon={archive?Archive:Timer} tone={archive?'apricot':'blue'}/><h2>{archive?'Last year’s paper · Model B':'Build a mock exam'}</h2></div>
        {archive?<><p>You shared this as last year’s final. The photographed header reads “Midterm Exam (Model B)”. Some topics have changed. This paper stays separate from course practice, mastery and recommendations.</p>
          <div className="split-cards"><div><small>Section 1 · Q1–60</small><h3>60 multiple choice</h3><p>30 marks on paper</p></div><div><small>Section 2 · Q61–80</small><h3>20 true / false</h3><p>10 marks on paper</p></div></div>
          <div className="notice">Only {graded} answers are supported by the current lectures. The other {80-graded} remain ungraded. Handwritten selections are shown for reference after submission. The printed instructions give conflicting totals.</div></>:<>
          <div className="row between"><h3>Lecture coverage</h3><button className="link" onClick={()=>setSelected(selected.length===10?[]:modules.map(m=>m.id))}>{selected.length===10?'Clear all':'Select all'}</button></div>
          <div className="selection">{modules.map(m=><button key={m.id} aria-pressed={selected.includes(m.id)} onClick={()=>setSelected(toggle(selected,m.id))}><span>{m.number}</span>{m.shortTitle}{selected.includes(m.id)&&<Check size={15}/>}</button>)}</div>
          <div className="fields three"><Pick label="Question type" value={type} change={setType} entries={{mcq:types.mcq,tf:types.tf}} all="Mixed"/><Pick label="Difficulty" value={level} change={setLevel} entries={levels}/><Pick label="Source" value={source} change={setSource} entries={groupNames}/></div></>}
        <div className="fields">
          {!archive&&<label className="field">Questions · {total} available<input type="number" min={1} max={total||1} value={count} onChange={e=>setCount(e.target.value)}/></label>}
          <label className="field">Minutes · your choice<input type="number" min="1" max="300" value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>
        </div>
        {!valid&&<p className="notice">Select available questions and a whole number of minutes from 1 to 300.</p>}
        <button className="primary wide" disabled={!valid} onClick={()=>start(pool,archive?'Model B · Past paper':'Timed mock',{kind:archive?'paper':'mock',count:size,minutes:+minutes})}>{archive?'Start past paper':'Start mock exam'} · {size||0} questions <ArrowRight size={18}/></button>
      </section>
      <aside className="flow"><div className="card pad flow"><h2>Before you start</h2>
        <p>The timer keeps running if you close this tab. Reopen on the same device to continue. At zero, saved answers are submitted automatically.</p>
        <p>Change answers and flag questions until submission. Solutions stay hidden until the end. Each scored item is worth one point. Blanks score zero.</p>
        {!archive&&<p>Mocks use multiple choice and true / false. Written and scenario answers are self-checked in practice. Similar question variants are sampled once.</p>}
      </div>
      <section className="card pad"><BlockTitle title={archive?'Archive history':'Recent mocks'}/>{history.length?<HistoryRows records={history.slice(0,5)}/>:<p>Your first result will appear here.</p>}</section></aside>
    </div>
  </>;
}
function Bank(){
  const {p,setting,stats,start,filters:f,setFilters}=useStudy();
  const [limit,setLimit]=useState(20);
  const change=changes=>{setFilters({...f,...changes});setLimit(20)};
  const shuffle=p.settings.shuffle??true, choices=p.settings.choices??true;
  const pool=questions.filter(q=>(!f.lecture||q.moduleId===f.lecture)&&(!f.topic||q.topic===f.topic)&&(!f.type||q.type===f.type)&&
    (!f.source||q.group===f.source||(f.source==='check'&&q.check))&&(!f.level||q.difficulty===f.level)&&
    (!f.status||(f.status==='new'?!stats.latest.has(q.id):f.status==='missed'?stats.missed.includes(q.id):f.status==='weak'?stats.weak.some(t=>t.id===q.topic):p.bookmarks.includes(q.id)))&&
    (!f.search||[q.prompt,topicById[q.topic].title,q.ref,...q.choices.map(c=>c.text)].join(' ').toLowerCase().includes(f.search.trim().toLowerCase())));
  if(f.source==='check')pool.sort((a,b)=>a.check-b.check);
  const count=Math.max(0,Math.min(pool.length,Math.floor(+(f.count??10))));
  const topics=summaries.filter(t=>!f.lecture||t.moduleId===f.lecture);
  return <>
    <Head title="Question bank" sub={questions.length+' questions across 10 lectures. Check each answer as you go.'}/>
    <div className="bank-layout">
      <section className="card pad">
        <label className="search"><Search size={18}/><input id="bank-search" type="search" value={f.search||''} placeholder="Search questions, topics or sheet numbers" aria-label="Search questions" onChange={e=>change({search:e.target.value})}/><kbd>Ctrl K</kbd></label>
        <div className="fields three filters">
          <Pick label="Lecture" all="All lectures" entries={Object.fromEntries(modules.map(m=>[m.id,m.number+' · '+m.shortTitle]))} value={f.lecture} change={lecture=>change({lecture,topic:''})}/>
          <Pick label="Topic" entries={Object.fromEntries(topics.map(t=>[t.id,t.title]))} value={f.topic} change={topic=>change({topic})}/>
          <Pick label="Difficulty" value={f.level} change={level=>change({level})} entries={levels}/>
          <Pick label="Source" value={f.source} change={source=>change({source})} entries={groupNames}/>
          <Pick label="Question type" value={f.type} change={type=>change({type})} entries={types}/>
          <Pick label="Progress" value={f.status} change={status=>change({status})} entries={{new:'Unanswered',missed:'Incorrect',weak:'Weak topics',saved:'Bookmarked'}}/>
        </div>
      </section>
      <aside className="card pad setup"><div className="row between"><h2>Practice set</h2><SlidersHorizontal size={18}/></div>
        <div className="row between count-control"><label htmlFor="pcount">Questions</label><input id="pcount" type="number" value={f.count??10} min={1} max={pool.length||1} onChange={e=>change({count:e.target.value})}/><button className="link" disabled={!pool.length} onClick={()=>change({count:pool.length})}>All {pool.length}</button></div>
        <CheckRow label="Shuffle questions" checked={shuffle} change={v=>setting({shuffle:v})}/>
        <CheckRow label="Shuffle choices" checked={choices} change={v=>setting({choices:v})}/>
        <button className="primary wide" disabled={!count} onClick={()=>start(pool,'Practice set',{count,shuffle,choices})}>Start practice · {count}<ArrowRight size={18}/></button>
      </aside>
    </div>
    <div className="row between section-title"><h2>{pool.length} matching questions</h2><button className="link" onClick={()=>{setFilters({});setLimit(20)}}><RotateCcw size={15}/>Reset filters</button></div>
    <section className="card bank-list">{pool.slice(0,limit).map(q=><div key={q.id} className="row bank-row">
      <button className="bank-item" onClick={()=>start([q],'Single question',{choices})}>
        <small>L{q.n} · {q.ref?.split(' · PDF')[0]||sources[q.group]} · {types[q.type]} · {q.difficulty}{stats.latest.has(q.id)?stats.latest.get(q.id).correct?' · Correct':' · Retry':''}</small>
        <strong>{q.prompt}</strong>
      </button>
      <Mark q={q}/><button className="icon-btn" aria-label="Practice this question" onClick={()=>start([q],'Single question',{choices})}><ChevronRight size={19}/></button>
    </div>)}{!pool.length&&<p className="pad">No matching questions. Try a different topic or reset the filters.</p>}</section>
    {pool.length>limit&&<button className="secondary wide more" onClick={()=>setLimit(limit+30)}>Show more questions</button>}
  </>;
}
export default function SessionSetup({mode}){return mode==='practice'?<Bank/>:<ExamBuilder archive={mode==='archive'}/>;}
