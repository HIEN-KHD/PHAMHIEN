import sys
from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); F=sys.argv[4:]; I=[Image.open(f).convert('RGB') for f in F]; h=round(w*I[0].height/I[0].width); W=Image.new('RGB',(c*w,((len(F)+c-1)//c)*h))
for i,m in enumerate(I): W.paste(m.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
W.save(o,quality=88)
