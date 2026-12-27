import sys,threading,http.server,functools,base64
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def serve(d='site'):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=d));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_port
ARGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
PANO='data:image/jpeg;base64,'+base64.b64encode(open('pano.jpg','rb').read()).decode()
def errs(g,n=''):
    g.on('console',lambda m:print(n,'CON',m.text[:600]) if m.type=='error' and '404' not in m.text else 0);g.on('pageerror',lambda e:print(n,'ERR',str(e)[:900],(e.stack or '')[:500]))
def enter(g,port,pano=True,q=''):
    g.goto(f'http://127.0.0.1:{port}/index.html{q}');g.wait_for_function("window.RLB&&document.querySelector('.go')&&!document.querySelector('.go').disabled",timeout=60000)
    if pano:
        g.evaluate("""async u=>{const i=new Image();i.src=u;await i.decode();const t=new RLB.T.Texture(i);t.needsUpdate=true;RLB.bgU.uV.value=t;RLB.bgU.uPano.value=1;window.__t=t}""",PANO)
def adv(g,n,dt=.033):g.evaluate("([n,d])=>{RLB.run=false;for(let i=0;i<n;i++)RLB.frame(d)}",[n,dt])
