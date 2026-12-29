import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reserve, remainingCalls, maxCalls} from '../src/lib/tutor-budget.js';

function store(initial){
  let used=initial;
  return {
    read:async()=>({statusCode:200,blob:{etag:String(used)},stream:JSON.stringify({used})}),
    write:async(_,json,options)=>{
      if(options.ifMatch!==String(used))throw Error('Concurrent update');
      used=JSON.parse(json).used;
    }
  };
}
test('shared allowance carries forward and only one concurrent caller can reserve the last slot',async()=>{
  const shared=store(4);
  assert.equal(maxCalls,198);
  assert.equal(await remainingCalls(shared.read),194);
  for(let left=193;left>0;left--)assert.equal(await reserve(shared),left);
  const requests=await Promise.allSettled(Array.from({length:25},()=>reserve(shared)));
  assert.equal(requests.filter(r=>r.status==='fulfilled'&&r.value===0).length,1);
  assert.equal(await reserve(shared),null);
  assert.equal(await remainingCalls(shared.read),0);
});
test('missing, corrupt or unwritable ledgers do not authorize a request',async()=>{
  await assert.rejects(reserve({read:async()=>null,write:async()=>{}}));
  for(const value of [0,3,4.5,'5',null])await assert.rejects(reserve(store(value)));
  await assert.rejects(reserve({...store(50),write:async()=>{throw Error('Unavailable')}}));
});
