import { lecture1Questions } from './lecture1.js';
import { lecture2Questions } from './lecture2.js';
import { lecture3Questions } from './lecture3.js';
import { lecture4Questions } from './lecture4.js';
import { lecture5Questions } from './lecture5.js';
import { modules, topicFor, topicById } from './course-content.js';
import { sheets } from './sheets.js';
import { paper } from './paper.js';
import { recall } from './recall.js';

export const types = {mcq:'Multiple choice',tf:'True / False',short:'Short answer',case:'Scenario'};
export const sources = {lecture:'Lecture practice',sheet:'Course sheets',check:'Lecture 4 check',recall:'Recall & cases',paper:'Archived paper'};
const old = [...lecture1Questions,...lecture2Questions,...lecture3Questions,...lecture4Questions,...lecture5Questions];
const checkRefs = { 'l4-04':1,'l4-03':2,'l4-10':3,'l4-20':4,'l4-23':5,'l4-24':6,'l4-21':8 };
const checkLabel = i => 'Lecture 4 check · Q'+i+' · PDF p. '+(i<=5?23:24);
const lecture = old.map(q => ({...q, n:Number(q.moduleId.split('-')[1]),type:'mcq',group:'lecture',check:checkRefs[q.id],ref:checkRefs[q.id]?checkLabel(checkRefs[q.id]):''}));

function create(id,n,page,prompt,options,answer,explanation,group,type,difficulty,ref='') {
  const module = modules[n-1], topic=topicFor(n,page);
  const choices=options.map((text,i)=>({text,id:id+'-'+i}));
  const source={pdf:module.pdf,page,section:topicById[topic].title};
  return {id,n,topic,source,moduleId:module.id,prompt,choices,correctChoiceId:choices[answer]?.id,explanation,group,type,difficulty,ref};
}
const difficulty = (prompt,n)=> /proxy|metric|disparate|oversight|distinguish|compare|false.positive|canons|feedback loop|statistical|proportionality/i.test(prompt)?'Hard':
  /case study|example|when |how |which step|what risk|which stage|why |dilemma/i.test(prompt)||n>130?'Medium':'Easy';
const sheetQuestions=sheets.map(([n,i,p,page,q,opts,a,why])=>({
  ...create('s'+n+'-'+i,n,page,q,opts,a,why,'sheet','mcq',difficulty(q,q.length),
     'Sheet '+n+' · Q'+i+(n===9&&i===8?' & Q11':'')+' · PDF p. '+p), number:i
}));
const checks=[
  [7,13,'SHAP and LIME are examples of:', ['Data collection methods','Explainable AI (XAI) techniques','Encryption algorithms','Human oversight levels'],'Both explain predictions. LIME builds a local approximation and SHAP assigns feature contributions.'],
  [9,14,'Accountability in AI primarily addresses:', ['How fast a model runs','Who is responsible for a system’s decisions and impacts','The cost of training a model','The programming language used'],'Accountability requires named responsibility and a way to investigate and correct harm.'],
  [10,8,'Amazon scrapped its AI recruiting tool because it:', ['Was too slow','Downgraded résumés with terms associated with women','Was too expensive','Had no training data'],'Removing specific terms did not guarantee that other correlated proxies would disappear.']
].map(([i,p,q,opts,why])=>({...create('check-'+i,4,p,q,opts,1,why,'check','mcq','Medium',checkLabel(i)),check:i}));
const applied=recall.flatMap(r=>[
  create('short-'+r.n,r.n,r.page,r.ask,[],null,r.answer,'recall','short','Medium'),
  create('case-'+r.n,r.n,r.casePage,r.scenario,[],null,r.solution,'recall','case','Hard'),
  create('tf-'+r.n,r.n,r.tfPage,r.statement,['True','False'],r.truth?0:1,r.reason,'recall','tf','Medium')
]);

// Keep old IDs for saved attempts. Equivalent variants share a family for sampling.
const pairs = {
  1:{4:4,6:5,11:7,13:9,14:11,18:13},
  2:{2:5,5:3,10:8,11:9,13:12,17:13,19:21,22:16,23:22},
  3:{12:4,14:5,18:9,21:13,23:15,25:20,26:22},
  4:{1:1,4:5,5:6,10:21,12:24,15:18,17:7,20:15,21:16,23:20,26:22},
  5:{2:1,3:6,4:5,5:8,20:18,26:20}
};
const variants = {'s10-3':'s1-9','s3-2':'s1-9','s10-2':'s1-7','s10-5':'s8-16','s9-5':'s8-16','s9-16':'l4-11','s9-18':'l4-13','s9-20':'l4-22','check-10':'s4-6','check-9':'s4-14'};
for (const [n,relations] of Object.entries(pairs)) for(const [i,j] of Object.entries(relations)) variants['s'+n+'-'+i]='l'+n+'-'+String(j).padStart(2,'0');
export const questions=[...sheetQuestions,...lecture,...checks,...applied].map(q=>({...q,family:variants[q.id]||q.id}));
export const pastPaper=paper.map(([n,page,q,opts,a,verified,why],index)=>{
  const i=index+1;
  const item=create('past-'+i,n,page,q,opts,a,why,'paper',i<=60?'mcq':'tf',difficulty(q,q.length),'Model B · Q'+i);
  return {...item,number:i,unverified:!verified,mark:!verified?item.choices[a].text:null,correctChoiceId:verified?item.correctChoiceId:null};
});
export const questionsById = Object.fromEntries([...questions,...pastPaper].map(q=>[q.id,q]));
export const answerText=q=>q.unverified?'Unverified':q.choices.find(c=>c.id===q.correctChoiceId)?.text||q.explanation;
export const citation=q=>[q.ref,(q.unverified?'Related reading · ':'')+'Lecture '+q.n+' · PDF p. '+q.source.page].filter(Boolean).join('  /  ');
export const written=q=>q.type==='case'||q.type==='short';
export const coursePool=(list)=>list.filter(q=>!written(q));
