#!/usr/bin/env python3
"""Read-only static HTTP server for the built cell-game-deck dist/ directory.

Security guarantees:
- Read-only (GET / HEAD only)
- Directory listing disabled (403/404 unless index.html exists)
- Symlinks and path traversal outside --root strictly blocked
"""

from __future__ import annotations

import argparse
import functools
import http.server
import os
import posixpath
import socketserver
import urllib.parse
from pathlib import Path


class SafeStaticHandler(http.server.SimpleHTTPRequestHandler):
    """Static file handler that disables directory listings and blocks symlinks."""

    def __init__(self, *args, root_dir: Path, **kwargs):
        self._root_dir = root_dir.resolve()
        super().__init__(*args, directory=str(self._root_dir), **kwargs)

    def _resolve_safe_path(self, raw_path: str) -> Path | None:
        parsed = urllib.parse.urlsplit(raw_path).path
        unquoted = urllib.parse.unquote(parsed)
        norm = posixpath.normpath(unquoted)
        parts = [p for p in norm.split("/") if p and p != "."]
        if any(p == ".." for p in parts):
            return None

        cur = self._root_dir
        for part in parts:
            cur = cur / part
            if cur.is_symlink():
                return None

        if cur.is_dir():
            index_file = cur / "index.html"
            if index_file.is_symlink() or not index_file.is_file():
                return None
            cur = index_file

        if cur.is_symlink() or not cur.is_file():
            return None

        try:
            resolved = cur.resolve(strict=True)
            resolved.relative_to(self._root_dir)
        except (OSError, ValueError):
            return None

        return resolved

    def send_head(self):
        safe_path = self._resolve_safe_path(self.path)
        if safe_path is None:
            self.send_error(404, "File not found")
            return None

        ctype = self.guess_type(str(safe_path))
        try:
            f = open(safe_path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        try:
            fs = os.fstat(f.fileno())
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(fs.st_size))
            self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            return f
        except Exception:
            f.close()
            raise

    def list_directory(self, path):  # noqa: D401
        self.send_error(403, "Directory listing is disabled")
        return None


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Serve 35교구 게임 한마당 static build (dist/)"
    )
    parser.add_argument(
        "--root",
        default="dist",
        help="Static root directory to serve (default: dist)",
    )
    parser.add_argument(
        "--host",
        default="0.0.0.0",
        help="Bind host address (default: 0.0.0.0)",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=8799,
        help="Bind TCP port (default: 8799)",
    )
    args = parser.parse_args()

    root_path = Path(args.root).resolve()
    if not root_path.is_dir():
        raise SystemExit(f"Error: root directory does not exist: {root_path}")

    handler = functools.partial(SafeStaticHandler, root_dir=root_path)
    with ReusableTCPServer((args.host, args.port), handler) as httpd:
        print(
            f"Serving {root_path} at http://{args.host}:{args.port}/ (Ctrl+C to stop)",
            flush=True,
        )
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
