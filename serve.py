"""
Hardened zero-dependency local HTTP preview server for MONOLIT STUDIO.
Binds strictly to 127.0.0.1 (loopback only), blocks path traversal,
disables directory listings, and sends strict security headers.
"""
import argparse
import http.server
import os
import posixpath
import socketserver
import urllib.parse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))

CSP_HEADER = (
    "default-src 'self'; "
    "img-src 'self' data:; "
    "style-src 'self'; "
    "script-src 'self'; "
    "font-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'self'; "
    "frame-ancestors 'none'"
)


class HardenedHandler(http.server.SimpleHTTPRequestHandler):
    # Windows kayıt defterine bağlı kalmadan doğru içerik türleri
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".mp3": "audio/mpeg",
        ".svg": "image/svg+xml",
        ".js": "text/javascript",
        ".css": "text/css",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Content-Security-Policy", CSP_HEADER)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def translate_path(self, path):
        raw = urllib.parse.unquote(path.split("?", 1)[0].split("#", 1)[0])
        if ".." in raw.split("/") or "\\" in raw:
            return os.path.join(ROOT_DIR, "__forbidden__")
        cleaned = posixpath.normpath(raw)
        if cleaned == "/":
            cleaned = "/index.html"
        rel = cleaned.lstrip("/")
        full = os.path.abspath(os.path.join(ROOT_DIR, rel))
        if not full.startswith(ROOT_DIR + os.sep) and full != os.path.join(ROOT_DIR, "index.html"):
            return os.path.join(ROOT_DIR, "__forbidden__")
        return full

    def list_directory(self, path):
        self.send_error(403, "Directory listing disabled")
        return None

    def do_GET(self):
        target = self.translate_path(self.path)
        if target.endswith("__forbidden__"):
            self.send_error(403, "Forbidden")
            return
        if os.path.isdir(target):
            self.send_error(403, "Directory listing disabled")
            return
        super().do_GET()

    def log_message(self, fmt, *args):
        # Quiet clean logs without leaking noisy info
        pass


class ReuseAddrTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    # Aynı anda birden çok isteğe yanıt ver (23 tablo paralel yüklensin)
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Hardened local preview server")
    parser.add_argument("--port", type=int, default=8088, help="Loopback port")
    args = parser.parse_args()
    with ReuseAddrTCPServer(("127.0.0.1", args.port), HardenedHandler) as httpd:
        print(f"MONOLIT STUDIO local server listening at http://127.0.0.1:{args.port}/")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
