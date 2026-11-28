# Local test server for the RHEA site. Same as `python3 -m http.server`, but tells
# browsers not to cache, so phones on the same Wi-Fi always see the latest version.
#   python3 serve.py        → http://localhost:5173
import http.server, functools, sys, os
class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()
port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
here = os.path.dirname(os.path.abspath(__file__))
http.server.ThreadingHTTPServer(("", port), functools.partial(NoCache, directory=here)).serve_forever()
