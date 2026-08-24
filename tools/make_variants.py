import os
from PIL import Image

SRC_DIR = "assets/photos/source"
OUT_DIR = "assets/photos/source"

im = Image.open(os.path.join(SRC_DIR, "lifestyle-bed-cushions.jpg"))
w, h = im.size

def crop(name, x0, y0, x1, y1):
    box = (int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))
    im.crop(box).save(os.path.join(OUT_DIR, name + ".jpg"), quality=93)
    print("crop", name, box)

crop("product-solid-terracotta", 0.16, 0.34, 0.38, 0.54)
crop("product-solid-moss", 0.36, 0.235, 0.60, 0.35)

# Hue-shifted color-story variants of the signature floral embroidery cushion
base = Image.open(os.path.join(SRC_DIR, "product-floral-green.jpg")).convert("RGB")
hsv = base.convert("HSV")
h_ch, s_ch, v_ch = hsv.split()

def shift_hue(offset, name):
    shifted_h = h_ch.point(lambda p: (p + offset) % 256)
    out = Image.merge("HSV", (shifted_h, s_ch, v_ch)).convert("RGB")
    out.save(os.path.join(OUT_DIR, name + ".jpg"), quality=93)
    print("variant", name, "offset", offset)

shift_hue(150, "product-floral-indigo")     # green -> blue/indigo
shift_hue(210, "product-floral-terracotta") # green -> red/terracotta
shift_hue(30,  "product-floral-ochre")      # green -> gold/ochre
