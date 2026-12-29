import {useState,useRef} from 'react';
import {Download,Upload,RotateCcw,Bookmark,TriangleAlert,ArrowRight} from 'lucide-react';
import {useStudy,fromIDs} from '../lib/study.js';
import {normalize,exportProgress} from '../lib/progress.js';
import {questions} from '../data/questions.js';
import {Mastery,LectureRows,Weak} from './HomePage.jsx';
import {HistoryRows} from './SessionSetup.jsx';
import {Head,BlockTitle} from './Shared.jsx';

export function DataActions(){
  const {p,restore}=useStudy();
  const file=useRef();
  const [status,setStatus]=useState('');
  const load=async e=>{
    const f=e.target.files?.[0];e.target.value='';if(!f)return;
    try{
      const data=JSON.parse(await f.text());
      const next=normalize(data.progress||data);
      if(!window.confirm('Replace saved data on this device with '+next.attempts.length+' attempts and '+next.bookmarks.length+' bookmarks from this backup?'))return;
      restore(next);setStatus('Backup restored.');
    }catch{setStatus('Unable to read this backup. Your saved progress is unchanged.')}
  };
  return <div><div className="row wrap">
    <button className="secondary sm" onClick={()=>exportProgress(p)}><Download size={16}/>Export progress</button>
    <button className="secondary sm" onClick={()=>file.current.click()}><Upload size={16}/>Restore backup</button>
    <input ref={file} hidden type="file" accept="application/json,.json" onChange={load}/>
  </div>{status&&<p role="status" className="small">{status}</p>}</div>
}
export default function ProgressPage(){
  const {p,stats,start,go,reset}=useStudy();
  return <><Head title="My progress" sub="Saved in this browser. A backup lets you move your work to another device."/>
    <div className="columns">
      <div className="flow">
        <section className="card pad flow">
          <h2>Study record</h2>
          <div className="record-grid">{[[stats.attempts,'Attempts'],[p.read.length+'/10','Lectures read'],[stats.missed.length,'To retry'],[p.bookmarks.length,'Saved']].map(([v,name])=><div key={name}><strong>{v}</strong><small>{name}</small></div>)}</div>
          <div className="row wrap"><button className="primary sm" disabled={!stats.missed.length} onClick={()=>start(fromIDs(stats.missed),'Review mistakes')}><RotateCcw size={15}/>Retry mistakes</button>
            <button className="secondary sm" onClick={()=>go('practice',{status:'saved'})}><Bookmark size={16}/>Bookmarks</button></div>
          <p className="small">Answered counts distinct questions. Accuracy uses all checked attempts. Two correct answers in a row master a question. A miss resets its streak. Lecture bars show coverage, and focus areas use your last answer on each question. Self-checks count. The archived paper is separate.</p>
        </section>
        <section className="card pad"><BlockTitle title="Lecture coverage"/><LectureRows all/></section>
      </div>
      <div className="flow"><Mastery/><Weak/>
        <section className="card pad flow"><h2>Local backup</h2><DataActions/><button className="link danger" onClick={reset}>Reset progress</button></section>
      </div>
    </div>
    <section className="card pad more"><BlockTitle title="Session history"/>{p.sessions.length?<HistoryRows records={p.sessions}/>:<p>Complete a practice set or mock to see your history here.</p>}</section></>;
}