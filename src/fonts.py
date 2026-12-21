import urllib.request,urllib.parse,io,base64,json,os,re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont,OverlapMode
from fontTools import subset
B="https://raw.githubusercontent.com/google/fonts/main/ofl/"
F={"unbounded":("unbounded/Unbounded[wght].ttf",700),"montserrat":("montserrat/Montserrat[wght].ttf",800),
"manrope":("manrope/Manrope[wght].ttf",800),"ui":("manrope/Manrope[wght].ttf",500),"oswald":("oswald/Oswald[wght].ttf",600),
"rubik":("rubik/Rubik[wght].ttf",800),"russo":("russoone/RussoOne-Regular.ttf",0),"exo2":("exo2/Exo2[wght].ttf",800),
"playfair":("playfairdisplay/PlayfairDisplay[wght].ttf",700),"cormorant":("cormorantgaramond/CormorantGaramond[wght].ttf",600),
"comfortaa":("comfortaa/Comfortaa[wght].ttf",700),"orbitron":("orbitron/Orbitron[wght].ttf",800),"blackops":("blackopsone/BlackOpsOne-Regular.ttf",0),"yeseva":("yesevaone/YesevaOne-Regular.ttf",0),"pacifico":("pacifico/Pacifico-Regular.ttf",0),"dela":("delagothicone/DelaGothicOne-Regular.ttf",0),"anton":("anton/Anton-Regular.ttf",0),"forum":("forum/Forum-Regular.ttf",0),"archivo":("archivo/Archivo[wdth,wght].ttf",900),"syne":("syne/Syne[wght].ttf",800),"krona":("kronaone/KronaOne-Regular.ttf",0),"michroma":("michroma/Michroma-Regular.ttf",0),"fraktur":("unifrakturcook/UnifrakturCook-Bold.ttf",0),"pirata":("pirataone/PirataOne-Regular.ttf",0),"zen":("zendots/ZenDots-Regular.ttf",0),"syncopate":("../apache/syncopate/Syncopate-Bold.ttf",0),"unblack":("unbounded/Unbounded[wght].ttf",900),"lobster":("lobster/Lobster-Regular.ttf",0)}
U=list(range(0x20,0x7f))+list(range(0xa0,0x180))+list(range(0x400,0x460))+[0x49a,0x49b,0x492,0x493,0x4b2,0x4b3,0x2bb,0x2bc,0x2018,0x2019,0x201c,0x201d,0x2013,0x2014,0x2026,0x2116]
out={}
for k,(p,w) in F.items():
    raw=urllib.request.urlopen(B+urllib.parse.quote(p)).read()
    f=TTFont(io.BytesIO(raw))
    if w: f=instantiateVariableFont(f,{"wght":w,**({"wdth":125} if "wdth" in p else {})},overlap=OverlapMode.REMOVE_AND_IGNORE_ERRORS)
    o=subset.Options();o.layout_features=['kern'];o.hinting=False;o.notdef_outline=True
    s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(f)
    b=io.BytesIO();f.save(b);c=f.getBestCmap()
    print(k,len(b.getvalue()),'02BB' if 0x2bb in c else '-', '2018' if 0x2018 in c else '-','cyr' if 0x416 in c else '-')
    out[k]=base64.b64encode(b.getvalue()).decode()
open('src/fonts.json','w').write(json.dumps(out))
