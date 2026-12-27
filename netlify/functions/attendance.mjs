const backend = 'https://sanctuary-unity-attendance.thankgododiawa6.workers.dev';

export const config = { path: '/api/*' };

function error(message, status) {
  return Response.json({error: message}, {status, headers: {'Cache-Control':'no-store'}});
}

export default async function handler(request) {
  const incoming = new URL(request.url);
  if (!/^\/api\/[a-zA-Z0-9_/-]+$/.test(incoming.pathname) || !['GET','POST'].includes(request.method)) {
    return error('Invalid request',400);
  }
  const headers = new Headers({'Accept':'application/json'});
  const cookie = request.headers.get('cookie');
  if (cookie) headers.set('Cookie',cookie);
  let body;
  if (request.method === 'POST') {
    if (request.headers.get('origin') !== incoming.origin) return error('Request not allowed',403);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return error('JSON required',415);
    headers.set('Origin',backend);
    headers.set('Content-Type','application/json');
    body = await request.text();
    if (new TextEncoder().encode(body).length > 16000) return error('Request too large',413);
  }
  try {
    const target = new URL(incoming.pathname + incoming.search,backend);
    const upstream = await fetch(target,{method:request.method,headers,body,redirect:'manual',signal:AbortSignal.timeout(10000)});
    const outgoing = new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    for (const name of ['content-type','content-disposition','set-cookie','retry-after']) {
      const value = upstream.headers.get(name);
      if (value) outgoing.set(name,value);
    }
    return new Response(upstream.body,{status:upstream.status,headers:outgoing});
  } catch {
    return error('Attendance service unavailable. Try again shortly.',502);
  }
}
