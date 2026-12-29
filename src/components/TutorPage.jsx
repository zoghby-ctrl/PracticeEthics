import { useEffect, useRef, useState } from 'react';
import { modules, summaries } from '../data/course-content.js';
import { CitationList, Icon, PageIntro } from './ui.jsx';

const stopWords = new Set(['about','after','also','and','are','can','could','does','from','have','help','into','what','when','where','which','with','would','your','this','that','the','why','how','explain','please','tell','give','some','more','than','then','them','they','their','was','were','will','should','course','lecture','pdf','notes']);
const aiEndpointEnabled = import.meta.env.VITE_AI_ENDPOINT_ENABLED === 'true';
const aiApiBaseUrl = (import.meta.env.VITE_AI_API_BASE_URL || '').replace(/\/$/, '');
// Clean up credentials left by earlier versions, including old bookmarks.
try { sessionStorage.removeItem('practiceethics:tutor'); } catch {}
if(window.location.hash.startsWith('#tutor=')) window.history.replaceState(null,'','#tutor');
export const openTutor=window.location.hash==='#tutor';
const enabled=aiEndpointEnabled && !!aiApiBaseUrl;
const endpoint=aiApiBaseUrl+'/api/chat';
const isModelQuestion = (query) => /\b(?:what|which) (?:ai )?model (?:are|is) (?:you|the (?:ai )?tutor) (?:using|running|powered by)\b/i.test(query);

function requestedLecture(query) {
  const words = { one: 1, two: 2, three: 3, four: 4, five: 5, first: 1, second: 2, third: 3, fourth: 4, fifth: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
  const match = query.match(/\b(?:lecture|module|lec)\s*(?:number\s*)?(10|[1-9]|six|seven|eight|nine|ten|sixth|seventh|eighth|ninth|tenth|one|two|three|four|five|first|second|third|fourth|fifth)\b/i);
  if (!match) return null;
  const value = match[1].toLowerCase();
  return Number(value) || words[value] || null;
}

function findRelevantSummaries(query, limit = 3) {
  const words = [...new Set(query.toLowerCase().match(/[a-z0-9-]{3,}/g) || [])].filter((word) => !stopWords.has(word));
  if (!words.length) return [];
  return summaries.map((item) => {
    const searchable = `${item.title} ${item.summary} ${item.sources.map((source) => source.section).join(' ')}`.toLowerCase();
    const score = words.reduce((total, word) => total + (searchable.includes(word) ? (item.title.toLowerCase().includes(word) ? 3 : 1) : 0), 0);
    return { item, score };
  }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((entry) => entry.item);
}

function localTutorAnswer(query) {
  if (isModelQuestion(query)) return {
    content: 'This device is using the local course guide, which is not connected to an AI model. The online AI Tutor needs its server endpoint to be configured.',
    citations: [],
  };
  const lectureNumber = requestedLecture(query);
  if (lectureNumber) {
    const module = modules.find((item) => Number(item.number) === lectureNumber);
    const topics = summaries.filter((item) => item.moduleId === `lecture-${lectureNumber}`);
    if (module && topics.length) return {
      content: `Lecture ${lectureNumber}: ${module.title}\n\n${topics.map((item) => `${item.title}: ${item.summary}`).join('\n\n')}\n\nThis overview is from the lecture summaries. Ask about any topic for a closer explanation.`,
      citations: topics.flatMap((item) => item.sources).slice(0, 6),
    };
  }
  const relevant = findRelevantSummaries(query, 2);
  if (!relevant.length) return {
    content: 'I can’t find enough support for that in the course summaries, so I won’t guess. Try a named topic such as autonomy, consent, fairness, privacy, copyright, accountability, or deepfakes.',
    citations: [],
  };
  const selected = relevant[0];
  const extra = relevant.length > 1 ? `\n\nA related topic is “${relevant[1].title}.”` : '';
  return {
    content: `Local course guide: ${selected.summary}${extra}\n\nFor a quiz question, use this as a reasoning hint and submit your own choice to see the answer feedback.`,
    citations: relevant.flatMap((item) => item.sources).slice(0, 5),
  };
}

const prompts = ['How are transparency and explainability different?', 'What makes a fairness metric a value choice?', 'Why did the Therac-25 case matter?'];

export default function TutorPage({ messages, setMessages, input, setInput, isLoading, setIsLoading, mode, setMode, error, setError }) {
  const endRef = useRef(null);
  const [remaining,setRemaining]=useState(null);
  const active=enabled && remaining!==0;
  const updateRemaining=n=>{
    if(Number.isSafeInteger(n)&&n>=0)setRemaining(last=>last===null?n:Math.min(last,n));
  };
  useEffect(()=>{
    if(!enabled)return;
    const controller=new AbortController();
    fetch(endpoint,{signal:controller.signal,cache:'no-store'})
      .then(r=>r.ok?r.json():null).then(data=>updateRemaining(data?.remaining))
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);
  useEffect(() => { if (endRef.current && messages.length>1) endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, isLoading]);

  const send = async (preset = '') => {
    const text = (preset || input).trim();
    if (!text || isLoading) return;
    if (/sk-[a-zA-Z0-9_-]{12,}/.test(text)) {setError('Keep API keys out of chat. This message was not sent.');setInput('');return;}
    const userMessage = { role: 'user', content: text };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setError('');
    if (!active) {
      const fallback = localTutorAnswer(text);
      setMessages([...nextMessages, { role: 'assistant', ...fallback, mode: 'local' }]);
      setMode('local');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: nextMessages.slice(-4).map(({ role, content }) => ({ role, content })) }),
      });
      if(response.status===429)updateRemaining(0);
      if (!response.ok) throw Object.assign(new Error('Unavailable'), {status:response.status});
      const data = await response.json();
      if (!data.answer) throw new Error('The tutor did not return an answer.');
      setMessages((current) => [...current, { role: 'assistant', content: data.answer, citations: data.citations || [], mode: 'ai' }]);
      setMode(data.ai?'ai':'ready');
      updateRemaining(data.remaining);
    } catch (err) {
      const fallback = localTutorAnswer(text);
      setMessages((current) => [...current, { role: 'assistant', ...fallback, mode: 'local' }]);
      setMode('local');
      const reason={413:'Try a shorter question.',429:'The class has used all AI replies.',502:'The AI tutor couldn’t reply.',503:'The shared allowance could not be reserved. Try again shortly.'};
      setError((reason[err.status]||'The AI tutor is offline.')+' Showing local notes.');
    } finally {
      setIsLoading(false);
    }
  };

  return <div className="page-view tutor-view">
    <PageIntro eyebrow="OPTIONAL STUDY COMPANION" title="Ask the course a question." description="Get a concept explained, find a source page, or reason through a dilemma. Answers start from the ten lecture PDFs, with any extra background clearly labeled." action={<span className={`tutor-mode-badge ${active && mode === 'ai' ? 'connected' : ''}`}><span className="status-dot" />{!active || mode==='local' ? 'Local guide' : mode==='ai' ? 'AI connected' : 'AI tutor'}</span>} />
    {enabled&&<div className="card tutor-access" role="status">
      {remaining===0?'The class has used all AI requests. You can still search the lecture notes here.':<>
        {remaining===null?'Shared AI allowance':remaining+' AI request'+(remaining===1?'':'s')+' left for the whole class'}
        <small>Everyone shares one allowance. Questions and recent messages go to OpenAI. Leave out personal information.</small>
      </>}
    </div>}
    {error && <div className="tutor-connection-note"><Icon name="info" size={16} />{error}</div>}
    <div className="tutor-layout">
      <section className="chat-panel" aria-label="AI Tutor conversation">
        <div className="chat-topline"><span className="tutor-avatar"><Icon name="spark" size={18} /></span><div><strong>{active?'AI tutor':'Course guide'}</strong><span>{active ? 'OpenAI · Lecture summaries' : 'Local course-guide mode'}</span></div><span className="chat-live-dot" /></div>
        <div className="chat-messages" aria-live="polite">
          {messages.map((message, index) => <div className={`chat-message ${message.role === 'user' ? 'from-user' : 'from-tutor'}`} key={`${index}-${message.role}`}>
            {message.role === 'assistant' && <span className="message-avatar"><Icon name="spark" size={14} /></span>}
            <div className="message-content"><div className="message-bubble"><p>{message.content}</p></div>
              {message.citations?.length > 0 && <div className="message-citations"><span>COURSE REFERENCES</span><CitationList sources={message.citations} compact /></div>}
              {message.mode === 'local' && index > 0 && <span className="fallback-note">Local summary search · no external content</span>}
            </div>
          </div>)}
          {isLoading && <div className="chat-message from-tutor"><span className="message-avatar"><Icon name="spark" size={14} /></span><div className="message-content"><div className="glass-skeleton" aria-label="Tutor response loading"><span /><span /><i /></div></div></div>}
          <div ref={endRef} />
        </div>
        <form className="chat-compose" onSubmit={(event) => { event.preventDefault(); send(); }}>
          <label className="sr-only" htmlFor="tutor-input">Ask the tutor a question</label><textarea id="tutor-input" rows="1" maxLength={1800} placeholder="Ask about a course concept…" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); } }} />
          <button className="send-button" type="submit" aria-label="Send question" disabled={!input.trim() || isLoading}><Icon name="arrow" size={18} /></button>
        </form>
        <div className="chat-compose-foot"><span>Enter to send · Shift + Enter for a new line</span><span>Check important details against the cited PDF.</span></div>
      </section>
      <aside className="tutor-aside">
        <div className="tutor-aside-card"><span className="tutor-aside-icon"><Icon name="file" size={18} /></span><div className="eyebrow">SOURCE-FIRST</div><h3>Ten lecture PDFs</h3><p>The course material is the anchor. When extra context helps, the tutor labels it as supplemental background.</p></div>
        <div className="tutor-aside-card tutor-prompt-card"><div className="eyebrow">TRY ASKING</div><div className="suggestion-list">{prompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)} disabled={isLoading}>{prompt}<Icon name="arrow" size={14} /></button>)}</div></div>
        <div className="tutor-fallback"><Icon name="info" size={15} /><p>{enabled?'When the shared allowance runs out, the tutor switches to local lecture notes.':'The local guide searches your lecture notes.'} Practice and mock exams are always available.</p></div>
      </aside>
    </div>
  </div>;
}

