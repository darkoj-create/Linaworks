#!/usr/bin/env python3
"""Build the homepage CSS in original cascade order. Run after editing any source stylesheet."""
import pathlib, re, sys, posixpath
ROOT=pathlib.Path(__file__).resolve().parents[1]
LINK=re.compile(r'<link rel="stylesheet" href="(/[^"]+\.css)">')
IMPORT=re.compile(r'@import\s+url\(\s*["\']?(/[^"\'\s)]+\.css)["\']?\s*\)\s*;')
URL=re.compile(r'url\(\s*(["\']?)([^"\'\s)]+)\1\s*\)')
COMMON=['lina-chat.css','csp-index-2.css','editorial.css','lina-roles.css','service-visuals.css','csp-index-attributes.css','trust-framework.css','lina-shield.css','growth.css','visit-analytics.css','home-refinement.css','compact-ui.css','focused-home.css']
def expand(name, stack=()):
    if name in stack: raise ValueError(f'Circular CSS import: {name}')
    content=(ROOT/name).read_text(encoding='utf-8-sig')
    content=re.sub(r'^\s*@charset\s+["\']UTF-8["\']\s*;', '', content, flags=re.I)
    imports=[]
    def hold(m):
        imports.append(expand(m.group(1).lstrip('/'),stack+(name,)))
        return f'/*LW_IMPORT_{len(imports)-1}*/'
    content=IMPORT.sub(hold,content)
    if re.search(r'@import\b',content): raise ValueError(f'Unsupported import in {name}')
    def absolute(m):
        quote,target=m.groups()
        if target.startswith(('/', '#','data:','https:','http:','blob:')): return m.group(0)
        if ':' in target: raise ValueError(f'Unsupported URL in {name}: {target}')
        return 'url('+quote+'/'+posixpath.normpath(posixpath.join(posixpath.dirname(name),target))+quote+')'
    content=URL.sub(absolute,content)
    for i,css in enumerate(imports): content=content.replace(f'/*LW_IMPORT_{i}*/',css)
    return f'\n/* Source: {name} */\n'+content+'\n'
def build(locale):
    prefix='hr/' if locale=='hr' else ''
    html=ROOT/(prefix+'index.html')
    bundle=ROOT/f'home-bundle-{locale}.css'
    names=[prefix+'csp-index-1.css']+[prefix+n if n.startswith('csp-index-') else n for n in COMMON]
    text=html.read_text(encoding='utf-8')
    existing=LINK.findall(text)
    expected=['/'+n for n in names]
    if existing==expected:
        first=True
        def replace(m):
            nonlocal first
            if first:
                first=False
                return f'<link rel="stylesheet" href="/{bundle.name}">'
            return ''
        text=LINK.sub(replace,text)
    elif existing!=['/'+bundle.name]:
        raise ValueError(f'Unexpected stylesheet order for {locale}: {existing}')
    css=''.join(expand(n) for n in names)
    if '--check' in sys.argv:
        assert bundle.exists() and bundle.read_text(encoding='utf-8')==css, f'Stale CSS bundle: {bundle.name}'
        assert html.read_text(encoding='utf-8')==text, f'HTML not bundled: {locale}'
    else:
        bundle.write_text(css,encoding='utf-8')
        html.write_text(text,encoding='utf-8')
    print(f'{locale}: {len(names)} direct stylesheet links -> 1; {len(css.encode())} bytes; imports expanded in original order')
for locale in ('en','hr'): build(locale)
