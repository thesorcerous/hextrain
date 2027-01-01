"""Make the main game from the test version.

    python3 tools/promote.py          (run from the repository folder)

Reads beta/index.html and writes index.html with the main game's identity: its own saved progress and names,
stages and levels that open as the ones before them are finished, the Christmas, Easter and Halloween styles only
at their time of year, no "Test version" label, and the main game's name and colour.
Run the tests on both afterwards: node tests/check_code.js main, and so on.
"""
import sys
h=open('beta/index.html',encoding='utf-8').read()
def R(old,new):
    global h
    if h.count(old)!=1:
        sys.exit(f'promote: expected exactly one of: {old[:70]!r} (found {h.count(old)})')
    h=h.replace(old,new)
R('<meta name="theme-color" content="#6a3fc4">','<meta name="theme-color" content="#1d5c8f">')
R('<meta name="apple-mobile-web-app-title" content="Hex Test">','<meta name="apple-mobile-web-app-title" content="Hex Railway">')
R('<title>My Railway on Hexagons (test version)</title>','<title>My Railway on Hexagons</title>')
R('padding:3px 12px;color:#6a3fc4;font-weight:700">On hexagons · Test version</p>','padding:3px 12px;color:#1d5c8f;font-weight:700">On hexagons</p>')
# one switch for everything else: open stages and levels, where progress is saved, which styles show
R('const TESTING=true;','const TESTING=false;')
# Styles still being tried out in the test version can be kept out of the main game by listing them here, such as 'hrail'.
NOT_YET_RELEASED=[]
R('const HIDE_SKINS=[];','const HIDE_SKINS='+repr(NOT_YET_RELEASED).replace("'",'"')+';')
for bad in ('· Test version','(test version)','Hex Test'):
    if bad in h: sys.exit(f'promote: {bad!r} is still in the main game')
open('index.html','w',encoding='utf-8').write(h)
print('index.html written from beta/index.html')
