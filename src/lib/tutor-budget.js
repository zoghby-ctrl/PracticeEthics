import {get, put} from '@vercel/blob';

// Never import this module into the client. Each paid call first reserves half
// a cent permanently. No clock-based reset, refunds, or automatic retries.
export const model = 'gpt-5-mini-2025-08-07';
export const outputLimit = 750;
export const inputBytes = 10000;
export const maxCalls = 198;
const ledger = 'practiceethics/tutor-v1.json';
const options = {access:'private', addRandomSuffix:false, contentType:'application/json'};

// Text only, standard service. Bound text tokens by UTF-8 bytes and allow
// 2,000 more for framing. At $0.25/$2 per million tokens the upper estimate
// is $0.0045, below the $0.005 reservation. Revisit before model/price changes.
export async function reserve({read=get, write=put}={}) {
  const current = await read(ledger,{access:'private',useCache:false});
  let used = 0;
  if (current !== null) {
    if (current.statusCode !== 200 || !current.blob?.etag) throw Error('Missing ledger tag');
    const record = await new Response(current.stream).json();
    if (!Number.isSafeInteger(record.used) || record.used < 1) throw Error('Invalid budget');
    used = record.used;
  }
  if (used >= maxCalls) return null;
  const condition = current ? {allowOverwrite:true,ifMatch:current.blob.etag} : {allowOverwrite:false};
  // A concurrent update or an unavailable store must prevent the API call.
  await write(ledger, JSON.stringify({used:used+1}), {...options,...condition});
  return maxCalls-used-1;
}
