# Measures the slider of roarstars.com in this computer's own browser, several versions one after the other.
import http.server, os, threading, subprocess
D = os.path.dirname(os.path.abspath(__file__))
ONLY = 'main > :not(:has(.sr)), footer, main > :has(.sr) ~ *, .lb, .lt, .dk{display:none!important}'
V = {'1 live': ('old', '', 0), '2 small pictures': ('old', '', 1), '3 no turn': ('flat', '.sx{perspective:none!important}', 0),
     '4 small, no turn, no light': ('flat', '.sx{perspective:none!important}.gl:not(.ft){display:none!important}', 1), '5 slider alone': ('old', ONLY, 0),
     '6 scroll': ('scr', '', 0), '7 scroll small': ('scr', '', 1), '8 small box': ('box', '.sw{display:none!important}', 0), '9 lighter small': ('new', '', 1), '10 live again': ('old', '', 0)}
N = list(V)
JS = open(os.path.join(D, 'probe.js')).read()
def get(u):
    r = subprocess.run(['curl', '-sS', '-D', '-', '--max-time', '20', 'https://roarstars.com' + u], capture_output=True).stdout
    h, b = r.split(b'\r\n\r\n', 1)
    while h.startswith(b'HTTP/1.1 200 Conn') or h.startswith(b'HTTP/1.0 200 Conn'): h, b = b.split(b'\r\n\r\n', 1)
    t = [l.split(b':', 1)[1].strip().decode() for l in h.split(b'\r\n') if l.lower().startswith(b'content-type')]
    return b, (t or ['text/plain'])[0]
C = {}
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        p, _, q = s.path.partition('?')
        if p == '/' or p.startswith('/t/'):
            i = int(p[3:] or 0) if p != '/' else 0; b, t = get('/'); k, css, sm = V[N[i]]; b = b.replace(b'78vw, 920px', b'78vw, 450px') if sm else b
            b = b.replace(b'/assets/store.js?', b'/js-%s.js?' % (b'scr' if k == 'box' else k.encode())); b = b.replace(b'/assets/store.css?', b'/css-scr.css?') if k == 'scr' else b; b = b.replace(b'</body>', ('<style>%s</style><script>const NAME=%r,NEXT=%r;%s</script></body>' % (css, N[i], '/t/%d' % (i + 1) if i + 1 < len(N) else '', JS)).encode())
        elif p.startswith(('/js-', '/css-')): b, t = open(os.path.join(D, os.path.basename(p)), 'rb').read(), 'text/css' if p.startswith('/css') else 'text/javascript'
        else:
            if s.path not in C: C[s.path] = get(s.path)
            b, t = C[s.path]
        s.send_response(200); s.send_header('content-type', t); s.send_header('content-length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_POST(s):
        x = s.rfile.read(int(s.headers['content-length'])).decode(); open(os.path.join(D, 'r.txt'), 'a').write(x + '\n'); s.send_response(204); s.end_headers()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8765), H).serve_forever()
