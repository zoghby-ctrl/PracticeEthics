import {questions,questionsById, pastPaper, written} from '../data/questions.js';
import {summaries,modules} from '../data/course-content.js';

const STORAGE_KEY = 'ethics-revision-progress-v1';
const isCurrent = id=>Object.hasOwn(questionsById,id) && questionsById[id].group!=='paper';
const unique = ids=>[...new Set(ids)];
export function emptyProgress() {
  return {version:2,attempts:[],sessions:[],paperHistory:[],bookmarks:[],read:[],checked:[],settings:{},active:null};
}
const validDate = d=>typeof d==='string' && Number.isFinite(Date.parse(d));
const validRecord = (s,past) => s && typeof s.id==='string' && typeof s.kind==='string' && typeof s.topicName==='string' &&
  validDate(s.completedAt) && Number.isInteger(s.total) && Number.isInteger(s.score) && s.score>=0 && s.total>=s.score &&
  Array.isArray(s.questionIds) && s.questionIds.every(id=>past ? pastPaper.some(q=>q.id===id) : isCurrent(id)) &&
  (!s.answers || s.questionIds.every(id=>{
    const a=s.answers[id];
    return !a || (typeof a.selectedChoiceId==='string' && (typeof a.correct==='boolean'||a.correct===null));
  }));
export function normalize(raw) {
  if (!raw || !Array.isArray(raw.attempts) || !Array.isArray(raw.sessions) ||
    !raw.attempts.every(a=>a && isCurrent(a.questionId) && typeof a.correct==='boolean' && validDate(a.at)) ||
    !raw.sessions.every(s=>validRecord(s,false)) || !(raw.paperHistory??[]).every(s=>validRecord(s,true)))
    throw Error('This file does not contain compatible PracticeEthics progress.');
  const p={...emptyProgress(),...raw,version:2};
  p.bookmarks=unique(p.bookmarks.filter(isCurrent));
  p.read=unique(p.read.filter(id=>modules.some(m=>m.id===id)));
  p.checked=unique(p.checked.filter(id=>Number.isInteger(id)&&id>0&&id<=10));
  if(!p.settings || typeof p.settings!=='object') p.settings={};
  if(!validDate(p.settings.exam)) delete p.settings.exam;
  if(!['light','dark'].includes(p.settings.theme)) delete p.settings.theme;
  const s=p.active;
  if(s && (!Array.isArray(s.items) || !s.items[s.index] || !Number.isInteger(s.index) ||
    !['practice','mock','paper'].includes(s.kind) || typeof s.topicName!=='string' || !s.answers || !s.values ||
    !Array.isArray(s.flags) || (s.deadline!==null&&!Number.isFinite(s.deadline)) ||
    !s.items.every(({questionId:id,choiceOrder})=>Object.hasOwn(questionsById,id) &&
      (s.kind==='paper')===(questionsById[id].group==='paper') &&
      Array.isArray(choiceOrder) && choiceOrder.length===questionsById[id].choices.length &&
      choiceOrder.every(c=>questionsById[id].choices.some(x=>x.id===c)) &&
      typeof (s.values[id]??'')==='string' && (!s.answers[id]||typeof s.answers[id].correct==='boolean'))))
    throw Error('This saved session is incomplete.');
  return p;
}
export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return {progress:raw?normalize(JSON.parse(raw)):emptyProgress(),persistent:true};
  } catch { return {progress:emptyProgress(),persistent:false}; }
}
export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {return false;}
}
export function recordAttempt(progress, attempt) {
  return { ...progress, attempts: [...progress.attempts, attempt] };
}
export function recordSession(progress, session) {
  const key=session.kind==='paper'?'paperHistory':'sessions';
  return {...progress,[key]:[session,...progress[key]].slice(0,60),active:null};
}
export const toggle=(arr,id)=>arr.includes(id)?arr.filter(v=>v!==id):[...arr,id];
export const pct=(n,d)=>d?Math.round(n/d*100):0;
export function metrics(p) {
  const latest=new Map(),run=new Map();
  const rewarded=new Set(), mastered=new Set();
  let right=0;
  for(const a of p.attempts){
    if (!isCurrent(a.questionId)) continue;
    right+=Number(a.correct);
    if(a.correct){
      rewarded.add(a.questionId);
      if(run.get(a.questionId)) mastered.add(a.questionId);
    }
    latest.set(a.questionId,a);
    run.set(a.questionId,a.correct?(run.get(a.questionId)||0)+1:0);
  }
  const mastery=questions.filter(q=>run.get(q.id)>=2).length;
  const missed=[...latest.values()].filter(a=>!a.correct).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).map(a=>a.questionId);
  const groupStats=(pool)=>{
    const tried=pool.filter(q=>latest.has(q.id));
    const errors=tried.filter(q=>!latest.get(q.id).correct);
    return {total:pool.length,tried:tried.length,errors,accuracy:pct(tried.length-errors.length,tried.length)};
  };
  const weak=summaries.map(t=>({...t,...groupStats(questions.filter(q=>q.topic===t.id))}))
    .filter(t=>t.errors.length).sort((a,b)=>a.accuracy-b.accuracy || b.errors.length-a.errors.length);
  const lectures=modules.map(m=>({...m,...groupStats(questions.filter(q=>q.moduleId===m.id))}));
  const xp=10*rewarded.size+5*mastered.size;
  return {xp,level:1+Math.floor(xp/200),right,run,latest,weak,lectures,missed,mastery,coverage:latest.size,accuracy:pct(right,p.attempts.length),attempts:p.attempts.length};
}
export function exportProgress(p) {
  const data=new Blob([JSON.stringify({application:'PracticeEthics',version:2,progress:p},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(data), a=document.createElement('a');
  a.href=url; a.download='PracticeEthics-'+new Date().toISOString().slice(0,10)+'.json';
  a.click(); setTimeout(()=>URL.revokeObjectURL(url),1500);
}
export function answerFor(q,value,mark) {
  const correct=q.unverified?null:written(q)?!!mark:q.correctChoiceId===value;
  return {questionId:q.id,topicId:q.topic,selectedChoiceId:value||'',correct,at:new Date().toISOString()};
}
export function finish(p,s){
  const exam=s.kind!=='practice', past=s.kind==='paper', answers={...s.answers};
  let progress=p;
  const ids=s.items.map(x=>x.questionId);
  for(const id of ids){
    const q=questionsById[id];
    if(!exam && answers[id]) continue;
    answers[id]=answerFor(q,s.values[id]);
    if(!past) progress=recordAttempt(progress,answers[id]);
  }
  const graded=ids.filter(id=>!questionsById[id].unverified);
  const record={id:'session-'+Date.now(),kind:s.kind,topicName:s.topicName,questionIds:ids,answers,
    score:graded.filter(id=>answers[id].correct).length,total:graded.length,completedAt:new Date().toISOString()};
  return {updated:recordSession(progress,record),record};
}