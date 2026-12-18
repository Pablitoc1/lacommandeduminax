# Assemble les poses rendues en une planche webp + leurs positions (JSON) pour le jeu.
import json, sys
from PIL import Image
def planche(dossier, noms, sortie, ancre=(165, 368), echelle=1.0):
    cases = []
    for n in noms:
        im = Image.open(f'{dossier}/{n}.png').convert('RGBA')
        bb = im.getbbox(); c = im.crop(bb)
        if echelle != 1: c = c.resize((round(c.width * echelle), round(c.height * echelle)), Image.LANCZOS)
        cases.append((n, c, ((bb[0] - ancre[0]) * echelle, (bb[1] - ancre[1]) * echelle)))
    L = 1400; x = y = hl = 0; pos = []
    for n, c, o in cases:
        if x + c.width > L: x = 0; y += hl + 2; hl = 0
        pos.append((n, x, y, c, o)); x += c.width + 2; hl = max(hl, c.height)
    H = y + hl
    sh = Image.new('RGBA', (L, H), (0, 0, 0, 0))
    meta = {}
    for n, x, y, c, o in pos:
        sh.alpha_composite(c, (x, y)); meta[n] = [x, y, c.width, c.height, round(o[0], 1), round(o[1], 1)]
    sh.save(sortie, quality=82, method=6)
    return meta
if __name__ == '__main__':
    pass
