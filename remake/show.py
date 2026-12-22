import sys
from PIL import Image
n=int(sys.argv[1])
for a in range(0,n,8):
  ims=[Image.open(f'/tmp/r{i}.jpg') for i in range(a,min(a+8,n))]
  w,h=ims[0].size; w2,h2=w//2,h//2; M=Image.new('RGB',(w2*4,h2*2))
  for i,m in enumerate(ims): M.paste(m.resize((w2,h2),Image.LANCZOS),(i%4*w2,i//4*h2))
  M.save(f'/tmp/R{a}.png'); print(M.size)
