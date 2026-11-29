"""Serve only SENTINEL's build and test fixtures for isolated browser QA."""
import http.server
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / "dist"
FIXTURES = ROOT / "tests" / "preview"
OUTAGE = FIXTURES / ".origin-outage"


class Preview(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BUILD), **kwargs)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/qa-network":
            self.send_response(503 if OUTAGE.exists() else 200)
            self.end_headers()
            return
        if path == "/qa-storage.js":
            source = (BUILD / "storage.js").read_text().replace(
                "'sentinel-workspace-v1'", "'sentinel-qa-transaction-fixture'"
            )
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript")
            self.end_headers()
            self.wfile.write(source.encode())
            return
        if path in {"/qa.html", "/qa.js"}:
            body = (FIXTURES / path[1:]).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript" if path.endswith(".js") else "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(body)
            return
        if OUTAGE.exists():
            self.send_error(503, "SENTINEL QA: application origin unavailable")
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


http.server.ThreadingHTTPServer(("0.0.0.0", 4173), Preview).serve_forever()
