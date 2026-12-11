import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from v413_small import *
for kind,builder in SMALL_BUILDERS.items():
    clear();setup(True);obs=builder();col=bpy.data.collections.new(kind+'_v6');bpy.context.scene.collection.children.link(col)
    for o in obs:
        for old in list(o.users_collection):old.objects.unlink(o)
        col.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=str(BASE/(kind+'_v6.blend')));render(obs,kind+'_detail','detail' if kind!='fish' else 'front',True)
