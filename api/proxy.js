const backend='https://sanctuary-unity-attendance.thankgododiawa6.workers.dev';
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  const path=req.query.route;
  if(typeof path!=='string'||! /^[a-zA-Z0-9_/-]+$/.test(path)||!['GET','POST'].includes(req.method))return res.status(400).json({error:'Invalid request'});
  if(req.method==='POST'&&req.headers.origin!=='https://'+req.headers.host)return res.status(403).json({error:'Request not allowed'});
  const url=new URL('/api/'+path,backend);
  for(const [k,v] of Object.entries(req.query))if(k!=='route')for(const item of [].concat(v))url.searchParams.append(k,item);
  const headers={'Accept':'application/json'};
  if(req.headers.cookie)headers.Cookie=req.headers.cookie;
  if(req.method==='POST'){headers.Origin=backend;headers['Content-Type']='application/json';if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).json({error:'JSON required'});}
  try{
    const body=req.method==='POST'?(typeof req.body==='string'?req.body:JSON.stringify(req.body)):undefined;
    if(body&&Buffer.byteLength(body)>16000)return res.status(413).json({error:'Request too large'});
    const upstream=await fetch(url,{method:req.method,headers,body,redirect:'manual'});
    for(const name of ['content-type','content-disposition','set-cookie','retry-after','x-content-type-options']){const value=upstream.headers.get(name);if(value)res.setHeader(name,value);}
    return res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()));
  }catch{return res.status(502).json({error:'Attendance service unavailable. Try again shortly.'});}
}
