"""
MONOLIT STUDIO — Automated Security, Integrity, i18n, & Server Hardening Test Suite.
Runs using Python stdlib only.
"""
import html.parser
import os
import re
import subprocess
import sys
import time
import unittest
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class HTMLInspector(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.h1_count = 0
        self.imgs = []
        self.local_refs = []
        self.i18n_keys = set()
        self.inline_events = []
        self.csp_meta = None

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        if tag == "h1":
            self.h1_count += 1
        if tag == "img":
            self.imgs.append(attr_map)
        if tag in ("script", "img") and "src" in attr_map:
            self.local_refs.append(attr_map["src"])
        if tag == "link" and "href" in attr_map:
            self.local_refs.append(attr_map["href"])
        if "data-i18n" in attr_map:
            self.i18n_keys.add(attr_map["data-i18n"])
        if tag == "meta" and attr_map.get("http-equiv", "").lower() == "content-security-policy":
            self.csp_meta = attr_map.get("content", "")
        for k in attr_map:
            if k.lower().startswith("on"):
                self.inline_events.append((tag, k))


class MonolitSecurityAndIntegrityTests(unittest.TestCase):
    def setUp(self):
        with open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8") as f:
            self.html_text = f.read()
        self.inspector = HTMLInspector()
        self.inspector.feed(self.html_text)

    def test_required_artworks_and_jpeg_signatures(self):
        expected_images = [
            "venus.jpg",
            "mona-lisa.jpg",
            "adem.jpg",
            "gece-devriyesi.jpg",
            "inci-kupeli-kiz.jpg",
            "buyuk-dalga.jpg",
            "yildizli-gece.jpg",
            "ciglik.jpg",
            "kaplumbaga-terbiyecisi.jpg",
            "opucuk.jpg",
            "arnolfini.jpg",
            "son-aksam-yemegi.jpg",
            "zevkler-bahcesi.jpg",
            "atina-okulu.jpg",
            "babil-kulesi.jpg",
            "las-meninas.jpg",
            "sisli-deniz.jpg",
            "medusa.jpg",
            "ozgurluk.jpg",
            "izlenim.jpg",
            "grande-jatte.jpg",
            "aycicekleri.jpg",
            "gece-kuslari.jpg",
        ]
        for name in expected_images:
            path = os.path.join(ROOT, "assets", "art", name)
            self.assertTrue(os.path.isfile(path), f"Missing image: {path}")
            with open(path, "rb") as f:
                header = f.read(3)
            self.assertEqual(header, b"\xff\xd8\xff", f"Invalid JPEG header in {name}")
            # Sayfa hafif kalsın: her tablo 700 KB altında olmalı
            self.assertLess(os.path.getsize(path), 700 * 1024, f"Image too heavy: {name}")

    def test_all_referenced_images_exist(self):
        pattern = r"assets/(?:images|art)/[\w\-]+\.\w+"
        refs = set(re.findall(pattern, self.html_text))
        with open(os.path.join(ROOT, "scripts", "data.js"), "r", encoding="utf-8") as f:
            refs |= set(re.findall(pattern, f.read()))
        self.assertGreaterEqual(len(refs), 23, "Expected at least 23 artwork references")
        for ref in refs:
            self.assertTrue(os.path.isfile(os.path.join(ROOT, ref.replace("/", os.sep))), f"Missing: {ref}")

    def test_artwork_data_complete(self):
        with open(os.path.join(ROOT, "scripts", "data.js"), "r", encoding="utf-8") as f:
            src = f.read()
        # Salon listesi ile eser listesini ayır
        salons_src, artworks_src = src.split("const ARTWORKS", 1)
        salon_ids = re.findall(r'\bid:\s*"([\w\-]+)"', salons_src)
        self.assertEqual(len(salon_ids), 5, "There must be exactly 5 salons")
        ids = re.findall(r'\bid:\s*"([\w\-]+)"', artworks_src)
        self.assertEqual(len(ids), 23, "There must be exactly 23 artworks")
        self.assertEqual(len(ids), len(set(ids)), "Artwork ids must be unique")
        required = ["img", "title", "artist", "year", "technique", "size", "location", "era", "moods", "short", "story", "fact"]
        for field in required:
            count = len(re.findall(rf"^\s+{field}:", artworks_src, re.MULTILINE))
            self.assertEqual(count, 23, f"Field '{field}' missing on some artworks ({count}/23)")
        eras = re.findall(r'\bera:\s*"(\w+)"', artworks_src)
        for era in eras:
            self.assertIn(era, salon_ids, f"Unknown era: {era}")
        # Her salonda en az bir eser olmalı
        for sid in salon_ids:
            self.assertIn(sid, eras, f"Salon without artworks: {sid}")
        # Görsel lisans kaynakları belgelenmiş olmalı
        self.assertTrue(os.path.isfile(os.path.join(ROOT, "CREDITS.md")), "CREDITS.md missing")
        # Koridor için her eserin ölçüsü tanımlı olmalı
        for art_id in ids:
            self.assertRegex(salons_src, rf'"{re.escape(art_id)}":\s*\[\d+,\s*\d+\]', f"IMAGE_SIZES missing: {art_id}")
        # Ara durakların gösterdiği eserler veride bulunmalı
        for art_id in re.findall(r'data-art="([\w\-]+)"', self.html_text):
            self.assertIn(art_id, ids, f"Reveal references unknown artwork: {art_id}")

    def test_background_music_files(self):
        with open(os.path.join(ROOT, "scripts", "audio.js"), "r", encoding="utf-8") as f:
            tracks = re.findall(r'src:\s*"(assets/audio/[\w\-]+\.mp3)"', f.read())
        self.assertGreaterEqual(len(tracks), 1, "No music tracks defined")
        for rel in tracks:
            path = os.path.join(ROOT, rel.replace("/", os.sep))
            self.assertTrue(os.path.isfile(path), f"Missing audio: {rel}")
            with open(path, "rb") as f:
                head = f.read(3)
            # MP3: ID3 etiketi ya da MPEG çerçeve senkron baytı
            self.assertTrue(head == b"ID3" or (head[0] == 0xFF and (head[1] & 0xE0) == 0xE0), f"Not an MP3: {rel}")
            self.assertLess(os.path.getsize(path), 12 * 1024 * 1024, f"Audio too heavy: {rel}")

    def test_zero_external_urls_and_strict_csp(self):
        self.assertIsNotNone(self.inspector.csp_meta, "Missing Content-Security-Policy meta tag")
        self.assertIn("default-src 'self'", self.inspector.csp_meta)
        self.assertIn("script-src 'self'", self.inspector.csp_meta)
        self.assertIn("object-src 'none'", self.inspector.csp_meta)

        files_to_scan = [os.path.join(ROOT, "index.html")]
        for folder in ("styles", "scripts"):
            d = os.path.join(ROOT, folder)
            for fn in os.listdir(d):
                if fn.endswith((".css", ".js")):
                    files_to_scan.append(os.path.join(d, fn))

        for path in files_to_scan:
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
            self.assertNotRegex(
                content,
                r"https?://",
                f"External URL found in {path}; must remain 100% self-contained!",
            )

    def test_no_dangerous_dom_sinks_or_inline_handlers(self):
        self.assertEqual(self.inspector.inline_events, [], f"Inline event handlers found: {self.inspector.inline_events}")
        forbidden_patterns = [
            r"\.innerHTML\b",
            r"\.outerHTML\b",
            r"insertAdjacentHTML\b",
            r"document\.write\b",
            r"\beval\s*\(",
            r"new\s+Function\b",
            r"javascript:",
        ]
        js_dir = os.path.join(ROOT, "scripts")
        for fn in os.listdir(js_dir):
            if not fn.endswith(".js"):
                continue
            p = os.path.join(js_dir, fn)
            with open(p, "r", encoding="utf-8") as f:
                src = f.read()
            for pat in forbidden_patterns:
                self.assertNotRegex(src, pat, f"Forbidden unsafe pattern {pat} in {fn}")

    def test_accessibility_and_local_references(self):
        self.assertEqual(self.inspector.h1_count, 1, "Page must have exactly one <h1>")
        for img in self.inspector.imgs:
            self.assertIn("alt", img, f"Image missing alt attribute: {img}")
        for ref in self.inspector.local_refs:
            resolved = os.path.join(ROOT, ref.replace("/", os.sep))
            self.assertTrue(os.path.isfile(resolved), f"Broken local reference: {ref}")

    def test_hardened_server_headers_and_traversal_block(self):
        port = 18089
        proc = subprocess.Popen(
            [sys.executable, os.path.join(ROOT, "serve.py"), "--port", str(port)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        try:
            # Wait briefly for server socket
            ready = False
            for _ in range(25):
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=1) as resp:
                        self.assertEqual(resp.status, 200)
                        headers = {k.lower(): v for k, v in resp.getheaders()}
                        self.assertIn("content-security-policy", headers)
                        self.assertEqual(headers.get("x-content-type-options"), "nosniff")
                        self.assertEqual(headers.get("x-frame-options"), "DENY")
                        self.assertEqual(headers.get("referrer-policy"), "no-referrer")
                        body = resp.read().decode("utf-8")
                        self.assertIn("MONOLİT", body)
                        self.assertIn("Dijital Müze", body)
                        ready = True
                        break
                except urllib.error.URLError:
                    time.sleep(0.15)
            self.assertTrue(ready, "Local server did not start in time")

            # Verify directory listing disabled
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(f"http://127.0.0.1:{port}/assets/", timeout=2)
            self.assertIn(ctx.exception.code, (403, 404))
            ctx.exception.close()

            # Verify path traversal blocked
            with self.assertRaises(urllib.error.HTTPError) as ctx2:
                urllib.request.urlopen(f"http://127.0.0.1:{port}/..%2f..%2fetc/passwd", timeout=2)
            self.assertIn(ctx2.exception.code, (403, 404))
            ctx2.exception.close()

            # Verify JPEG served cleanly
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/assets/art/mona-lisa.jpg", timeout=2) as img_resp:
                self.assertEqual(img_resp.status, 200)
                self.assertEqual(img_resp.read(3), b"\xff\xd8\xff")
        finally:
            proc.terminate()
            proc.wait(timeout=5)
            proc.stdout.close()
            proc.stderr.close()


if __name__ == "__main__":
    unittest.main(verbosity=2)
