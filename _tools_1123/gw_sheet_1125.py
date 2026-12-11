import os, glob
from PIL import Image
D = r'C:\Users\Administrator\Downloads\v27'
wide = [f for f in sorted(glob.glob(os.path.join(D, 'seq_*.png'))) if (lambda s: s[0] > s[1] * 1.4)(Image.open(f).size)]
print(len(wide), [os.path.basename(f) for f in wide])
sh = Image.new('RGB', (688 * 3, 384 * 2), 'white')
for k, f in enumerate(wide[:6]):
    sh.paste(Image.open(f).convert('RGB').resize((688, 384)), ((k % 3) * 688, (k // 3) * 384))
sh.save(r'C:\Users\Administrator\Downloads\gw_sheet.jpg', quality=82)
