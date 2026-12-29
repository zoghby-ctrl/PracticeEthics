import {ArrowRight,BookOpen,ChevronRight,Timer,Bookmark,MoonStar,Focus,ArrowUpRight,Layers3,CalendarDays} from 'lucide-react';
import {questions} from '../data/questions.js';
import {useStudy,fromIDs} from '../lib/study.js';
import {pct} from '../lib/progress.js';
import {Tile,BlockTitle,icons,tones} from './Shared.jsx';
import {ProgressBar} from './ui.jsx';
import Landscape from './Landscape.jsx';

export function Mastery(){
  const {stats,go}=useStudy();
  const fraction=stats.mastery/questions.length;
  return <section className="card mastery">
    <div className="row between"><h2>Course mastery</h2><button aria-label="See progress" onClick={()=>go('progress')} className="icon-btn"><ArrowUpRight size={18}/></button></div>
    <div className="dial">
      <svg viewBox="0 0 220 128" aria-hidden="true" fill="none">
        <path d="M18 108 A92 92 0 0 1 202 108" stroke="var(--track)" strokeWidth="13" strokeLinecap="round"/>
        {fraction>0&&<path d="M18 108 A92 92 0 0 1 202 108" pathLength="100" stroke="var(--accent)" strokeWidth="13" strokeLinecap="round" strokeDasharray={fraction*100+' 100'}/>}
        {Array.from({length:41},(_,i)=><line key={i} transform={'rotate('+(i*4.5-90)+' 110 108)'} x1="110" x2="110" y1="29" y2={i%5===0?38:34} stroke={i<=fraction*40&&fraction?'var(--accent)':'var(--faint)'} strokeWidth={i%5?1:1.5}/>)}
      </svg>
      <div><strong>{Math.floor(fraction*100)}<span>%</span></strong><small>{stats.mastery} of {questions.length} mastered</small></div>
    </div>
    <div className="mini-stats"><span>Answered <b>{stats.coverage}</b></span><span>Accuracy <b>{stats.attempts?stats.accuracy+'%':'—'}</b></span></div>
  </section>
}

export function LectureRows({all=false}){
  const {stats,go,p}=useStudy();
  return <div className="lecture-rows">{stats.lectures.slice(0,all?10:5).map((m,i)=><button key={m.id} onClick={()=>go('lectures',i+1)}>
    <Tile icon={icons[i]} tone={tones[i]} size={19}/>
    <span className="grow"><small>Lecture {m.number}{p.read.includes(m.id)?' · Read':''}</small><strong>{m.title}</strong></span>
    <div className="row-meter"><span>{m.tried} / {m.total}</span><ProgressBar value={pct(m.tried,m.total)} label={m.title}/></div><ChevronRight size={17}/>
  </button>)}</div>;
}
export function Weak(){
  const {stats,start,go}=useStudy();
  return <section className="card pad weak">
    <BlockTitle title="Focus areas" link={stats.weak.length?'Review all':''} onClick={()=>go('practice',{status:'missed'})}/>
    {stats.weak.length?<div>{stats.weak.slice(0,5).map(t=><button key={t.id} className="weak-row" onClick={()=>start(t.errors,t.title)}>
      <span className="grow"><strong>{t.title}</strong><small>{t.errors.length} to retry · {t.accuracy}% correct</small></span><ArrowRight size={17}/></button>)}</div>:
      <div className="blank"><span className="radar"><Focus size={30}/></span>
      <h3>{stats.coverage?'All caught up':'Find your weak topics'}</h3>
      <p>{stats.coverage?'You’ve corrected every missed question. Try a fresh set to keep going.':'After your first set, topics with missed questions will appear here.'}</p>
      <button className="link" onClick={()=>go('practice',{status:'new'})}>Explore new questions <ArrowRight size={16}/></button></div>}
  </section>;
}
export default function HomePage(){
  const {p,stats,start,quick,go,now}=useStudy(), active=p.active, missed=stats.missed,weak=stats.weak[0];
  const date=new Date(now),hour=date.getHours();
  const action=active?()=>go('session'):weak?()=>start(fromIDs(missed.slice(0,10)),'Review mistakes',{shuffle:false}):quick;
  const shortcuts=[
    [Layers3,'mint','Question bank',questions.length+' questions',()=>go('practice',{})],
    [Timer,'blue','Mock exam','Timed practice',()=>go('mock')],
    [MoonStar,'violet','Final Night','Rapid revision',()=>go('night')],
    [Bookmark,'apricot','Bookmarks',p.bookmarks.length+' saved',()=>go('practice',{status:'saved'})]
  ];
  return <>
    <div className="welcome-line"><h1>Good {hour<5||hour>=18?'evening':hour<12?'morning':'afternoon'}<span>.</span></h1>
      <span><CalendarDays size={16}/>{date.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</span></div>
    <div className="hero-layout">
      <section className="hero"><Landscape/><div className="hero-copy">
        <div className="eyebrow"><span className="live-dot"/>{active?'In progress':'Recommended next'}</div>
        <h2>{active?'Pick up where you left off':weak?'Review your mistakes':'Mixed review'}</h2>
        <p>{active?active.topicName+' · Question '+(active.index+1)+' of '+active.items.length:weak?'Retry '+Math.min(missed.length,10)+' missed '+(missed.length===1?'question':'questions')+', starting with '+weak.title+'.':'One question from each of the 10 lectures, with feedback as you go.'}</p>
        <button className="primary hero-action" onClick={action}>{active?'Resume practice':weak?'Review mistakes':'Start practice'}<ArrowRight size={18}/></button>
      </div></section>
      <Mastery/>
    </div>
    <div className="shortcuts">{shortcuts.map(([Icon,tone,title,sub,onClick])=><button key={title} onClick={onClick} className="card shortcut">
      <Tile icon={Icon} tone={tone}/><span className="grow"><strong>{title}</strong><small>{sub}</small></span><ChevronRight size={16}/>
    </button>)}</div>
    <div className="columns"><section className="card pad"><BlockTitle title="Lecture progress" link="View all 10" onClick={()=>go('lectures')}/><LectureRows/></section>
      <div className="flow"><Weak/><button className="card export-promo" onClick={()=>go('print')}><BookOpen size={21}/><span className="grow"><strong>Revision pack</strong><small>Print notes, questions &amp; key</small></span><ArrowUpRight size={18}/></button></div></div>
  </>
}