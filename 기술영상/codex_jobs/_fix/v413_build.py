import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_models import *
args=sys.argv[sys.argv.index('--')+1:];selected=args or list(BUILDERS)
for kind in selected:
    clear();setup(True);obs=BUILDERS[kind]()
    col=bpy.data.collections.new(kind+'_v6');bpy.context.scene.collection.children.link(col)
    for o in obs:
        for old in list(o.users_collection):old.objects.unlink(o)
        col.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=str(BASE/(kind+'_v6.blend')))
    render(obs,kind+'_side','side',True);render(obs,kind+'_front','front',True)
    print('MODEL_READY',kind,flush=True)
