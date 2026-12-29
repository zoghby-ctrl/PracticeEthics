import {get, put} from '@vercel/blob';

// Never import this module into the client. Each paid call first reserves half
// a cent permanently. No clock-based reset, refunds, or automatic retries.
export const model = 'gpt-5.4-nano-2026-03-17';
export const outputLimit = 750;
export const inputBytes = 10000;
const budgetMills = 990, reserveMills = 5;
export const maxCalls = Math.floor(budgetMills / reserveMills);
const ledger = 'practiceethics/tutor-v1.json';
const options = {access:'private', addRandomSuffix:false, contentType:'application/json'};

// Text only, standard service. Bound text tokens by UTF-8 bytes and allow
// 2,000 more for framing. At $0.20/$1.25 per million tokens the upper estimate
// is under $0.0034, below the $0.005 reservation. Revisit before model/price changes.
// The shared ledger already exists. Never reinitialize it if it disappears.
async function readBudget(read){
  const current=await read(ledger,{access:'private',useCache:false});
  if(current?.statusCode!==200 || !current.blob?.etag) throw Error('Budget unavailable');
  const {used}=await new Response(current.stream).json();
  // Four attempts were already reserved before opening access to the class.
  if(!Number.isSafeInteger(used) || used<4) throw Error('Invalid budget');
  return {used,etag:current.blob.etag};
}

export async function remainingCalls(read=get){
  const {used}=await readBudget(read);
  return Math.max(0,maxCalls-used);
}

export async function reserve({read=get,write=put}={}){
  const {used,etag}=await readBudget(read);
  if(used>=maxCalls)return null;
  // Only one writer can consume this version, even across server instances.
  await write(ledger,JSON.stringify({used:used+1}),{...options,allowOverwrite:true,ifMatch:etag});
  return maxCalls-used-1;
}
