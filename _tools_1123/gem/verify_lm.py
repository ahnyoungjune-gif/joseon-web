import os, sys
from PIL import Image
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'harvest', 'lm')
bad = []
for f in os.listdir(H):
    if f.startswith('hQ') and f.endswith('.png'):
        try: Image.open(os.path.join(H, f)).load()
        except Exception as e: bad.append((f, os.path.getsize(os.path.join(H, f)), str(e)[:60]))
print(bad)
