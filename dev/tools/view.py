import sys,json,base64,threading,http.server,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
open('dist/viewer.html','w').write('<body><script src=viewer.js></script>')
shots=json.loads(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page();g.on('console',lambda m:print(m.text[:900]) if m.type=='error' else 0);g.on('pageerror',lambda e:print(e));g.goto(f'http://127.0.0.1:{srv.server_port}/viewer.html');g.wait_for_function('window.ready')
    for f,a in shots.items():open(f,'wb').write(base64.b64decode(g.evaluate('a=>go(...a)',a).split(',')[1]))
