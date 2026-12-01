#!/usr/bin/env python3
"""Serve ./dist locally the way Cloudflare Pages will: applies dist/_headers
(including the privacy-lock CSP) and dist/_redirects (landing redirect + SPA fallback).

    python3 scripts/serve.py [port] [bind]      # default: 8788 127.0.0.1
"""
import fnmatch, http.server, mimetypes, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")
ROOT = os.path.abspath(ROOT)
mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("text/javascript", ".js")


def parse_headers(path):
    rules, cur = [], None
    for raw in open(path, encoding="utf-8"):
        line = raw.rstrip("\n")
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line.startswith((" ", "\t")):
            cur = (line.strip(), []); rules.append(cur)
        elif cur and ":" in line:
            k, v = line.strip().split(":", 1); cur[1].append((k.strip(), v.strip()))
    return rules


def parse_redirects(path):
    out = []
    for raw in open(path, encoding="utf-8"):
        p = raw.split("#")[0].split()
        if len(p) >= 2:
            out.append((p[0], p[1], int(p[2]) if len(p) > 2 else 301))
    return out


HEADERS = parse_headers(os.path.join(ROOT, "_headers"))
REDIRECTS = parse_redirects(os.path.join(ROOT, "_redirects"))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def translate_path(self, path):
        clean = path.split("?")[0].split("#")[0]
        fs = super().translate_path(clean)
        if clean != "/" and not os.path.exists(fs):
            for src, dst, status in REDIRECTS:
                if src.endswith("*") and status == 200:      # SPA fallback
                    return os.path.join(ROOT, dst.lstrip("/"))
        return fs

    def do_GET(self):
        clean = self.path.split("?")[0]
        for src, dst, status in REDIRECTS:
            if src == clean and status in (301, 302):
                self.send_response(status); self.send_header("Location", dst); self.end_headers(); return
        super().do_GET()

    def end_headers(self):
        clean = self.path.split("?")[0]
        for pattern, items in HEADERS:
            if fnmatch.fnmatch(clean, pattern.replace("/*", "/*") if pattern != "/*" else "*"):
                for k, v in items:
                    if k.lower() == "cache-control":
                        continue
                    self.send_header(k, v)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8788
    bind = sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1"
    print(f"serving {ROOT} on http://{bind}:{port}")
    http.server.ThreadingHTTPServer((bind, port), Handler).serve_forever()
