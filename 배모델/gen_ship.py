# -*- coding: utf-8 -*-
import shutil,time,os,sys
import numpy as np
from PIL import Image, ImageFilter
from gradio_client import Client, handle_file
base=os.path.dirname(os.path.abspath(__file__))
src_dir=os.path.join(base,"원화");out=os.path.join(base,"trellis");os.makedirs(out,exist_ok=True)
import ctypes
class _MS(ctypes.Structure):
    _fields_=[('l',ctypes.c_ulong),('load',ctypes.c_ulong),('tp',ctypes.c_ulonglong),('ap',ctypes.c_ulonglong),('tf',ctypes.c_ulonglong),('af',ctypes.c_ulonglong),('tv',ctypes.c_ulonglong),('av',ctypes.c_ulonglong),('ae',ctypes.c_ulonglong)]
def ramwait():
    m=_MS();m.l=ctypes.sizeof(m)
    for _ in range(120):
        ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
        if m.load<85: return
        print('RAM',m.load,'% - wait',flush=True);time.sleep(5)
for name in sys.argv[1:]:
    if os.path.exists(os.path.join(out,name+".glb")): print(name,"skip",flush=True);continue
    try:
        ramwait();time.sleep(5)
        t=time.time();c=Client("http://127.0.0.1:8080/",verbose=False)
        src=os.path.join(src_dir,name+".png")
        pre=c.predict(handle_file(src),api_name="/preprocess_image_1")
        im=np.array(Image.open(pre).convert("RGB")).astype(int)
        a=Image.fromarray(((im.max(axis=2)>3)*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
        rg=Image.fromarray(im.astype(np.uint8)).convert("RGBA");rg.putalpha(a)
        pp=os.path.join(out,name+"_rgba.png");rg.save(pp);print(name,"pre ok",round(time.time()-t),flush=True)
        c.predict(handle_file(pp),42,"1024",7.5,0.7,14,5.0,7.5,0.5,14,3.0,1.0,0.0,14,3.0,False,False,False,80,3,300,api_name="/image_to_3d")
        print(name,"3d ok",round(time.time()-t),flush=True)
        r=c.predict(60000,1024,api_name="/extract_glb")
        p=r[0] if isinstance(r,(list,tuple)) else r
        shutil.copy(p,os.path.join(out,name+".glb"));print(name,"glb ok",os.path.getsize(os.path.join(out,name+".glb"))//1024,"KB",round(time.time()-t),flush=True)
    except Exception as e: print(name,"ERR",e,flush=True)
print("ALL DONE",flush=True)
