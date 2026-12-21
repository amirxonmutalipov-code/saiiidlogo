import json
h=open('src/index.src.html').read();F=json.load(open('src/fonts.json'))
face=lambda n,k,w:f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/ttf;base64,{F[k]})}}"
# Unbounded sarlavhalar uchun ham, logolar uchun ham ishlaydi
css=face('Manrope','ui','500')+face('Manrope','manrope','800')+face('Unbounded','unbounded','700')
ot=open('src/opentype.min.js').read().replace('</script','<\\/script').replace('//# sourceMappingURL','// ')
lf={k:v for k,v in F.items() if k!='ui'}
for a,b in(('/*FONTFACE*/',css),('/*OPENTYPE*/',ot),('/*FONTS*/',json.dumps(lf)),('/*ICONS*/',open('src/icons.json').read()),('/*I18N*/',open('src/i18n.js').read()),('/*ART*/',open('src/art.js').read()+open('src/line.js').read()),('/*APP*/',open('src/app.js').read())):
    assert h.count(a)==1,a; h=h.replace(a,b)
open('index.html','w').write(h);print(len(h))
