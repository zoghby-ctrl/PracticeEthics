import {useState} from 'react';
import {MoonStar,ArrowRight,Printer,ChevronRight} from 'lucide-react';
import {recall} from '../data/recall.js';
import {questions,answerText,citation,written} from '../data/questions.js';
import {modules} from '../data/course-content.js';
import {useStudy,fromIDs} from '../lib/study.js';
import {toggle} from '../lib/progress.js';
import {Head,BlockTitle,Source,Arabic,Done} from './Shared.jsx';
import {TipSwitch} from './SummariesPage.jsx';
import {ProgressBar} from './ui.jsx';
import Landscape from './Landscape.jsx';

const drills=[
  ['Duties & rights','Rules, consequences, public safety and consent','s1-8 s1-11 s2-17 s3-11 s6-15'],
  ['Privacy & control','How much, why, how long and who can see it','s7-3 s8-12 s8-16 s7-26 s10-7'],
  ['AI & fairness','Compare denominators, error rates and proxies','l4-10 l4-12 s9-17 s8-22 s4-23'],
  ['Cases & consequences','Pair each failure with its missing safeguard','s3-25 s5-5 s6-25 s7-21 s10-21'],
  ['Key terms','Licensing, data quality, security and the cloud','s3-19 s6-6 s8-24 s9-1 s10-9']
];
export function FinalNight(){
  const {p,stats,start,patch,go}=useStudy();
  const [open,setOpen]=useState(null);
  const weak=stats.missed.length>0;
  const ordered=[...recall].sort((a,b)=>stats.lectures[b.n-1].errors.length-stats.lectures[a.n-1].errors.length);
  const run=()=>start(weak?fromIDs(stats.missed.slice(0,5)):fromIDs(drills[0][2].split(' ')),weak?'Final Night · mistakes':drills[0][0],{shuffle:false});
  return <>
    <Head title="Final Night" sub="Recurring ideas across lectures and sheets. This is a study guide, not a forecast." ><TipSwitch/></Head>
    <div className="hero night"><Landscape night/><div className="hero-copy">
      <div className="eyebrow"><MoonStar size={16}/>Tonight’s first step</div>
      <h2>{weak?'Revisit missed ideas':'Start with ethics'}</h2><p>{weak?'Work through up to five missed questions, then check the contrasts below.':'Try five questions on duties, rights and public safety. Then review the distinctions you missed.'}</p>
      <button className="primary hero-action" onClick={run}>{weak?'Retry mistakes':'Start a short drill'}<ArrowRight size={17}/></button>
    </div></div>
    <div className="columns more">
      <section className="card pad">
        <div className="row between block-title"><h2>Ten distinctions to recall</h2><b>{p.checked.length} / 10</b></div>
        <ProgressBar value={p.checked.length*10} label="Revision checklist"/>
        <p className="small more">Try each prompt from memory. Reveal the answer, then tick it when you can explain it.</p>
        {ordered.map(r=><div className="recall-row" key={r.n}>
          <div className="row"><button className="tick" aria-label={'Mark lecture '+r.n+' reviewed'} aria-pressed={p.checked.includes(r.n)} onClick={()=>patch({checked:toggle(p.checked,r.n)})}><Done done={p.checked.includes(r.n)}/></button>
            <button className="row grow left" aria-expanded={open===r.n} onClick={()=>setOpen(open===r.n?null:r.n)}>
              <span className="grow"><small>Lecture {r.n}</small><strong>{r.title}</strong><p>{r.ask}</p></span><ChevronRight size={18}/></button>
          </div>
          {open===r.n&&<div className="reveal"><p>{r.answer}</p><Source n={r.n} page={r.page}/><Arabic n={r.n}/>
            <h3>Watch the wording</h3><p>“{r.statement}”</p><p><b>{r.truth?'True. ':'False. '}</b>{r.reason}</p><Source n={r.n} page={r.tfPage}/><br/>
            <button className="link more" onClick={()=>go('lectures',r.n)}>Open lecture <ArrowRight size={16}/></button></div>}
        </div>)}
      </section>
      <div className="flow"><section className="card pad"><BlockTitle title="Five-question drills"/>
        {drills.map(([name,hint,ids])=><button className="weak-row" key={name} onClick={()=>start(fromIDs(ids.split(' ')),name)}><span className="grow"><strong>{name}</strong><small>{hint}</small></span><ArrowRight size={17}/></button>)}
      </section><div className="card pad flow"><h2>Check the wording</h2><p>When a statement says “always” or “only”, look for a counterexample. For cases, identify the stakeholder, the harm, the principle and one practical safeguard.</p>
        <button className="secondary" onClick={()=>start(questions.filter(q=>q.type==='tf'),'True / False sprint')}>10 true / false questions <ArrowRight size={16}/></button></div>
      <button className="link" onClick={()=>go('print')}><Printer size={17}/>Print a revision pack</button></div>
    </div>
  </>
}
export function RevisionPack(){
  const {p,stats}=useStudy();
  const [kind,setKind]=useState('quick'),[scope,setScope]=useState(0),[part,setPart]=useState('full');
  const options={quick:'Two per lecture',sheets:'Course sheets',cases:'Written & scenarios',saved:'Bookmarks',missed:'Mistakes',all:'Full bank'};
  const quick=fromIDs(['s1-8','tf-1','s2-17','tf-2','s3-19','tf-3','l4-10','tf-4','s5-26','tf-5','s6-6','tf-6','s7-25','tf-7','s8-16','tf-8','s9-17','tf-9','s10-9','tf-10']);
  const items=(kind==='quick'?quick:kind==='missed'?fromIDs(stats.missed):kind==='saved'?fromIDs(p.bookmarks):questions.filter(q=>kind==='all'||(kind==='cases'?written(q):q.group==='sheet'))).filter(q=>!scope||q.n===scope);
  const notes=recall.filter(r=>!scope||r.n===scope);
  const include=k=>part==='full'||part===k;
  return <>
    <div className="no-print"><Head title="Revision pack" sub="Print on A4 or choose Save as PDF. The key starts on a fresh page."/>
      <section className="card pad flow">
        <div className="fields three">
          <label className="field">Selection<select value={kind} onChange={e=>setKind(e.target.value)}>{Object.entries(options).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
          <label className="field">Scope<select value={scope} onChange={e=>setScope(+e.target.value)}><option value="0">All lectures</option>{modules.map(m=><option key={m.id} value={+m.number}>{m.number} · {m.shortTitle}</option>)}</select></label>
          <label className="field">Contents<select value={part} onChange={e=>setPart(e.target.value)}><option value="full">Complete pack</option><option value="notes">Summary only</option><option value="questions">Questions only</option><option value="key">Answer key only</option></select></label>
        </div>
        <div className="row between wrap"><span>{part==='notes'?notes.length+' revision notes':items.length+' practice questions'}</span><button className="primary" disabled={part!=='notes'&&!items.length} onClick={()=>window.print()}><Printer size={17}/>Print / Save PDF</button></div>
      </section></div>
    {(items.length||part==='notes')?<div className="pack card pad more">
      {include('notes')&&<section><div className="eyebrow">ECU · HU2100 · PracticeEthics</div><h2>Revision summary</h2>
        {notes.map(r=><article key={r.n}><h3>{r.n}. {r.title}</h3><p>{r.answer}</p><p>{r.reason}</p><small>Lecture {r.n} · PDF pp. {r.page}, {r.tfPage}</small><Arabic n={r.n}/></article>)}</section>}
      {include('questions')&&<section><div className="eyebrow">HU2100 · {options[kind]}</div><h2>Practice questions</h2>{items.map((q,i)=><article key={q.id}><strong>{i+1}. {q.prompt}</strong>
        {written(q)?<div className="ruled"/>:<ol type="A">{q.choices.map(c=><li key={c.id}>{c.text}</li>)}</ol>}</article>)}</section>}
      {include('key')&&<section><div className="eyebrow">HU2100 · {options[kind]}</div><h2>Answer key</h2>
        {items.map((q,i)=><article key={q.id}><strong>{i+1}. {written(q)?'Model answer':String.fromCharCode(65+q.choices.findIndex(c=>c.id===q.correctChoiceId))+'. '+answerText(q)}</strong><p>{q.explanation}</p><small>{citation(q)}</small></article>)}</section>}
    </div>:<p className="more">There are no questions in this selection. Try another lecture or question set.</p>}
  </>
}