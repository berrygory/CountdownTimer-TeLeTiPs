import sys, glob, os
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 3
ids=sorted(os.path.basename(f)[6:10] for f in glob.glob(d+'/scene_*.jpg'))
tw,th=640,360; rows=(len(ids)+cols-1)//cols
sheet=Image.new('RGB',(tw*cols,th*rows),(20,20,20)); dr=ImageDraw.Draw(sheet)
for k,i in enumerate(ids):
    s=Image.open(f'{d}/scene_{i}.jpg').convert('RGBA'); o=Image.open(f'{d}/over_{i}.png').convert('RGBA'); s.alpha_composite(o)
    x,y=(k%cols)*tw,(k//cols)*th; sheet.paste(s.convert('RGB').resize((tw,th)),(x,y)); dr.text((x+6,y+6),f'f{int(i)} {int(i)/30:.1f}s',fill=(255,255,0))
sheet.save(out,quality=85)
