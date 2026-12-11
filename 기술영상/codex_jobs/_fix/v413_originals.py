import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_common import *
clear();setup(True)
for n in ('r_ox','r_horse','r_rhino','r_hawk'):
    ob=import_model(n)
    render([ob],n+'_original','side',True)
    render([ob],n+'_original_front','front',True)
    bpy.data.objects.remove(ob,do_unlink=True)
