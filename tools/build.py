"""Build the static app and deterministic catalogue without an application server."""
import json, shutil, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import diagrams, publications

def build():
    diagrams.check()
    publications.check()
    out = Path('dist')
    if out.is_symlink():
        raise ValueError('unexpected dist symlink')
    if out.exists():
        shutil.rmtree(out)
    out.mkdir()
    shutil.copytree('synced',out/'synced')
    data = []
    for root in ['templates','shared-draws']:
        for meta in sorted(Path(root).rglob('meta.json')):
            p = meta.parent
            entry = dict(diagrams.read(meta),key=p.as_posix())
            data.append(entry)
            (out / p).mkdir(parents=True, exist_ok=True)
            shutil.copyfile(p/'diagram.json',out/p/'diagram.json')
    (out/'catalog.json').write_text(json.dumps(data,sort_keys=True,ensure_ascii=False)+'\n',encoding='utf8')
    for name in ('index.html viewer.html viewer.js blank.html components.html theme.css canvas.css studio.css system.js controls.js canvas.js config.js studio.js home.js extras.js sketch-discovery.js technical-sketch.js discovery-ui.js').split():
        shutil.copyfile(name,out/name)
    for name in ['technology.js','technology.css']:
        shutil.copyfile(name,out/name)
    (out/'technology').mkdir()
    for name in ['catalog.js','brand.js','service.js','group.js','resource.js','AWS-icons-LICENSE.txt']:
        shutil.copyfile(Path('technology')/name,out/'technology'/name)
    print('Built',len(data),'entries')

if __name__=='__main__':
    build()
