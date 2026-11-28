"""Draw the expedition artwork. Run from the project root with Pillow installed."""

from pathlib import Path
from random import Random

from PIL import Image, ImageDraw


INK = "#193a36"
PAPER = "#fff3d3"
OCHRE = "#e9ae49"
CORAL = "#e87658"
TEAL = "#397d72"


class Print:
    def __init__(self, width, height, color):
        self.width = width
        self.height = height
        self.image = Image.new("RGB", (width * 2, height * 2), color)
        self.draw = ImageDraw.Draw(self.image)

    @staticmethod
    def scale(values):
        return tuple(round(value * 2) for value in values)

    def oval(self, box, color, edge=INK, weight=3):
        self.draw.ellipse(self.scale(box), fill=color, outline=edge, width=weight * 2)

    def rect(self, box, color, edge=INK, weight=3, radius=0):
        self.draw.rounded_rectangle(
            self.scale(box), radius=radius * 2, fill=color, outline=edge, width=weight * 2
        )

    def polygon(self, points, color, edge=INK, weight=3):
        path = [self.scale(point) for point in points]
        self.draw.polygon(path, fill=color)
        if edge:
            self.draw.line(path + path[:1], fill=edge, width=weight * 2, joint="curve")

    def line(self, points, color=INK, weight=3):
        path = [self.scale(point) for point in points]
        self.draw.line(path, fill=color, width=weight * 2, joint="curve")
        for x, y in (points[0], points[-1]):
            self.oval((x-weight/2, y-weight/2, x+weight/2, y+weight/2), color, None)

    def arc(self, box, start, end, color=INK, weight=3):
        self.draw.arc(self.scale(box), start, end, fill=color, width=weight * 2)

    def spark(self, x, y, size, color):
        self.polygon([
            (x, y-size), (x+size*.22, y-size*.23), (x+size, y),
            (x+size*.22, y+size*.23), (x, y+size), (x-size*.22, y+size*.23),
            (x-size, y), (x-size*.22, y-size*.23),
        ], color, None)

    def trail(self, points, color, width=2):
        for (x, y), (u, v) in zip(points, points[1:]):
            distance = ((u-x)**2 + (v-y)**2)**.5
            for offset in range(0, int(distance), 13):
                start, end = offset / distance, min(offset + 5, distance) / distance
                self.line([(x+(u-x)*start, y+(v-y)*start), (x+(u-x)*end, y+(v-y)*end)], color, width)

    def save(self, name):
        grain = Random(12)
        for _ in range(self.width * self.height // 9):
            x, y = grain.randrange(self.width * 2), grain.randrange(self.height * 2)
            pixel = self.image.getpixel((x, y))
            shift = grain.choice((-40, -27, 26))
            self.draw.point((x, y), tuple(max(0, min(255, channel + shift)) for channel in pixel))
        image = self.image.resize((self.width, self.height), Image.Resampling.LANCZOS)
        image.save(Path("site/assets") / f"{name}.webp", quality=91, method=6)


def penguin(canvas, x, y, size=1, portrait=False):
    def box(*values):
        return [x + value * size if i % 2 == 0 else y + value * size for i, value in enumerate(values)]

    def oval(bounds, fill, edge=INK):
        canvas.oval(box(*bounds), fill, edge, 4)

    def poly(points, fill, edge=INK):
        canvas.polygon([(x + a * size, y + b * size) for a, b in points], fill, edge, 4)

    def line(points, color=INK):
        canvas.line([(x + a * size, y + b * size) for a, b in points], color, 4)

    if not portrait:
        oval((20, 231, 94, 268), OCHRE)
        oval((98, 230, 167, 267), OCHRE)
        oval((5, 145, 167, 249), "#2c5652")
        oval((30, 157, 145, 242), PAPER, None)
        poly([(24, 141), (-12, 156), (-1, 192), (34, 178)], "#345b55")
        poly([(154, 142), (183, 123), (195, 137), (174, 174)], "#345b55")
    oval((8, 24, 171, 178), "#2b5850")
    oval((24, 69, 106, 156), PAPER, None)
    oval((68, 65, 152, 156), PAPER, None)
    oval((34, 118, 56, 132), "#e99a71", None)
    oval((128, 116, 149, 129), "#e99a71", None)
    oval((59, 94, 73, 113), INK, None)
    oval((102, 92, 116, 111), INK, None)
    oval((63, 96, 67, 100), PAPER, None)
    oval((106, 94, 110, 98), PAPER, None)
    poly([(73, 116), (103, 114), (113, 123), (90, 136), (70, 127)], OCHRE)
    line([(74, 124), (92, 126), (106, 121)])
    poly([(24, 153), (69, 164), (126, 159), (151, 149), (150, 171), (113, 187), (61, 187), (24, 173)], CORAL)
    poly([(113, 176), (152, 181), (153, 213), (135, 201), (123, 213), (107, 191)], CORAL)
    oval((105, 167, 130, 190), "#ef9873")
    if not portrait:
        poly([(6, 179), (54, 173), (88, 181), (111, 172), (119, 214), (83, 229), (44, 218), (13, 226)], "#f9dfa5")
        line([(54, 177), (44, 217)], "#9b6f48")
        line([(88, 183), (83, 225)], "#9b6f48")
        line([(29, 201), (43, 192), (63, 202), (87, 194), (101, 199)], TEAL)
        oval((5, 177, 27, 194), "#345b55")


def giraffe(canvas, x, y, size=1, portrait=False):
    def box(*values):
        return [x + value * size if i % 2 == 0 else y + value * size for i, value in enumerate(values)]

    def oval(bounds, fill, edge=INK):
        canvas.oval(box(*bounds), fill, edge, 4)

    def poly(points, fill, edge=INK):
        canvas.polygon([(x + a * size, y + b * size) for a, b in points], fill, edge, 4)

    def line(points, color=INK):
        canvas.line([(x + a * size, y + b * size) for a, b in points], color, 4)

    if not portrait:
        line([(154, 232), (182, 225), (188, 201)])
        oval((179, 192, 196, 207), INK, None)
        for left, top in [(124, 243), (66, 247), (103, 257)]:
            poly([(left, top), (left+25, top), (left+22, 321), (left-6, 321)], OCHRE)
            poly([(left-3, 306), (left+22, 306), (left+24, 323), (left-8, 323)], "#9e623c")
        oval((52, 205, 167, 280), OCHRE)
    poly([(62, 106), (115, 114), (123, 221), (99, 258), (57, 242), (56, 163)], OCHRE)
    for bounds in [(63, 142, 84, 158), (88, 177, 115, 198), (60, 219, 85, 236)]:
        oval(bounds, "#bd7743", None)
    if not portrait:
        for bounds in [(128, 221, 152, 242), (111, 245, 134, 264)]:
            oval(bounds, "#bd7743", None)
    poly([(55, 164), (99, 172), (114, 157), (117, 177), (105, 189), (63, 189), (53, 180)], "#539c83")
    poly([(101, 184), (127, 182), (135, 207), (125, 202), (119, 217), (109, 203)], "#539c83")
    poly([(45, 68), (13, 55), (2, 40), (14, 31), (42, 39), (62, 57)], OCHRE)
    poly([(20, 42), (42, 47), (53, 57), (30, 52)], CORAL, None)
    poly([(105, 59), (131, 34), (152, 29), (157, 42), (146, 58), (119, 74)], OCHRE)
    poly([(128, 51), (146, 38), (144, 50), (132, 59)], CORAL, None)
    poly([(58, 52), (52, 15), (66, 11), (77, 50)], OCHRE)
    poly([(87, 47), (93, 11), (109, 14), (108, 54)], OCHRE)
    oval((44, 3, 72, 22), "#a36a43")
    oval((87, 3, 115, 22), "#a36a43")
    oval((36, 47, 128, 138), OCHRE)
    oval((57, 100, 142, 150), "#f9d994")
    oval((75, 106, 86, 112), "#94613b", None)
    oval((112, 104, 122, 110), "#94613b", None)
    oval((59, 76, 70, 91), INK, None)
    oval((97, 72, 108, 87), INK, None)
    line([(83, 125), (91, 132), (105, 131), (112, 123)])
    oval((44, 93, 59, 102), "#ed9765", None)


def house(canvas, x, y, width, color, roof):
    canvas.rect((x, y, x+width, y+width*.65), color)
    canvas.polygon([(x-8, y), (x+width*.42, y-width*.47), (x+width+9, y)], roof)
    canvas.rect((x+width*.59, y+width*.25, x+width*.81, y+width*.65), "#906544", weight=2)
    canvas.rect((x+width*.16, y+width*.2, x+width*.41, y+width*.44), PAPER, weight=2)


def tree(canvas, x, y, size):
    canvas.line([(x, y), (x, y+size*.64)], INK, 3)
    canvas.oval((x-size*.35, y-size*.47, x+size*.35, y+size*.31), TEAL, weight=2)
    canvas.line([(x-size*.14, y+size*.03), (x, y+size*.16), (x+size*.15, y-size*.06)], "#d9dca1", 2)


def lighthouse(canvas, x, y, size):
    canvas.polygon([(x-18*size, y), (x+18*size, y), (x+10*size, y-65*size), (x-10*size, y-65*size)], PAPER)
    canvas.polygon([(x-14*size, y-31*size), (x+14*size, y-31*size), (x+16*size, y-16*size), (x-16*size, y-16*size)], CORAL, None)
    canvas.rect((x-16*size, y-78*size, x+16*size, y-62*size), OCHRE)
    canvas.polygon([(x-22*size, y-78*size), (x, y-100*size), (x+22*size, y-78*size)], CORAL)


def planet(canvas, x, y, size):
    canvas.oval((x-size, y-size, x+size, y+size), "#f3bf72", weight=3)
    canvas.arc((x-size*1.7, y-size*.38, x+size*1.7, y+size*.38), 8, 355, INK, 2)
    canvas.arc((x-size*.67, y-size*.66, x+size*.74, y+size*.51), 180, 275, "#c76f68", 3)


def field(canvas, color, step=36):
    for row, y in enumerate(range(17, canvas.height, step)):
        for x in range(16 + row % 2 * (step // 2), canvas.width, step):
            canvas.oval((x, y, x+2, y+2), color, None)


def expedition():
    canvas = Print(840, 630, "#bcd6a6")
    field(canvas, "#86b29a", 31)
    canvas.oval((242, 54, 624, 437), "#eec16b", None)
    canvas.arc((224, 38, 644, 455), 200, 354, "#557c62", 2)
    canvas.trail([(62, 372), (104, 286), (89, 211), (134, 154), (209, 140), (256, 175)], "#35675c", 2)
    canvas.trail([(641, 156), (701, 100), (759, 111), (794, 158), (783, 214), (729, 254)], "#35675c", 2)
    canvas.spark(171, 217, 22, PAPER)
    canvas.spark(669, 168, 27, PAPER)
    canvas.spark(732, 280, 13, "#de7b59")
    canvas.spark(230, 86, 12, "#e88360")
    for x, y in [(137, 325), (685, 262), (718, 369), (197, 169)]:
        canvas.oval((x-4, y-4, x+4, y+4), "#578b6f", None)
    canvas.polygon([(0, 484), (95, 445), (160, 465), (266, 407), (344, 423), (521, 398),
                    (628, 431), (729, 404), (840, 448), (840, 630), (0, 630)], "#4d8d76", None)
    canvas.polygon([(0, 535), (103, 500), (245, 515), (384, 480), (521, 488), (648, 505),
                    (731, 470), (840, 499), (840, 630), (0, 630)], "#2c6d65", None)
    canvas.polygon([(0, 608), (159, 557), (257, 550), (401, 528), (521, 528), (648, 562),
                    (757, 601), (801, 630), (0, 630)], "#d3b675", None)
    canvas.arc((41, 505, 182, 547), 8, 152, "#92ba8d", 3)
    canvas.arc((660, 499, 817, 547), 5, 150, "#92ba8d", 3)
    lighthouse(canvas, 123, 468, 1.18)
    house(canvas, 152, 463, 60, "#f6cf8d", CORAL)
    tree(canvas, 79, 467, 65)
    tree(canvas, 207, 479, 48)
    canvas.rect((673, 437, 750, 500), "#b3a6cc", radius=8)
    canvas.oval((673, 392, 750, 480), "#b3a6cc")
    canvas.rect((675, 439, 748, 487), "#b3a6cc", None)
    canvas.rect((688, 451, 737, 474), "#f9d99a", weight=2, radius=4)
    canvas.line([(725, 410), (744, 385), (769, 376)], INK, 4)
    canvas.oval((752, 362, 779, 383), CORAL)
    tree(canvas, 781, 496, 52)
    canvas.oval((232, 530, 675, 585), "#b09156", None)
    giraffe(canvas, 431, 149, 1.2)
    penguin(canvas, 251, 269, 1.1)
    for x, y in [(104, 580), (164, 592), (752, 567), (642, 607), (57, 551)]:
        canvas.line([(x-8, y), (x, y-10), (x+6, y)], "#e9c671", 3)
    canvas.save("expedition")


def island():
    canvas = Print(840, 540, "#a8d2c6")
    field(canvas, "#74ada4", 28)
    for x, y, size in [(83, 103, 53), (288, 62, 48), (750, 99, 46), (769, 431, 50), (84, 432, 63)]:
        canvas.arc((x-size, y-12, x+size, y+12), 8, 169, "#4c958d", 3)
        canvas.arc((x-size*.7, y-3, x+size*.7, y+20), 8, 164, "#77b6a8", 2)
    shore = [(86, 343), (126, 240), (220, 199), (287, 105), (388, 114), (476, 175),
             (555, 135), (650, 88), (736, 130), (759, 226), (715, 308), (644, 349),
             (611, 414), (458, 439), (308, 407), (203, 439), (107, 411)]
    canvas.polygon([(x, y+13) for x, y in shore], "#558d77", weight=4)
    canvas.polygon(shore, "#edd18e", weight=4)
    inland = [(112, 337), (158, 249), (239, 222), (299, 135), (386, 141), (478, 203),
              (558, 166), (653, 117), (714, 150), (734, 227), (690, 288), (617, 328),
              (579, 384), (456, 412), (301, 382), (210, 408), (125, 387)]
    canvas.polygon(inland, "#a4bf7c", None)
    canvas.polygon([(211, 230), (295, 122), (345, 149), (383, 138), (463, 218), (388, 234), (304, 216)], "#689a76", None)
    route = [(175, 365), (245, 310), (298, 192), (352, 231), (433, 292),
             (501, 355), (561, 364), (594, 282), (668, 191)]
    canvas.line(route, "#f1dfac", 20)
    canvas.trail(route, "#9e7251", 3)
    for x, y, size in [(182, 257, 38), (227, 219, 44), (274, 163, 39), (344, 161, 42),
                       (385, 177, 38), (392, 325, 37), (489, 214, 36), (622, 170, 43),
                       (584, 248, 37), (624, 314, 34), (242, 370, 42)]:
        tree(canvas, x, y, size)
    house(canvas, 121, 324, 55, PAPER, CORAL)
    house(canvas, 179, 319, 70, "#f6d58e", CORAL)
    house(canvas, 392, 274, 72, PAPER, TEAL)
    house(canvas, 557, 335, 59, "#ffe5ab", CORAL)
    lighthouse(canvas, 676, 179, 1.04)
    canvas.line([(138, 410), (125, 459), (110, 464)], "#9a5c40", 13)
    canvas.polygon([(253, 465), (303, 462), (293, 478), (266, 479)], CORAL)
    canvas.line([(277, 465), (276, 435)], INK, 3)
    canvas.polygon([(277, 437), (297, 460), (277, 460)], PAPER)
    compass(canvas, 751, 451)
    canvas.save("island")


def compass(canvas, x, y):
    canvas.oval((x-26, y-26, x+26, y+26), None, INK, 2)
    canvas.spark(x, y, 35, INK)
    canvas.spark(x, y, 19, PAPER)
    canvas.oval((x-3, y-3, x+3, y+3), CORAL, None)


def city():
    canvas = Print(840, 540, "#7e7ba0")
    field(canvas, "#a9a0bf", 35)
    planet(canvas, 737, 83, 41)
    for x, y, size in [(69, 113, 14), (184, 66, 11), (597, 60, 15), (721, 233, 14), (810, 204, 9)]:
        canvas.spark(x, y, size, "#f3d794")
    slab = [(56, 357), (100, 237), (177, 190), (288, 198), (350, 145), (491, 142), (533, 87),
            (634, 132), (700, 231), (777, 313), (756, 431), (649, 472), (512, 441), (364, 482),
            (242, 451), (137, 452)]
    canvas.polygon([(x, y+15) for x, y in slab], "#464e79", weight=4)
    canvas.polygon(slab, "#b9acc9", weight=4)
    route = [(139, 377), (220, 321), (281, 324), (373, 366), (456, 349),
             (546, 282), (628, 310), (661, 397)]
    canvas.line(route, INK, 24)
    canvas.line(route, "#72b3a5", 18)
    canvas.trail(route, PAPER, 2)
    for x, y, w, h, color in [
        (102, 279, 68, 83, "#df9777"), (268, 232, 62, 76, "#ded0dd"),
        (420, 264, 90, 89, "#ded0dd"), (611, 331, 93, 86, "#d18078"),
        (513, 138, 86, 133, "#9896bf"), (170, 136, 91, 96, "#c8bfd9")
    ]:
        canvas.rect((x+6, y+7, x+w+7, y+h+8), "#737399", None, radius=11)
        canvas.rect((x, y, x+w, y+h), color, radius=12)
        canvas.rect((x+10, y+h*.4, x+w-10, y+h*.57), "#f8dfa9", weight=2, radius=3)
        canvas.line([(x+14, y+h*.72), (x+w-14, y+h*.72)], INK, 2)
    canvas.polygon([(508, 150), (556, 107), (603, 150)], "#b6a2c8")
    canvas.line([(556, 107), (556, 80)], INK, 4)
    canvas.oval((550, 74, 562, 86), CORAL, weight=2)
    canvas.arc((177, 105, 248, 182), 180, 360, INK, 4)
    canvas.line([(198, 121), (175, 102), (154, 109)], INK, 4)
    canvas.oval((140, 95, 167, 110), CORAL, weight=2)
    for x, y in [(218, 381), (343, 412), (534, 366), (699, 287), (628, 237)]:
        canvas.spark(x, y, 13, "#f9e3a2")
    compass(canvas, 772, 452)
    canvas.save("city")


if __name__ == "__main__":
    expedition()
    island()
    city()
    penguin_badge = Print(224, 224, "#c7d8a6")
    penguin(penguin_badge, 16, 18, 1.10, portrait=True)
    penguin_badge.save("penguin")
    giraffe_badge = Print(224, 224, "#f2d49a")
    giraffe(giraffe_badge, 33, 12, 1.05, portrait=True)
    giraffe_badge.save("giraffe")
