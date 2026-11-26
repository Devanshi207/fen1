import sys
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.t2CharStringPen import T2CharStringPen

CAP = 700
SW = 100          # stroke
T = 138           # horizontal thickness of a 45 degree diagonal
BEAR = 50
W = 620


def R(x0, y0, x1, y1):
    return box(x0, y0, x1, y1)


def P(*pts):
    return Polygon(pts)


def S(pts, sw=SW):
    return LineString(pts).buffer(sw / 2, cap_style="flat", join_style="mitre", mitre_limit=4)


def ringc(x0, y0, x1, y1, c=90):
    """a ring whose corners are cut at 45 degrees, like the B"""
    a, b, p, q = x0 + 50, y0 + 50, x1 - 50, y1 - 50
    pts = [(a + c, b), (p - c, b), (p, b + c), (p, q - c), (p - c, q), (a + c, q), (a, q - c), (a, b + c)]
    poly = Polygon(pts)
    return poly.buffer(50, join_style="mitre").difference(poly.buffer(-50, join_style="mitre"))


def zdiag(w, y_top, y_bot):
    """the Z diagonal: runs exactly corner to corner between the two bars, full stroke thickness"""
    dy = y_top - y_bot
    t = 100.0
    for _ in range(40):
        t = SW * math.hypot(dy, w - t) / dy
    return P((w - t, y_top), (w, y_top), (t, y_bot), (0, y_bot))


def ctop_l(w, span=200):
    return P((w - span, 700), (w, 700), (w, 532), (w - 74, 600), (w - span, 600))


def cbot_l(w, span=200):
    return P((w - span, 0), (w, 0), (w, 168), (w - 74, 100), (w - span, 100))


def cbl_l(span=200):
    return P((span, 0), (0, 0), (0, 168), (74, 100), (span, 100))


def ring(w, sw=SW, y1=CAP):
    return R(0, 0, w, y1).difference(R(sw, sw, w - sw, y1 - sw))


def diag(x0, x1, y0, y1, t=T):
    """parallelogram: from x0 at y0 to x1 at y1, horizontal thickness t"""
    return P((x0, y0), (x0 + t, y0), (x1 + t, y1), (x1, y1))


import math


def arm(ct, cb, yt=700, yb=0, sw=SW):
    """diagonal stroke of true thickness sw: centre x ct at yt, cb at yb"""
    t = sw * math.hypot(yt - yb, ct - cb) / abs(yt - yb)
    return P((ct - t / 2, yt), (ct + t / 2, yt), (cb + t / 2, yb), (cb - t / 2, yb))


def chamfer_top(x0, w):
    # the terminal of the F top arm: flat on top, cut down toward the end
    return P((x0, 700), (w, 700), (w, 532), (w - 74, 600), (x0, 600))


def chamfer_bl(w):
    return P((w, 0), (0, 0), (0, 168), (74, 100), (w, 100))


def chamfer_bottom(x0, w):
    return P((x0, 0), (w, 0), (w, 168), (w - 74, 100), (x0, 100))


G = {}  # name -> (width, geometry)


def add(ch, w, *parts, clip=True):
    g = unary_union(parts)
    if clip:
        g = g.intersection(box(0, 0, w, CAP))
    G[ch] = (w, g)


stem = lambda x=0: R(x, 0, x + SW, CAP)

# ---- the wordmark letters, measured from the reference
add("F", 660, stem(), P((100, 700), (660, 700), (660, 532), (586, 600), (100, 600)), R(0, 325, 560, 425))
add("E", 685, stem(), R(0, 600, 685, 700), R(0, 325, 685, 425), R(0, 0, 685, 100))
add("N", 775, R(0, 0, 100, 700).intersection(P((0, 0), (0, 700), (65, 700), (876, 0))), R(675, 0, 775, 700).intersection(P((-89, 700), (775, 700), (775, 0), (722, 0))), P((-89, 700), (65, 700), (876, 0), (722, 0)))
# the 1: stem on the right and a flag that sweeps down to the left
add("1", 195, P((195, 691), (0, 553), (0, 467), (92, 519), (92, 0), (195, 0)))

# ---- the rest of the alphabet, same construction
cx = lambda w: w / 2
add("A", 700, arm(350, 55), arm(350, 645), R(0, 170, 700, 270).intersection(P((0, 0), (700, 0), (400, 700), (300, 700))))
add("B", W, stem(), S([(50, 650), (W - 180, 650), (W - 90, 560), (W - 90, 465), (W - 180, 375), (50, 375)]), S([(50, 375), (W - 140, 375), (W - 50, 285), (W - 50, 140), (W - 140, 50), (50, 50)]))
add("C", W, S([(W, 650), (140, 650), (50, 560), (50, 140), (140, 50), (W, 50)]), ctop_l(W), cbot_l(W))
add("D", W, stem(), S([(50, 650), (W - 140, 650), (W - 50, 560), (W - 50, 140), (W - 140, 50), (50, 50)]))
add("G", W, S([(W, 650), (140, 650), (50, 560), (50, 140), (140, 50), (W - 140, 50), (W - 50, 140), (W - 50, 350), (W / 2, 350)]), ctop_l(W))
add("H", W, stem(), stem(W - SW), R(0, 300, W, 400))
add("I", 400, R(0, 0, 400, 100), R(0, 600, 400, 700), R(150, 0, 250, 700))
add("J", W, S([(W - 50, 700), (W - 50, 140), (W - 140, 50), (0, 50)]), cbl_l())
add("K", 640, stem(), S([(50, 350), (690, 700 + 80)]), S([(50, 350), (690, -80)]))
add("L", 600, S([(50, 700), (50, 50), (600, 50)]))
add("M", 860, R(0, 0, 100, 700).intersection(P((0, 0), (0, 700), (65, 700), (876, 0))), R(760, 0, 860, 700).intersection(P((860, 0), (860, 700), (795, 700), (-16, 0))), P((-89, 700), (65, 700), (430, 385), (795, 700), (949, 700), (430, 252)))
add("O", W, ringc(0, 0, W, 700))
add("P", W, stem(), S([(50, 650), (W - 140, 650), (W - 50, 560), (W - 50, 465), (W - 140, 375), (50, 375)]))
add("Q", W, ringc(0, 0, W, 700), arm(300, 590, 340, -100), clip=False)
G["Q"] = (W, G["Q"][1].intersection(box(0, -100, W, 700)))
add("R", W, stem(), S([(50, 650), (W - 140, 650), (W - 50, 560), (W - 50, 465), (W - 140, 375), (50, 375)]), S([(W - 300, 375), (W + 60, -70)]))
add("S", W, S([(W, 650), (140, 650), (50, 560), (50, 465), (140, 375), (W - 140, 375), (W - 50, 285), (W - 50, 140), (W - 140, 50), (0, 50)]), ctop_l(W), cbl_l())
add("T", W, S([(0, 650), (W, 650)]), S([(W / 2, 0), (W / 2, 700)]))
add("U", W, S([(50, 700), (50, 140), (140, 50), (W - 140, 50), (W - 50, 140), (W - 50, 700)]))
add("V", 700, arm(55, 350), arm(645, 350))
add("W", 1000, arm(55, 270), arm(480, 270), arm(520, 730), arm(945, 730))
add("X", 700, arm(55, 645), arm(645, 55))
add("Y", 700, P((0, 700), (154, 700), (350, 531), (546, 700), (700, 700), (400, 441), (400, 0), (300, 0), (300, 441)))
add("Z", 640, R(0, 600, 640, 700), R(0, 0, 640, 100), zdiag(640, 600, 100))
# ---- digits
D = 580
add("0", D, ringc(0, 0, D, 700))
add("2", D, S([(0, 650), (D - 140, 650), (D - 50, 560), (D - 50, 465), (D - 140, 375), (50, 375), (50, 50), (D, 50)]))
add("3", D, S([(0, 650), (D - 140, 650), (D - 50, 560), (D - 50, 465), (D - 140, 375), (160, 375)]), S([(D - 140, 375), (D - 50, 285), (D - 50, 140), (D - 140, 50), (0, 50)]))
add("4", D, R(440, 0, 540, 700), R(0, 150, 600, 250), P((408, 700), (540, 700), (132, 250), (0, 250)))
add("5", D, S([(D, 650), (50, 650), (50, 375), (D - 140, 375), (D - 50, 285), (D - 50, 140), (D - 140, 50), (0, 50)]))
add("6", D, S([(D, 650), (140, 650), (50, 560), (50, 140), (140, 50), (D - 140, 50), (D - 50, 140), (D - 50, 285), (D - 140, 375), (50, 375)]))
add("7", D, S([(0, 650), (D, 650)]), S([(D - 40, 640), (130, -90)]))
add("8", D, ringc(0, 325, D, 700), ringc(0, 0, D, 425))
add("9", D, S([(0, 50), (D - 140, 50), (D - 50, 140), (D - 50, 560), (D - 140, 650), (140, 650), (50, 560), (50, 465), (140, 375), (D - 50, 375)]))

# ---- punctuation
add(" ", 300)
add(".", 100, R(0, 0, 100, 100))
add(",", 160, R(30, 0, 130, 100), P((30, 0), (130, 0), (50, -140), (-10, -140)), clip=False)
add(":", 100, R(0, 0, 100, 100), R(0, 330, 100, 430))
add(";", 160, R(30, 330, 130, 430), R(30, 0, 130, 100), P((30, 0), (130, 0), (50, -140), (-10, -140)), clip=False)
add("!", 100, R(0, 220, 100, 700), R(0, 0, 100, 100))
add("?", W - 20, S([(0, 650), (W - 70, 650), (W - 70, 400), (275, 400), (275, 250)]), R(225, 0, 325, 100))
add("-", 380, R(0, 300, 380, 400))
add("_", 640, R(0, -110, 640, -10), clip=False)
add("+", 520, S([(0, 350), (520, 350)]), S([(260, 90), (260, 610)]))
add("=", 520, R(0, 190, 520, 290), R(0, 410, 520, 510))
add("/", 420, arm(365, 55))
add("\\", 420, arm(55, 365))
add("(", 260, S([(260, 800), (140, 700), (140, 0), (260, -100)]), clip=False)
add(")", 260, S([(0, 800), (120, 700), (120, 0), (0, -100)]), clip=False)
add("[", 240, S([(240, 800), (50, 800), (50, -100), (240, -100)]), clip=False)
add("]", 240, S([(0, 800), (190, 800), (190, -100), (0, -100)]), clip=False)
add("'", 100, R(0, 500, 100, 700))
add('"', 300, R(0, 500, 100, 700), R(200, 500, 300, 700))
add("*", 460, S([(230, 100), (230, 600)], 80), S([(20, 150), (440, 550)], 80), S([(20, 550), (440, 150)], 80))
add("#", 640, R(110, 0, 200, 700), R(440, 0, 530, 700), R(0, 180, 640, 270), R(0, 430, 640, 520))
add("%", 760, arm(705, 55), R(0, 460, 190, 700), R(570, 0, 760, 240))
add("<", 520, S([(520, 650), (50, 350), (520, 50)], 90))
add(">", 520, S([(0, 650), (470, 350), (0, 50)], 90))


# ---- lowercase: x-height 500, ascenders 700, descenders to -200, same stroke and the same F-style cuts
def addl(ch, w, *parts):
    G[ch] = (w, unary_union(parts).intersection(box(0, -200, w, 700)))


def lring(w, y0=0, y1=500):
    return R(0, y0, w, y1).difference(R(100, y0 + 100, w - 100, y1 - 100))


def ctop(w):  # the F terminal at x-height
    return P((0, 500), (w, 500), (w, 332), (w - 74, 400), (0, 400))


def cbot(w):
    return P((0, 0), (w, 0), (w, 168), (w - 74, 100), (0, 100))


def ctop_l_x(w, span=200):
    return P((w - span, 500), (w, 500), (w, 332), (w - 74, 400), (w - span, 400))


def cbot_x(w, span=200):
    return P((w - span, 0), (w, 0), (w, 168), (w - 74, 100), (w - span, 100))


def cbl_x(span=200):
    return P((span, 0), (0, 0), (0, 168), (74, 100), (span, 100))


def cbl(w):
    return P((w, 0), (0, 0), (0, 168), (74, 100), (w, 100))


L = 560


def arch(x0, x1):
    # stem up to the x-height, a flat top, then the F-style cut down to the next stem
    return S([(x0 + 50, 0), (x0 + 50, 450), (x1 - 140, 450), (x1 - 50, 360), (x1 - 50, 0)])


addl("a", L, S([(0, 450), (L - 120, 450), (L - 50, 380), (L - 50, 0)]), S([(L - 50, 250), (120, 250), (50, 180), (50, 120), (120, 50), (L, 50)]))
addl("b", L, R(0, 0, 100, 700), S([(50, 450), (L - 120, 450), (L - 50, 380), (L - 50, 120), (L - 120, 50), (50, 50)]))
addl("c", L, S([(L, 450), (120, 450), (50, 380), (50, 120), (120, 50), (L, 50)]), ctop_l_x(L), cbot_x(L))
addl("d", L, R(L - 100, 0, L, 700), S([(L - 50, 450), (120, 450), (50, 380), (50, 120), (120, 50), (L - 50, 50)]))
addl("e", L, S([(50, 250), (L - 50, 250), (L - 50, 380), (L - 120, 450), (120, 450), (50, 380), (50, 120), (120, 50), (L, 50)]), cbot_x(L))
addl("f", 400, S([(150, 0), (150, 560), (240, 650), (400, 650)]), ctop_l(400, 160), R(0, 400, 300, 500))
def cbl_g(w):
    return P((w, -200), (0, -200), (0, -32), (74, -100), (w, -100))


addl("g", L, ringc(0, 0, L, 500, 70), S([(L - 50, 300), (L - 50, -60), (L - 140, -150), (70, -150)]), P((200, -200), (0, -200), (0, -32), (74, -100), (200, -100)))
addl("h", L, R(0, 0, 100, 700), arch(0, L))
addl("i", 100, R(0, 0, 100, 500), R(0, 600, 100, 700))
addl("j", 200, R(100, -200, 200, 500), R(100, 600, 200, 700), P((200, -200), (0, -200), (0, -32), (74, -100), (200, -100)))
addl("k", L, R(0, 0, 100, 700), S([(50, 230), (L + 110, 500 + 0.55 * 60)]), S([(50, 230), (L + 110, 230 - 0.55 * (L + 60))]))
addl("l", 260, R(0, 0, 100, 700), P((0, 0), (260, 0), (260, 168), (186, 100), (0, 100)))
addl("m", 820, arch(0, 420), arch(340, 820))
addl("n", L, arch(0, L))
addl("o", L, ringc(0, 0, L, 500, 70))
addl("p", L, R(0, -200, 100, 500), S([(50, 450), (L - 120, 450), (L - 50, 380), (L - 50, 120), (L - 120, 50), (50, 50)]))
addl("q", L, R(L - 100, -200, L, 500), S([(L - 50, 450), (120, 450), (50, 380), (50, 120), (120, 50), (L - 50, 50)]))
addl("r", 420, R(0, 0, 100, 500), P((0, 500), (420, 500), (420, 332), (346, 400), (0, 400)))
addl("s", L, S([(L, 450), (120, 450), (50, 380), (50, 320), (120, 250), (L - 120, 250), (L - 50, 180), (L - 50, 120), (L - 120, 50), (0, 50)]), ctop_l_x(L), cbl_x())
addl("t", 400, R(100, 0, 200, 700), R(0, 400, 400, 500), R(100, 0, 400, 100))
addl("u", L, S([(50, 500), (50, 120), (120, 50), (L - 120, 50), (L - 50, 120), (L - 50, 500)]))
addl("v", L, arm(55, 280, 500, 0), arm(505, 280, 500, 0))
addl("w", 860, arm(55, 215, 500, 0), arm(405, 215, 500, 0), arm(455, 645, 500, 0), arm(805, 645, 500, 0))
addl("x", L, arm(55, 505, 500, 0), arm(505, 55, 500, 0))
addl("y", L, arm(505, 105, 500, -200), arm(55, 280, 500, 100))
addl("z", L, R(0, 400, L, 500), R(0, 0, L, 100), zdiag(L, 400, 100))


# ---- extra characters the website uses, plus common accents and curly quotes
def addx(ch, w, *parts, clip=False):
    G[ch] = (w, unary_union(parts))


addx("&", 680, ringc(0, 0, 680, 430), ringc(60, 330, 520, 700), arm(150, 590, 560, 0), clip=True)
G["&"] = (680, G["&"][1].intersection(box(0, 0, 680, 700)))
addx("@", 800, ringc(0, 0, 800, 700), ringc(210, 190, 590, 510, 50), R(490, 190, 590, 510), R(200, 420, 500, 520))
addx("$", W, G["S"][1], R(W / 2 - 50, -80, W / 2 + 50, 780))
addx("·", 100, R(0, 300, 100, 400))
addx("…", 520, R(0, 0, 100, 100), R(210, 0, 310, 100), R(420, 0, 520, 100))
addx("–", 560, R(0, 300, 560, 400))
addx("©", 760, ringc(0, 0, 760, 700, 150), S([(520, 480), (330, 480), (330, 220), (520, 220)], 80))
addx("°", 260, ringc(0, 440, 260, 700, 40))
addx("‘", 100, P((40, 700), (100, 700), (60, 500), (0, 500)))
addx("’", 100, P((40, 700), (100, 700), (60, 500), (0, 500)))
addx("“", 300, P((40, 700), (100, 700), (60, 500), (0, 500)), P((240, 700), (300, 700), (260, 500), (200, 500)))
addx("”", 300, P((40, 700), (100, 700), (60, 500), (0, 500)), P((240, 700), (300, 700), (260, 500), (200, 500)))

DIA = lambda cx_, y0: [R(cx_ - 150, y0, cx_ - 50, y0 + 100), R(cx_ + 50, y0, cx_ + 150, y0 + 100)]
ACUTE = lambda cx_, y0: [P((cx_ - 20, y0), (cx_ + 80, y0), (cx_ + 130, y0 + 130), (cx_ + 30, y0 + 130))]
GRAVE = lambda cx_, y0: [P((cx_ - 80, y0), (cx_ + 20, y0), (cx_ - 30, y0 + 130), (cx_ - 130, y0 + 130))]
for base, marks in {"a": "äáà", "e": "ëéè", "i": "ïíì", "o": "öóò", "u": "üúù"}.items():
    w, g = G[base]
    top = 760 if base != "i" else 800
    for ch, fn in zip(marks, (DIA, ACUTE, GRAVE)):
        parts = [g] + fn(w / 2, 560 if base != "i" else 660)
        if base == "i":
            parts = [R(0, 0, 100, 500)] + fn(w / 2, 560)
        G[ch] = (w, unary_union(parts))
for ch, base, fn in (("Ä", "A", DIA), ("Ö", "O", DIA), ("Ü", "U", DIA), ("É", "E", ACUTE)):
    w, g = G[base]
    G[ch] = (w, unary_union([g] + fn(w / 2, 760)))
G["ç"] = (G["c"][0], unary_union([G["c"][1], R(G["c"][0] / 2 - 50, -120, G["c"][0] / 2 + 50, 0)]))
G["ñ"] = (G["n"][0], unary_union([G["n"][1], R(100, 600, 460, 680)]))
G["ß"] = (L, unary_union([G["b"][1].intersection(box(0, 0, L, 700)), R(0, 0, 100, 700)]))

# (lowercase has its own glyphs now)
# lowercase used the same capitals (a display wordmark face)
LOW = {}


def build(fmt, path):
    names = [".notdef"]
    cmap = {}
    gl = {}
    metrics = {}
    for ch, (w, g) in list(G.items()):
        name = {" ": "space", ".": "period", ",": "comma", ":": "colon", ";": "semicolon", "!": "exclam", "?": "question",
                "-": "hyphen", "_": "underscore", "+": "plus", "=": "equal", "/": "slash", "\\": "backslash", "(": "parenleft",
                ")": "parenright", "[": "bracketleft", "]": "bracketright", "'": "quotesingle", '"': "quotedbl", "*": "asterisk",
                "#": "numbersign", "%": "percent", "<": "less", ">": "greater"}.get(ch, {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine"}.get(ch, ch if ord(ch) < 128 else "uni%04X" % ord(ch)))
        names.append(name)
        cmap[ord(ch)] = name
        gl[name] = (w, g)
    for lo, up in LOW.items():
        cmap[ord(lo)] = cmap[ord(up)]
    order = names
    fb = FontBuilder(1000, isTTF=(fmt == "ttf"))
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    glyphs = {}
    hm = {}
    # .notdef: an empty box
    def draw(pen, g, dx, flip):
        polys = [g] if g.geom_type == "Polygon" else list(g.geoms)
        for poly in polys:
            if poly.is_empty:
                continue
            poly = orient(poly, sign=(-1.0 if fmt == "ttf" else 1.0))
            for r in [poly.exterior] + list(poly.interiors):
                pts = [(round(x) + dx, round(y)) for x, y in list(r.coords)[:-1]]
                pen.moveTo(pts[0])
                for p in pts[1:]:
                    pen.lineTo(p)
                pen.closePath()
    notdef = ring(500, 60, 700)
    for name in order:
        if name == ".notdef":
            w, g = 500, notdef
        else:
            w, g = gl[name]
        adv = w + 2 * BEAR if name != "space" else w
        if fmt == "ttf":
            pen = TTGlyphPen(None)
            if not g.is_empty:
                draw(pen, g, BEAR if name != "space" else 0, False)
            glyphs[name] = pen.glyph()
        else:
            pen = T2CharStringPen(adv, None)
            if not g.is_empty:
                draw(pen, g, BEAR if name != "space" else 0, False)
            glyphs[name] = pen.getCharString()
        hm[name] = (adv, (round(g.bounds[0]) + (BEAR if name != "space" else 0)) if not g.is_empty else 0)
    if fmt == "ttf":
        fb.setupGlyf(glyphs)
    else:
        fb.setupCFF("FEN1Display-Regular", {"FullName": "FEN1 Display Regular"}, glyphs, {})
    fb.setupHorizontalMetrics(hm)
    fb.setupHorizontalHeader(ascent=860, descent=-240)
    fb.setupNameTable({"familyName": "FEN1 Display", "styleName": "Regular", "uniqueFontIdentifier": "FEN1 Display Regular 1.8",
                       "fullName": "FEN1 Display Regular", "psName": "FEN1Display-Regular", "version": "Version 1.8"})
    fb.setupOS2(sTypoAscender=860, sTypoDescender=-240, sTypoLineGap=0, usWinAscent=900, usWinDescent=260, sCapHeight=700, sxHeight=700,
                achVendID="FEN1", fsType=0)
    fb.setupPost()
    fb.save(path)


def g_lsb(*a):
    return 0


if __name__ == "__main__":
    out = sys.argv[1]
    build("ttf", out + "/FEN1_Display_Regular.ttf")
    build("otf", out + "/FEN1_Display_Regular.otf")
    print("built", len(G), "glyphs")
