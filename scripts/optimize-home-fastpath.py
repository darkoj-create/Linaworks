#!/usr/bin/env python3
"""Optimize homepage assets without modifying original images or CSS sources."""
import pathlib, re, subprocess, sys
from PIL import Image, ImageOps
root=pathlib.Path(__file__).resolve().parents[1]
esbuild=sys.argv[1]
subprocess.run([sys.executable,str(root/'scripts/bundle-home-css.py')],check=True)
for locale in ('en','hr'):
    f=root/f'home-bundle-{locale}.css'
    result=subprocess.run([esbuild,'--loader=css','--minify','--target=chrome109,safari16,firefox115'],input=f.read_bytes(),stdout=subprocess.PIPE,check=True)
    before=f.stat().st_size
    f.write_bytes(result.stdout)
    print(f'{f.name}: {before} -> {f.stat().st_size} bytes')
original=root/'assets/lina-hero-scene.webp'
with Image.open(original) as im:
    im=ImageOps.exif_transpose(im).convert('RGB')
    for w in (480,640,768,1024):
        out=root/f'assets/quality/lina-hero-fast-{w}.webp'
        im.resize((w,round(im.height*w/im.width)),Image.Resampling.LANCZOS).save(out,'WEBP',quality=78,method=6)
        print(f'{out.name}: {out.stat().st_size} bytes')
srcset=', '.join(f'/assets/quality/lina-hero-fast-{w}.webp {w}w' for w in (480,640,768,1024))+', /assets/lina-hero-scene.webp 1500w'
for name in ('index.html','hr/index.html'):
    f=root/name
    text=f.read_text()
    text,n=re.subn(r'((?:image)?srcset=")/assets/quality/lina-hero-scene-768\.webp[^"]*(")',lambda m:m[1]+srcset+m[2],text)
    assert n==2,(name,n)
    # Keep the preloaded and displayed image selection identical.
    text=text.replace('fetchpriority="high" decoding="auto"','fetchpriority="high" decoding="async"')
    f.write_text(text)
