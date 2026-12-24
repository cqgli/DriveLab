"""Start or reopen DriveLab on this computer. Standard Python 3.9+ only."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser
import sys
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent / "docs"
PORT = 8791
URL = f"http://127.0.0.1:{PORT}/"


class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = False


class LocalSite(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def launch():
    if not (ROOT / "index.html").is_file():
        raise RuntimeError("找不到 docs/index.html，请完整解压学习包。")
    try:
        site = LocalServer(("127.0.0.1", PORT), partial(LocalSite, directory=str(ROOT)))
    except OSError:
        with urlopen(URL, timeout=3) as response:
            if b"DriveLab" not in response.read(2048):
                raise RuntimeError("本机端口 8791 被其他程序占用。")
        if "--background" not in sys.argv:
            webbrowser.open(URL + "#today")
        return
    with site:
        if "--background" not in sys.argv:
            webbrowser.open(URL + "#today")
        site.serve_forever()


if __name__ == "__main__":
    try:
        launch()
    except Exception as exc:
        from tkinter import messagebox
        messagebox.showerror("DriveLab", str(exc))

