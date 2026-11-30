"""Local PC server for the Holo Card 3D Booster Pack Opener.

Serves docs/pack-opener/ over 127.0.0.1 using Python's standard library only,
and optionally injects user-generated .html / .webp cards from --card or --workdir.
"""
from __future__ import annotations

import argparse
import http.server
import json
import mimetypes
import socketserver
import threading
import urllib.parse
import webbrowser
from pathlib import Path
from typing import List


REPO_ROOT = Path(__file__).resolve().parent.parent
WEB_ROOT = (REPO_ROOT / "docs" / "pack-opener").resolve()

mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("application/javascript; charset=utf-8", ".js")
mimetypes.add_type("text/css; charset=utf-8", ".css")
mimetypes.add_type("text/html; charset=utf-8", ".html")


def resolve_local_cards(card_paths: List[str], workdirs: List[str], feature: bool) -> List[dict]:
    """Collect validated local card files to expose via /api/local-cards."""
    collected: List[Path] = []
    seen: set[Path] = set()

    def add_if_valid(p: Path) -> None:
        rp = p.expanduser().resolve()
        if rp.is_file() and rp not in seen:
            seen.add(rp)
            collected.append(rp)

    for raw in card_paths:
        add_if_valid(Path(raw))

    for raw_dir in workdirs:
        wd = Path(raw_dir).expanduser().resolve()
        if not wd.is_dir():
            continue
        html_cand = wd / "output" / "holographic_card.html"
        if html_cand.is_file():
            add_if_valid(html_cand)
            continue
        webp_cand = wd / "output" / "animated_card.webp"
        if webp_cand.is_file():
            add_if_valid(webp_cand)
            continue
        for fallback in sorted((wd / "output").glob("*.html")) if (wd / "output").is_dir() else []:
            add_if_valid(fallback)

    entries: List[dict] = []
    for idx, fp in enumerate(collected):
        # Use parent workdir name when filename is the generic output/holographic_card.html
        if fp.name in ("holographic_card.html", "animated_card.webp") and fp.parent.name == "output":
            display_stem = fp.parent.parent.name
            filename = f"{display_stem}{fp.suffix}"
        else:
            filename = fp.name
        entries.append(
            {
                "id": f"local_{idx}_{fp.stem}",
                "filename": filename,
                "url": f"./api/local-card/{idx}",
                "feature": feature,
                "path": fp,
            }
        )
    return entries


class QuietThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def make_handler(web_root: Path, local_entries: List[dict]):
    class PackOpenerHandler(http.server.BaseHTTPRequestHandler):
        def log_message(self, format: str, *args) -> None:
            pass

        def _send_bytes(self, status: int, content_type: str, body: bytes) -> None:
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self) -> None:
            parsed = urllib.parse.urlparse(self.path)
            req_path = urllib.parse.unquote(parsed.path)

            if req_path == "/api/local-cards":
                payload = {
                    "cards": [
                        {
                            "id": e["id"],
                            "filename": e["filename"],
                            "url": e["url"],
                            "feature": e["feature"],
                        }
                        for e in local_entries
                    ]
                }
                self._send_bytes(
                    200,
                    "application/json; charset=utf-8",
                    json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                )
                return

            if req_path.startswith("/api/local-card/"):
                tail = req_path[len("/api/local-card/"):].strip("/")
                if not tail.isdigit():
                    self._send_bytes(404, "text/plain; charset=utf-8", b"Not Found")
                    return
                idx = int(tail)
                if idx < 0 or idx >= len(local_entries):
                    self._send_bytes(404, "text/plain; charset=utf-8", b"Not Found")
                    return
                fp: Path = local_entries[idx]["path"]
                ctype, _ = mimetypes.guess_type(str(fp))
                self._send_bytes(200, ctype or "application/octet-stream", fp.read_bytes())
                return

            rel = req_path.lstrip("/")
            if not rel or rel.endswith("/"):
                rel = f"{rel}index.html"
            target = (web_root / rel).resolve()
            try:
                target.relative_to(web_root)
            except ValueError:
                self._send_bytes(403, "text/plain; charset=utf-8", b"Forbidden")
                return

            if target.is_dir():
                target = (target / "index.html").resolve()
                try:
                    target.relative_to(web_root)
                except ValueError:
                    self._send_bytes(403, "text/plain; charset=utf-8", b"Forbidden")
                    return

            if not target.is_file():
                self._send_bytes(404, "text/plain; charset=utf-8", b"Not Found")
                return

            data = target.read_bytes()
            if target.name == "index.html":
                flag = b"<script>window.__HOLO_LOCAL_SERVER__=true;</script></head>"
                data = data.replace(b"</head>", flag, 1)
                ctype = "text/html; charset=utf-8"
            else:
                ctype, _ = mimetypes.guess_type(str(target))
            self._send_bytes(200, ctype or "application/octet-stream", data)

    return PackOpenerHandler


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Launch the Holo Card 3D PC Booster Pack Opener locally."
    )
    parser.add_argument(
        "--card",
        action="append",
        default=[],
        help="Path to a generated .html or .webp/.png/.jpg card to inject into the pool (repeatable).",
    )
    parser.add_argument(
        "--workdir",
        action="append",
        default=[],
        help="Card workdir containing output/holographic_card.html (repeatable).",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=8765,
        help="Localhost port to bind (default: 8765, use 0 for an ephemeral port).",
    )
    parser.add_argument(
        "--no-open",
        action="store_true",
        help="Do not automatically open the browser tab.",
    )
    parser.add_argument(
        "--no-feature",
        action="store_true",
        help="Add local cards to the SAR pool without forcing the first pack to guarantee featuring them.",
    )
    args = parser.parse_args()

    if not (WEB_ROOT / "index.html").is_file():
        raise SystemExit(f"Pack opener web assets not found at {WEB_ROOT}")

    local_entries = resolve_local_cards(args.card, args.workdir, feature=not args.no_feature)
    handler = make_handler(WEB_ROOT, local_entries)
    server = QuietThreadingHTTPServer(("127.0.0.1", args.port), handler)
    actual_port = server.server_address[1]
    url = f"http://127.0.0.1:{actual_port}/"

    print(f"Holo Card 3D Pack Opener listening at {url}", flush=True)
    if local_entries:
        names = ", ".join(e["filename"] for e in local_entries)
        print(f"Loaded {len(local_entries)} local card(s): {names}", flush=True)
    print("Press Ctrl+C to stop.", flush=True)

    if not args.no_open:
        threading.Timer(0.35, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
