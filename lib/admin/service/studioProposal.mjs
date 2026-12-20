// The language model is an untrusted planner. Validate its complete call, including nested arrays.
import {fromJSONSchema} from 'zod';

export function validateProposal(result,tools){
  const calls=result?.message?.tool_calls;
  if(result?.done!==true||!Array.isArray(calls)||!calls.length||calls.length>3)throw Error('No valid tool calls');
  const allowed=new Map(tools.map(t=>[t.function.name,t.function.parameters]));
  return calls.map(call=>{
    const f=call?.function,schema=allowed.get(f?.name);
    if(!schema||!f.arguments||Array.isArray(f.arguments)||typeof f.arguments!=='object')throw Error('Invalid tool proposal');
    // Free-form request bodies still have to be plain, bounded JSON.
    let budget=350;
    function check(v,depth){
      if(--budget<0||depth>7||typeof v==='string'&&v.length>8192||
        typeof v==='number'&&!Number.isFinite(v))throw Error('Tool arguments exceed limits');
      if(!v||typeof v!=='object')return;
      if(!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype)throw Error('Invalid tool record');
      for(const [k,value] of Object.entries(v)){
        if(['__proto__','constructor','prototype'].includes(k)||k.length>180)throw Error('Invalid tool field');
        check(value,depth+1);
      }
    }
    check(f.arguments,0);
    const parsed=fromJSONSchema(schema).safeParse(f.arguments);
    if(!parsed.success)throw Error('Invalid tool arguments');
    return {name:f.name,args:parsed.data};
  });
}
