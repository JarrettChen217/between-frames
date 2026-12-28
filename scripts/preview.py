"""Serve only the two built artifacts, under a simulated Pages project path."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
import tempfile

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=54851)
parser.add_argument('--project', default='photography')
parser.add_argument('--portfolio', type=Path, help='Optional portfolio _site directory')
args = parser.parse_args()
if not re.fullmatch('[a-zA-Z0-9][a-zA-Z0-9_-]*', args.project):
    parser.error('Use a project slug')
site = Path(__file__).resolve().parents[1] / '_site'
if not (site / 'index.html').is_file():
    parser.error('Run npm run build first')
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    link = '/' + args.project + '/'
    if args.portfolio:
        if args.portfolio.name != '_site' or not (args.portfolio / '.nojekyll').is_file():
            parser.error('Select the built portfolio _site directory')
        shutil.copytree(args.portfolio, root, dirs_exist_ok=True)
        page = root / 'index.html'
        meta = f'<meta name="photography-preview" content="{link}">'
        page.write_text(page.read_text().replace('</head>', meta + '</head>'))
    else:
        (root / 'index.html').write_text(f'<a href="{link}">Photography</a>')
    shutil.copytree(site, root / args.project)
    handler = partial(SimpleHTTPRequestHandler, directory=folder)
    with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
        print(f'http://127.0.0.1:{args.port}{link}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
