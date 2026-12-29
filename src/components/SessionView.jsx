import {useEffect,useState,useRef} from 'react';
import {ArrowRight,ArrowLeft,Check,CheckCircle2,CircleX,Flag,Timer,Pause,BookOpen,Scale} from 'lucide-react';
import {questionsById,questions,written,types,answerText} from '../data/questions.js';
import {answerFor,recordAttempt,toggle} from '../lib/progress.js';
import {useStudy} from '../lib/study.js';
import {ProgressBar} from './ui.jsx';
import {Mark,Refs,Dialog,Arabic,num} from './Shared.jsx';

const letter=i=>String.fromCharCode(65+i);
const definitions=new Map();
for (const q of questions) {
  if(q.group!=='sheet') continue;
  const term=answerText(q).toLowerCase();
  if(!definitions.has(term))definitions.set(term,q);
}
function contrast(q,c){
  if(c.explanation) return c.explanation;
  const other=definitions.get(c.text.toLowerCase());
  if(other&&other.id!==q.id&&c.text.length>3&&!/^\d/.test(c.text))return other.explanation+' (L'+other.n+', p. '+other.source.page+')';
  return null;
}
export function Feedback({q,a,review=false}){
  const selected=q.choices.find(c=>c.id===a.selectedChoiceId);
  const alternatives=q.choices.filter(c=>c.id!==q.correctChoiceId&&contrast(q,c));
  const isText=written(q);
  return <section className={'feedback '+(q.unverified?'pending':a.correct?'right':'wrong')} aria-live="polite">
    <div className="row">{a.correct?<CheckCircle2 size={20}/>:q.unverified?<BookOpen size={20}/>:<CircleX size={20}/>}
      <h3>{q.unverified?'Unverified · excluded from score':!a.selectedChoiceId?'Unanswered':isText?a.correct?'Self-check · got it':'Self-check · revisit':a.correct?'Correct':'Incorrect'}</h3></div>
    {(review||!a.correct)&&<p className="given">Your answer <b>{selected?.text||a.selectedChoiceId||'Blank'}</b></p>}
    {q.unverified?<p>The handwritten selection was <b>{q.mark}</b>. This is not a verified answer.</p>:!isText&&<strong>{answerText(q)}</strong>}
    <p>{q.explanation}</p>
    {!a.correct&&selected&&contrast(q,selected)&&<p><b>{selected.text}</b> — {contrast(q,selected)}</p>}
    {!!alternatives.filter(c=>c.id!==a.selectedChoiceId).length&&<details><summary>Compare other choices</summary>{alternatives.filter(c=>c.id!==a.selectedChoiceId).map(c=><p key={c.id}><b>{c.text}</b> — {contrast(q,c)}</p>)}</details>}
    <Refs q={q}/>{q.group!=='paper'&&<Arabic n={q.n}/>}
  </section>
}
export default function SessionView({themeButton,musicButton}){
  const {p,patch,submit,go,stats}=useStudy(),s=p.active;
  const item=s.items[s.index],q=questionsById[item.questionId],a=s.answers[q.id],value=s.values[q.id]||'';
  const exam=s.kind!=='practice',archive=s.kind==='paper',last=s.index===s.items.length-1,isText=written(q);
  const [show,setShow]=useState(false), [dialog,setDialog]=useState(''), [time,setTime]=useState(Date.now);
  const expired=s.deadline&&time>=s.deadline;
  const actions=useRef({});actions.current.submit=submit;
  const panel=useRef();
  const remaining=Math.max(0,Math.ceil((s.deadline-time)/1000));
  useEffect(()=>{
    if(!s.deadline)return;
    let finished=false;
    const tick=()=>{const now=Date.now();setTime(now);if(now>=s.deadline&&!finished){finished=true;actions.current.submit()}};
    tick();const interval=setInterval(tick,500);
    document.addEventListener('visibilitychange',tick);
    return ()=>{clearInterval(interval);document.removeEventListener('visibilitychange',tick)};
  },[s.deadline]);
  useEffect(()=>{if(a||show)panel.current?.scrollIntoView({block:'nearest'})},[a,show]);
  const choices=item.choiceOrder.map(id=>q.choices.find(c=>c.id===id));
  const update=(changes,base=p)=>{if(exam&&Date.now()>=s.deadline){submit();return}patch({...base,active:{...s,...changes}})};
  const select=v=>{if(!a&&!show)update({values:{...s.values,[q.id]:v}})};
  const jump=index=>{setShow(false);update({index});window.scrollTo(0,0)};
  const mark=(yes,blank=false)=>{
    if(exam||a)return;
    const ans=answerFor(q,blank?'':value.trim(),yes);
    update({answers:{...s.answers,[q.id]:ans},values:{...s.values,[q.id]:ans.selectedChoiceId}},recordAttempt(p,ans));
    setShow(false);
  };
  const next=()=>{
    if(!exam&&!a){
      if(!value.trim())return;
      if(isText){setShow(true);return}
      mark();return;
    }
    if(last)exam?setDialog('submit'):submit();
    else jump(s.index+1);
  };
  useEffect(()=>{
    const key=e=>{
      if(dialog||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;
      const k=e.key.toLowerCase();
      if(k==='enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&!e.target.classList.contains('answer-option'))return;
      const i='abcd'.indexOf(k),idx=i<0?Number(k)-1:i;
      if(choices[idx]&&!a){e.preventDefault();select(choices[idx].id)}
      else if(k==='enter'&&!show){e.preventDefault();next()}
      else if(k==='arrowleft'&&s.index>0&&!show){e.preventDefault();jump(s.index-1)}
      else if(k==='arrowright'&&(exam||a)&&!last){e.preventDefault();jump(s.index+1)}
    };
    window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
  });
  const done=exam?Object.values(s.values).filter(Boolean).length:Object.keys(s.answers).length;
  const flag=s.flags.includes(q.id);
  const exit=()=>{if(exam)setDialog('exit');else go('home')};
  const saveFlag=()=>update({flags:toggle(s.flags,q.id)});
  return <div className="session">
    <div className="row between session-head"><div className="row"><span className="logo"><Scale size={22}/></span><strong>{s.topicName}</strong></div>
      <div className="row">{exam&&<span className={'timer '+(remaining<60?'urgent':'')}><Timer size={17}/>{num(Math.floor(remaining/60))}:{num(remaining%60)}</span>}{musicButton}{themeButton}<button className="secondary sm" onClick={exit}>{exam?'Exit':<><Pause size={15}/> Pause</>}</button></div></div>
    <div className="row between session-line"><b>Question {s.index+1} of {s.items.length}</b>{exam?<span>{done} answered</span>:<span className="live-score" aria-live="polite">{Object.values(s.answers).filter(a=>a.correct).length}/{done} correct · <b>{stats.xp} XP</b></span>}</div>
    <ProgressBar value={100*done/s.items.length} label="Answered"/>
    <section className="card pad question" key={q.id}>
      <div className="row between"><div className="row wrap"><span className="tag mint">{archive?(q.number<=60?'Section 1':'Section 2'):'Lecture '+q.n}</span>
        <small>{types[q.type]}{!exam?' · '+q.difficulty:''}</small></div>
        {exam?<button className={'icon-btn '+(flag?'is-marked':'')} onClick={saveFlag} aria-label="Flag for review" aria-pressed={flag}><Flag size={19} fill={flag?'currentColor':'none'}/></button>:<Mark q={q}/>}</div>
      <h2>{q.prompt}</h2>
      {isText?<textarea value={value} aria-label="Your answer" onChange={e=>select(e.target.value)} maxLength={1800} rows="5" placeholder="Write your answer, then compare it with the model…" disabled={!!a||show}/>:<div className="answer-options" role="group" aria-label="Answers">{choices.map((c,i)=>{
        const selected=c.id===value;
        const state=a?c.id===q.correctChoiceId?'correct':selected?'incorrect':'':selected?'selected':'';
        return <button key={c.id} aria-pressed={selected} onClick={()=>select(c.id)} disabled={!!a||!!expired} className={'answer-option '+state}>
          <span className="letter">{letter(i)}</span><span className="grow">{c.text}</span>{state==='correct'?<CheckCircle2 size={20}/>:state==='incorrect'?<CircleX size={20}/>:<i/>}
        </button>;
      })}</div>}
      <div ref={panel}>
        {show&&<div className="feedback pending"><h3>Model answer</h3><p>{q.explanation}</p><Refs q={q}/><small>Compare the main ideas, then rate your answer.</small><div className="row"><button className="secondary" onClick={()=>mark(false)}>Review again</button><button className="primary" onClick={()=>mark(true)}>Got it <Check size={17}/></button></div></div>}
        {a&&<Feedback q={q} a={a}/>}
        {!show&&<div className="row between q-actions">
          {s.index>0?<button className="link" onClick={()=>jump(s.index-1)}><ArrowLeft size={16}/>Back</button>:<span/>}
          {!a&&!exam&&<button className="link skip" onClick={()=>mark(false,true)}>Skip &amp; review</button>}
          <button className="primary" disabled={!!expired||(!exam&&!a&&!value.trim())} onClick={next}>{!exam&&!a?isText?'Compare answer':'Check answer':last?exam?'Submit exam':'See result':'Next question'} <ArrowRight size={17}/></button>
        </div>}
      </div>
    </section>
    {exam&&<section className="card pad jump"><div className="row between"><h3>Answer sheet · {s.flags.length} flagged</h3><button className="link" onClick={()=>setDialog('submit')}>Finish exam</button></div>
      <div className="jump-grid">{s.items.map(({questionId:id},i)=><button key={id} aria-current={s.index===i?'step':undefined} className={(s.values[id]?'filled ':'')+(s.flags.includes(id)?'flagged':'')} onClick={()=>jump(i)}>{i+1}</button>)}</div></section>}
    <div className="keyboard-help">A–D or 1–4 to select · Enter to {exam?'continue':'check or continue'} · Arrow keys to navigate</div>
    {dialog&&<Dialog title={dialog==='exit'?'Discard this exam?':'Submit exam?'} close={()=>setDialog('')}>
      <p>{dialog==='exit'?'This removes the unfinished exam without adding a score.':done+' of '+s.items.length+' answered. '+s.flags.length+' flagged. Any unanswered graded questions will score zero.'}</p>
      <div className="row end"><button className="secondary" onClick={()=>setDialog('')}>Keep working</button><button className="primary" onClick={()=>{if(dialog==='exit'){patch({active:null});go(archive?'archive':'mock')}else submit()}}>{dialog==='exit'?'Discard exam':'Submit now'}</button></div>
    </Dialog>}
  </div>
}