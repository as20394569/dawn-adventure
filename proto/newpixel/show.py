from PIL import Image
for a in (0,8):
  ims=[Image.open(f'/tmp/t{i}.jpg') for i in range(a,min(a+8,15))]
  w,h=ims[0].size; w2,h2=w//2,h//2; M=Image.new('RGB',(w2*4,h2*2))
  for i,m in enumerate(ims): M.paste(m.resize((w2,h2),0),(i%4*w2,i//4*h2))
  M.save(f'/tmp/T{a}.png'); print(M.size)
