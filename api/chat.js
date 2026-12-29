import {createHash,timingSafeEqual} from 'node:crypto';
import {reserve, model, outputLimit, inputBytes} from '../src/lib/tutor-budget.js';
import { formatSource, summaries } from '../src/data/course-content.js';

const stopWords = new Set(['about','after','also','and','are','can','could','does','from','have','help','into','what','when','where','which','with','would','your','this','that','the','why','how','explain','please','tell','give','some','more','than','then','them','they','their','was','were','will','should','course','lecture','pdf','notes','five','four','three','two','one','first','second','third','fourth','fifth']);

function requestedLectureNumber(query) {
  const numberWords = { one: 1, two: 2, three: 3, four: 4, five: 5, first: 1, second: 2, third: 3, fourth: 4, fifth: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
  const match = query.match(/\b(?:lecture|module|lec)\s*(?:number\s*)?(10|[1-9]|six|seven|eight|nine|ten|sixth|seventh|eighth|ninth|tenth|one|two|three|four|five|first|second|third|fourth|fifth)\b/i);
  if (!match) return null;
  const value = match[1].toLowerCase();
  return Number(value) || numberWords[value] || null;
}

function retrieve(query, limit = 3) {
  const lectureNumber = requestedLectureNumber(query);
  if (lectureNumber) {
    return summaries.filter((item) => item.moduleId === `lecture-${lectureNumber}`);
  }
  const words = [...new Set(query.toLowerCase().match(/[a-z0-9-]{3,}/g) || [])].filter((word) => !stopWords.has(word));
  if (!words.length) return [];
  return summaries.map((item) => {
    const text = `${item.title} ${item.summary} ${item.sources.map((source) => source.section).join(' ')}`.toLowerCase();
    const score = words.reduce((total, word) => total + (text.includes(word) ? (item.title.toLowerCase().includes(word) ? 3 : 1) : 0), 0);
    return { item, score };
  }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((entry) => entry.item);
}

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  const allowedOrigin = 'https://zoghby-ctrl.github.io';
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Origin');
  if(req.headers.origin!==allowedOrigin) return sendJson(res,403,{error:'Origin denied'});
  res.setHeader('Access-Control-Allow-Origin',allowedOrigin);
  if(req.method==='OPTIONS'){
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Tutor-Pass');
    res.statusCode=204;
    return res.end();
  }
  if(req.method!=='POST')return sendJson(res,405,{error:'Use POST.'});
  const hash=process.env.TUTOR_PASS_HASH?.trim();
  const pass=req.headers['x-tutor-pass'];
  if(!hash || !/^[a-f0-9]{64}$/.test(hash) || typeof pass!=='string' || !/^[a-f0-9]{24}$/.test(pass) ||
    !timingSafeEqual(Buffer.from(hash,'hex'),createHash('sha256').update(pass).digest())){
    return sendJson(res,401,{error:'Tutor pass required.'});
  }
  const key=process.env.PRACTICEETHICS_OPENAI_KEY?.trim();
  if(!key || !process.env.BLOB_READ_WRITE_TOKEN) return sendJson(res,503,{error:'Tutor setup is incomplete.'});

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1800) : '';
  if (!message) return sendJson(res, 400, { error: 'A question is required.' });
  if (/\b(?:what|which) (?:ai )?model (?:are|is) (?:you|the (?:ai )?tutor) (?:using|running|powered by)\b/i.test(message)) {
    return sendJson(res, 200, { answer: `This AI Tutor is configured to use OpenAI’s ${model} model. That’s server configuration, not information from the lecture PDFs.`, citations: [] });
  }

  const relevant = retrieve(message, 3);

  const sourceContext = relevant.map((item) => {
    const references = item.sources.map(formatSource).join('\n');
    return `TOPIC: ${item.title}\nSUMMARY: ${item.summary}\nREFERENCES:\n${references}`;
  }).join('\n\n---\n\n') || 'No matching lecture summary was retrieved for this question.';
  const directAnswerRequest = /\b(which (?:option|choice|answer)|correct answer|give me the answer|just the answer|what should i select|is (?:a|b|c|d) correct)\b/i.test(message)
    || ((message.match(/\b[A-D][).:]/g) || []).length >= 3);

  const instructions = `You are a helpful university Ethics tutor. The supplied lecture summaries are the primary course source, but you are not restricted to repeating them. Explain ideas clearly in your own words, use simple examples or analogies when useful, and connect related ideas. When asked to explain or summarize a whole lecture, synthesize the supplied summaries for that lecture into a concise overview.

For claims supported by the supplied course context, cite the exact PDF filename, physical page, and section. If you add general background that is not stated in the PDFs, label that part “Supplemental background” and never present it as course material. If the PDFs do not cover a question, do not stop at a refusal: briefly say the course notes do not cover it, then give a careful general explanation labeled as supplemental. Do not fabricate PDF citations. Keep answers focused, usually under 200 words.

If the learner asks you to select or reveal a multiple-choice answer, do not give the option or answer key. Offer a short hint or explain the relevant idea so they can reason through it themselves.

COURSE SUMMARY CONTEXT:
${sourceContext}`;

  const history = Array.isArray(body.history) ? body.history.slice(-4,-1) : [];
  const input = history.filter(entry=>typeof entry?.content==='string' && entry.content.trim()).map(entry=>({
    role:entry.role==='assistant'?'assistant':'user', content:entry.content.slice(0,700)
  }));
  input.push({role:'user',content:message});
  const size = ()=>Buffer.byteLength(instructions)+Buffer.byteLength(JSON.stringify(input));
  while(size()>inputBytes && input.length>1) input.shift();
  if(size()>inputBytes) return sendJson(res,413,{error:'Shorten the question.'});

  if (directAnswerRequest) {
    const source = relevant[0]?.sources[0];
    return sendJson(res, 200, {
      answer: relevant.length
        ? `I can help you reason it out, but I won’t select a quiz option before you submit. Which principle or definition from “${relevant[0].title}” best matches the situation?`
        : 'I can help with a hint, but I won’t choose an answer before you submit. What course idea do you think the question is testing?',
      citations: source ? [source] : [],
    });
  }

  let remaining;
  try { remaining=await reserve(); }
  catch { return sendJson(res,503,{error:'Budget unavailable. No request sent.'}); }
  if(remaining===null)return sendJson(res,429,{error:'Tutor allowance exhausted.'});
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', signal:AbortSignal.timeout(35000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, service_tier:'default', store:false, reasoning: { effort: 'low' }, instructions, input, max_output_tokens: outputLimit }),
    });
    if (!response.ok) {
      console.error('OpenAI Responses API request failed:', response.status);
      return sendJson(res, 502, { error: 'The AI tutor could not complete the request.' });
    }
    const data = await response.json();
    const answer = (data.output || [])
      .filter((item) => item.type === 'message')
      .flatMap((item) => item.content || [])
      .filter((part) => part.type === 'output_text')
      .map((part) => part.text)
      .join('\n')
      .trim();
    if (!answer) return sendJson(res, 502, { error: 'The AI tutor returned an empty response.' });
    const citations = [...new Map(relevant.flatMap((item) => item.sources).map((source) => [formatSource(source), source])).values()].slice(0, 6);
    return sendJson(res, 200, { answer, citations, remaining, ai:true });
  } catch {
    return sendJson(res, 502, { error: 'The AI tutor is temporarily unavailable.' });
  }
}
