export function GET() {
  return new Response(
    `self.addEventListener('fetch',event=>{
if(event.request.mode==='navigate' && event.request.method==='GET'){
 event.respondWith(fetch(event.request).catch(()=>new Response('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Subtrack offline</title><body style="background:#063f38;color:white;padding:10%;font:18px system-ui"><h1>Subtrack</h1><p>Reconnect to access your subscriptions.</p><a href="/dashboard" style="color:#7de9cb">Try again</a></body></html>',{headers:{'Content-Type':'text/html;charset=utf-8'}})))}
})`,
    {
      headers: {
        "Content-Type": "application/javascript",
        "Cache-Control": "no-cache",
      },
    },
  );
}
