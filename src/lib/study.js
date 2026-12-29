import {createContext,useContext} from 'react';
import {questions,questionsById,coursePool,pastPaper} from '../data/questions.js';
import {makeShuffled} from '../components/ui.jsx';
export const Study = createContext(null);
export const useStudy=()=>useContext(Study);
export const uniqueVariants=pool=>pool.filter((q,i)=>pool.findIndex(x=>x.family===q.family)===i);
export function mixed(stats) {
  // Include every lecture, then prefer recent misses and questions not yet mastered.
  return stats.lectures.map(m=>makeShuffled(coursePool(questions).filter(q=>q.moduleId===m.id))
    .sort((a,b)=>rank(a)-rank(b))[0]);
  function rank(q){ return stats.missed.includes(q.id)?-1:stats.latest.has(q.id)?1+(stats.run.get(q.id)||0):0; }
}
export function makeSession(pool,topicName,{kind='practice',minutes=0,shuffle=true,choices=true,count=pool.length}={}){
  const past=kind==='paper';
  const candidates=past?pastPaper:shuffle?makeShuffled(pool):pool;
  const selected=kind==='mock'?uniqueVariants(candidates):candidates;
  return {kind,topicName,index:0,values:{},answers:{},flags:[],deadline:minutes?Date.now()+minutes*60000:null,
    items:selected.slice(0,count).map(q=>{
      const order=q.choices.map(c=>c.id);
      return {questionId:q.id,choiceOrder:!past&&choices&&q.type==='mcq'?makeShuffled(order):order};
    })};
}
export const fromIDs=ids=>ids.map(id=>questionsById[id]).filter(Boolean);
export const dateDefault='2026-12-30';
export function examLabel(d,now){
  const exact=d.includes('T'), when=new Date(exact?d:d+'T00:00:00');
  const day=new Date(now); day.setHours(0,0,0,0);
  const left=when-now, days=Math.round((new Date(d.slice(0,10)+'T00:00:00')-day)/86400000);
  if(exact && left>0 && left<172800000)return Math.floor(left/3600000)+'h '+Math.floor(left%3600000/60000)+'m to exam';
  if(days<0 || (exact&&left<=0)) return 'Set exam date';
  return days===0?'Exam today':days===1?'Exam tomorrow':days+' days to exam';
}
export const titleCase = text=>text.charAt(0).toUpperCase()+text.slice(1);
