import {useState} from 'react';
import {ArrowRight,RotateCcw,CheckCircle2,CircleHelp,CircleX,ChartNoAxesColumn} from 'lucide-react';
import {modules} from '../data/course-content.js';
import {questionsById,types} from '../data/questions.js';
import {pct} from '../lib/progress.js';
import {useStudy,fromIDs} from '../lib/study.js';
import {Feedback} from './SessionView.jsx';
import {Mark,Head,BlockTitle} from './Shared.jsx';
import {ProgressBar} from './ui.jsx';

export default function SessionResult({result:r}){
  const {go,start}=useStudy();
  const [filter,setFilter]=useState('all');
  const past=r.kind==='paper',qs=fromIDs(r.questionIds);
  const missed=qs.filter(q=>r.answers[q.id]?.correct===false);
  const shown=qs.filter(q=>filter==='all'||(filter==='missed'?r.answers[q.id]?.correct===false:q.unverified));
  const breakdown=(past?['mcq','tf']:modules.map(m=>m.id)).map(id=>{
    const rows=qs.filter(q=>past?q.type===id:q.moduleId===id).filter(q=>!q.unverified);
    if(!rows.length)return null;
    const right=rows.filter(q=>r.answers[q.id].correct).length;
    return <div className="score-line" key={id}><span>{past?types[id]:modules.find(m=>m.id===id).shortTitle}</span><ProgressBar value={pct(right,rows.length)} label="Score"/><b>{right} / {rows.length}</b></div>;
  });
  return <><Head title={r.topicName} sub={past?'Archived exercise · excluded from course progress':'Session results'}/>
    <div className="score-layout"><section className="card pad score-box"><div className="eyebrow">{past?'Supported answers':'Your score'}</div>
    <strong>{r.score} / {r.total}</strong><p>{pct(r.score,r.total)}% correct{past?' · '+(qs.length-r.total)+' ungraded':' · '+missed.length+' to revisit'}</p>
    <div className="row wrap">{!past&&missed.length>0&&<button className="primary sm" onClick={()=>start(missed,'Retry mistakes')}><RotateCcw size={15}/>Retry mistakes</button>}
      <button className="secondary sm" onClick={()=>go(past?'archive':'progress')}>{past?'Past paper':'View progress'}<ArrowRight size={15}/></button>
      <button className="link" onClick={()=>go('home')}>Dashboard</button></div></section>
      <section className="card pad"><BlockTitle title="Breakdown"/>{breakdown}</section></div>
    <div className="row between section-title wrap"><h2>Answer review</h2>
      <div className="segmented">{[['all','All'],['missed','Incorrect'],...(past?[['unknown','Unverified']]:[])].map(([id,label])=><button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div>
    </div>
    {!shown.length&&<div className="card pad">No incorrect answers in this set.</div>}
    <div className="review-list">{shown.map(q=>{
      const a=r.answers[q.id],i=r.questionIds.indexOf(q.id);
      return <details key={q.id} className="card"><summary>{q.unverified?<CircleHelp className="amber" size={20}/>:a.correct?<CheckCircle2 className="green" size={20}/>:<CircleX className="danger" size={20}/>}
        <span className="grow"><small>Q{i+1} · {types[q.type]} · {q.unverified?'Unverified':a.correct?'Correct':'Incorrect'}</small>{q.prompt}</span></summary>
        {!past&&<div className="row between"><span className="small">Lecture {q.n}</span><Mark q={q}/></div>}
        {q.choices.length>0&&<ul>{q.choices.map(c=><li key={c.id}>{c.text}</li>)}</ul>}
        <Feedback q={q} a={a} review/></details>
    })}</div></>
}