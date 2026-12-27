"""Local-only preview of the same static site GitHub Pages serves."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import sys, threading, webbrowser
class Handler(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.sf3':'application/octet-stream','.mid':'audio/midi'}
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8000),partial(Handler,directory=str(root)))
url=f'http://127.0.0.1:{server.server_port}/'
print('Maxxia: '+url+'\nKeep this window open while playing. Ctrl+C stops the server.',flush=True)
if '--no-browser' not in sys.argv:threading.Timer(.5,lambda:webbrowser.open(url)).start()
try:server.serve_forever()
except KeyboardInterrupt:pass
finally:server.server_close()
