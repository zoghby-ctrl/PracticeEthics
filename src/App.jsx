import {useEffect,useMemo,useState,useRef} from 'react';
import {LayoutGrid,BookOpen,Layers3,Timer,MoonStar,ChartNoAxesColumn,MessagesSquare,Printer,Archive,Settings2,CloudCheck,CloudOff,Moon,Sun,CalendarClock,Menu,X,GraduationCap,Play,Scale,Music2,Pause,Trophy,Zap} from 'lucide-react';
import {loadProgress,saveProgress,metrics,finish,emptyProgress} from './lib/progress.js';
import {Study,dateDefault,examLabel,makeSession,mixed} from './lib/study.js';
import track from './late-hours.mp3';
import HomePage from './components/HomePage.jsx';
import SummariesPage from './components/SummariesPage.jsx';
import SessionSetup from './components/SessionSetup.jsx';
import SessionView from './components/SessionView.jsx';
import SessionResult from './components/SessionResult.jsx';
import ProgressPage,{DataActions} from './components/ProgressPage.jsx';
import TutorPage,{openTutor} from './components/TutorPage.jsx';
import {FinalNight,RevisionPack} from './components/Revision.jsx';
import {Dialog,CheckRow} from './components/Shared.jsx';
import {PageFooter} from './components/ui.jsx';

const nav=[
  ['home','Dashboard',LayoutGrid,'Home'],['lectures','Lectures',BookOpen,'Lectures'],['practice','Question bank',Layers3,'Practice'],
  ['mock','Mock exams',Timer,'Mocks'],['night','Final Night',MoonStar,'Final Night'],
  ['progress','My progress',ChartNoAxesColumn],['tutor','Course tutor',MessagesSquare],['print','Revision pack',Printer],['archive','Past paper',Archive]
];
function Tutor({state}){
  const [[messages,setMessages],[input,setInput],[isLoading,setIsLoading],[mode,setMode],[error,setError]]=state;
  return <TutorPage {...{messages,setMessages,input,setInput,isLoading,setIsLoading,mode,setMode,error,setError}}/>;
}
export default function App(){
  const [load]=useState(loadProgress);
  const [p,setP]=useState(load.progress), [stored,setStored]=useState(load.persistent);
  const [page,setPage]=useState(p.active?'session':openTutor?'tutor':'home'), [result,setResult]=useState(null);
  const [prefs,setPrefs]=useState(false), [menu,setMenu]=useState(false);
  const [lecture,setLecture]=useState(1), [filters,setFilters]=useState({});
  const [now,setNow]=useState(Date.now);
  const chat=[useState([{role:'assistant',content:'Ask about a case, compare concepts, or type a lecture number to review its key ideas.'}]),useState(''),useState(false),useState('ready'),useState('')];
  const stats=useMemo(()=>metrics(p),[p.attempts]);
  const settings=p.settings,theme=settings.theme||'light';
  const player=useRef(null);
  const [playing,setPlaying]=useState(false),[audioError,setAudioError]=useState(false);
  const [scoreInfo,setScoreInfo]=useState(false);
  const volume=Number.isFinite(settings.volume)?Math.min(1,Math.max(0,settings.volume)):0.3;
  useEffect(()=>{player.current.volume=volume},[volume]);
  const toggleMusic=async()=>{
    const audio=player.current;
    if(!audio.paused){audio.pause();return}
    setAudioError(false);
    try{await audio.play()}catch{setAudioError(true)}
  };
  const musicLabel=playing?'Pause study music':'Play study music';
  const musicButton=<button className="icon-btn music-btn" title={musicLabel+' · Late Hours'} aria-label={musicLabel} aria-pressed={playing} onClick={toggleMusic}>
    {playing?<Pause size={17} fill="currentColor"/>:<Music2 size={18}/>}</button>;
  const update=next=>{setP(next);setStored(saveProgress(next))};
  const patch=changes=>update({...p,...changes});
  const setting=changes=>patch({settings:{...settings,...changes}});
  const go=(id,params)=>{
    if(id==='practice'&&params)setFilters(params);
    if(id==='lectures'&&params)setLecture(params);
    setPage(id);setMenu(false);setPrefs(false);window.scrollTo(0,0);
  };
  const start=(pool,name,options={})=>{
    if(!pool.length)return;
    if(p.active && !window.confirm('Replace the unfinished practice set? Checked answers will stay in your progress.'))return;
    patch({active:makeSession(pool,name,options)});go('session');
  };
  const quick=()=>start(mixed(stats),'Mixed review');
  const showResult=r=>{setResult(r);go('result')};
  const submit=(s=p.active)=>{
    const {updated,record}=finish(p,s);
    update(updated);showResult(record);
  };
  const restore=next=>{update(next);go(next.active?'session':'progress')};
  const reset=()=>{if(window.confirm('Clear all attempts, bookmarks, readings and exam history? This keeps your study settings.'))restore({...emptyProgress(),settings})};
  const focus=page==='session'&&p.active;
  const inExam=focus&&p.active.kind!=='practice';
  useEffect(()=>{
    const interval=setInterval(()=>setNow(Date.now()),30000);
    const key=e=>{
      if(e.key==='Escape')setMenu(false);
      if(!focus&&!prefs&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault();go('practice',{});setTimeout(()=>document.querySelector('#bank-search')?.focus(),40);
      }
    };
    window.addEventListener('keydown',key);
    return ()=>{clearInterval(interval);window.removeEventListener('keydown',key)};
  },[!!focus,prefs]);
  const exam=settings.exam||dateDefault;
  const provider={p,stats,patch,setting,go,start,quick,submit,showResult,restore,reset,stored,now,lecture,setLecture,filters,setFilters,openSettings:()=>setPrefs(true)};
  const themeButton=<button className="icon-btn" aria-label={theme==='light'?'Use dark theme':'Use light theme'} title="Toggle theme" onClick={()=>setting({theme:theme==='light'?'dark':'light'})}>{theme==='light'?<Moon size={19}/>:<Sun size={20}/>}</button>;
  const navButton=([id,label,Icon,short],mobile=false)=><button key={id} onClick={()=>go(id)} className={page===id?'current':''} aria-current={page===id?'page':undefined}><Icon size={mobile?21:19}/><span>{mobile?short:label}</span>{!mobile&&id==='practice'&&stats.missed.length>0&&<small className="count">{stats.missed.length}</small>}</button>;
  return <Study.Provider value={provider}><div className={'app '+(focus?'focus':'')} data-theme={theme}>
    <audio ref={player} src={track} preload="none" loop onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>
    {audioError&&<button className="audio-warning" role="alert" onClick={()=>setAudioError(false)}>Music unavailable. Reconnect and try again. ×</button>}
    {!focus&&<>
      {menu&&<button aria-label="Close menu" className="overlay" onClick={()=>setMenu(false)}/>}
      <aside className={'sidebar '+(menu?'open':'')}>
        <div className="row between"><button className="brand" onClick={()=>go('home')}><span className="logo"><Scale size={24}/></span><span>Practice<b>Ethics</b></span><small>2.0</small></button><button className="icon-btn mobile-only" aria-label="Close navigation" onClick={()=>setMenu(false)}><X size={19}/></button></div>
        <button className="xp-card" onClick={()=>setScoreInfo(true)} aria-label="Score and XP details">
          <span className="row between"><b><Trophy size={15}/> Score {stats.attempts?stats.accuracy+'%':'—'}</b><b><Zap size={14} fill="currentColor"/>{stats.xp} XP</b></span>
          <span className="xp-track"><i style={{width:stats.xp%200/2+'%'}}/></span>
          <span className="row between"><span>Level {stats.level}</span><span>{200-stats.xp%200} XP to go</span></span>
        </button>
        <nav className="nav" aria-label="Study"><div className="nav-label">Study space</div>{nav.slice(0,5).map(n=>navButton(n))}
        <div className="nav-label">Tools</div>{nav.slice(5,8).map(n=>navButton(n))}
        <div className="nav-label">Archive</div>{navButton(nav[8])}</nav>
        <div className="sidebar-bottom"><button onClick={()=>setPrefs(true)}><Settings2 size={19}/>Study settings</button>
        <div className="save-note">{stored?<CloudCheck size={17}/>:<CloudOff size={17}/>}{stored?'Saved on this device':'Storage unavailable'}</div></div>
      </aside>
      <header className="topbar"><div className="row"><button className="icon-btn mobile-only" aria-label="Open navigation" onClick={()=>setMenu(true)}><Menu size={21}/></button>
        <span className="course-code"><GraduationCap size={19}/><span className="desktop-code">ECU · HU2100</span><span className="mobile-code">PracticeEthics</span></span><span className="course-name">Ethical &amp; Professional Issues in Computing</span></div>
        <div className="row tools"><button className="deadline" onClick={()=>setPrefs(true)} title="Edit exam date and time"><CalendarClock size={16}/>{examLabel(exam,now)}</button>{musicButton}{themeButton}<button className="icon-btn full-only" aria-label="Study settings" onClick={()=>setPrefs(true)}><Settings2 size={19}/></button></div>
      </header>
      <nav className="bottom-nav" aria-label="Mobile navigation">{nav.slice(0,5).map(n=>navButton(n,true))}</nav>
    </>}
    <main id="main-content">
      {!stored&&<div className="notice">Storage unavailable. Export your progress before closing this page.</div>}
      {!focus&&p.active&&page!=='home'&&<button className="resume" onClick={()=>go('session')}><Play size={16}/> Resume {p.active.topicName} · {p.active.index+1} / {p.active.items.length}</button>}
      <div className="enter" key={page}>
        {page==='home'&&<HomePage/>}
        {page==='lectures'&&<SummariesPage/>}
        {['practice','mock','archive'].includes(page)&&<SessionSetup mode={page}/>}
        {page==='night'&&<FinalNight/>}
        {page==='print'&&<RevisionPack/>}
        {page==='progress'&&<ProgressPage/>}
        {page==='tutor'&&<Tutor state={chat}/>}
        {focus&&<SessionView themeButton={themeButton} musicButton={musicButton}/>}
        {page==='result'&&result&&<SessionResult result={result}/>}
      </div>
      {!focus&&<PageFooter/>}
    </main>
    {scoreInfo&&<Dialog title="Your score & XP" close={()=>setScoreInfo(false)}>
      <p>You've answered <b>{stats.right} of {stats.attempts}</b> correctly across practice and mock exams. The past paper is scored separately.</p>
      <p>Earn <b>10 XP</b> the first time you get a question right. Answer it correctly twice in a row for another <b>5 XP</b> once per question.</p>
      <p>Every 200 XP earns a level. You have {stats.xp} XP and need {200-stats.xp%200} more for level {stats.level+1}.</p>
      <button className="primary" onClick={()=>{setScoreInfo(false);go('progress')}}>View my progress</button>
    </Dialog>}
    {prefs&&!inExam&&<Dialog title="Study settings" close={()=>setPrefs(false)}>
      <label className="field">Exam date<input type="date" value={exam.slice(0,10)} onChange={e=>e.target.value&&setting({exam:e.target.value+exam.slice(10)})}/></label>
      <label className="field">Start time · optional<input type="time" value={exam.slice(11)} onChange={e=>setting({exam:exam.slice(0,10)+(e.target.value?'T'+e.target.value:'')})}/></label>
      <small>Local time. Leave the time blank for a day countdown.</small>
      <div className="row between"><label className="field grow">Study music · Late Hours
        <input className="music-volume" type="range" min="0" max="1" step="0.05" value={volume} aria-label="Music volume" onChange={e=>setting({volume:Number(e.target.value)})}/>
      </label>{musicButton}</div>
      <CheckRow label="Dark theme" checked={theme==='dark'} change={v=>setting({theme:v?'dark':'light'})}/>
      <CheckRow label="Egyptian Arabic study tips · بالمصري" checked={settings.arabic} change={v=>setting({arabic:v})}/>
      <p className="small">Arabic tips explain each lecture’s key distinction. Questions stay in English.</p>
      <DataActions/><button className="primary wide" onClick={()=>setPrefs(false)}>Done</button>
    </Dialog>}
  </div></Study.Provider>
}