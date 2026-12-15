const headers={'Cache-Control':'no-store'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  if(!url.pathname.startsWith('/api/voice/'))return env.ASSETS.fetch(req);
  if(url.pathname==='/api/voice/status'&&req.method==='GET')return reply({ready:!!env.AI});
  if(url.pathname!=='/api/voice/transcribe'||req.method!=='POST')return reply({},404);
  if(req.headers.get('Origin')!==url.origin||req.headers.get('X-Voice-Consent')!=='yes')return reply({},403);
  const n=Number(req.headers.get('content-length'));
  if(!Number.isInteger(n)||n<6444||n>800044||req.headers.get('content-type')!=='audio/wav')return reply({},413);
  const bytes=new Uint8Array(await req.arrayBuffer()),d=new DataView(bytes.buffer);
  if(bytes.length!==n||d.getUint32(0)!==0x52494646||d.getUint32(8)!==0x57415645||d.getUint32(24,true)!==16000||d.getUint16(22,true)!==1||d.getUint16(34,true)!==16||d.getUint32(40,true)!==n-44)return reply({},400);
  let raw='';
  for(let i=0;i<n;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  try{
   const result=await env.AI.run('@cf/openai/whisper-large-v3-turbo',{audio:btoa(raw),language:'ar',task:'transcribe',vad_filter:true,condition_on_previous_text:false,...(req.headers.get('X-Menu')==='1'?{initial_prompt:'طلب من محل دواجن بالمصري. بانيه، أوراك، دبابيس، بط مسكوفي، فراخ بيضا، ساسو، أرانب، كبد وقوانص.'}:{})});
   return reply({text:result.text?.trim()||''});
  }catch{return reply({error:'unavailable'},503)}
 }
};