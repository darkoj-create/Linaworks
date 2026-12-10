"""Serve only staged public assets, with production-configured headers, for isolated security tests."""
import json, pathlib, shutil, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
ROOT=pathlib.Path(__file__).resolve().parents[1]
def stage(dst):
    dst=pathlib.Path(dst); dst.mkdir(parents=True,exist_ok=True)
    for p in ROOT.iterdir():
        if p.is_file() and (p.suffix in {".html",".css",".js"} or p.name in {"robots.txt","sitemap.xml","llms.txt","vercel.json"}):
            shutil.copy2(p,dst/p.name)
    for name in ("hr","assets",".well-known"):
        src=ROOT/name
        if src.exists(): shutil.copytree(src,dst/name,dirs_exist_ok=True)
    shutil.copy2(ROOT/"tools/assurance_stage.py",dst/"assurance_stage.py")
if __name__=="__main__":
    if len(sys.argv)>1 and sys.argv[1]=="stage":
        stage(sys.argv[2])
    else:
        directory=pathlib.Path(__file__).resolve().parent
        config=json.loads((directory/"vercel.json").read_text())
        headers=next(h["headers"] for h in config["headers"] if h["source"]=="/(.*)")
        class Handler(SimpleHTTPRequestHandler):
            def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(directory),**kwargs)
            def translate_path(self,path):
                result=pathlib.Path(super().translate_path(path))
                if not result.exists() and result.with_suffix(".html").is_file(): return str(result.with_suffix(".html"))
                return str(result)
            def end_headers(self):
                for h in headers: self.send_header(h["key"],h["value"])
                super().end_headers()
            def list_directory(self,path):
                self.send_error(404); return None
        ThreadingHTTPServer(("0.0.0.0",8080),Handler).serve_forever()
