"""
Builds the MoonMovement illustration set into public/art/*.svg.

Flat "manga panel, sumi ink, moonlight" scenes in the brand palette: layered
Indian skylines (domes, minarets, shikharas, water tanks), screentone shading,
and the waxing moon. Deterministic (seeded), so re-running gives the same files.

    python3 scripts/art/build_art.py
"""
import math
import os
import random

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "art")

NIGHT = "#121110"
DEEP = "#0A0908"
PANEL = "#1B1A18"
RAISE = "#262420"
INK = "#3A3631"
PAPER = "#F0EBE1"
MIST = "#A39E94"
MOON = "#FFD447"
MOON_DEEP = "#F2B81F"
AKANE = "#E8553D"  # shu / vermilion
VIOLET = "#D9CBA8"  # washi glow (no purple)

W, H = 1440, 560


def defs(extra=""):
    return f"""<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="{DEEP}"/>
    <stop offset="0.55" stop-color="{NIGHT}"/>
    <stop offset="1" stop-color="#2B2622"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="{MOON}" stop-opacity="0.38"/>
    <stop offset="0.45" stop-color="{MOON}" stop-opacity="0.10"/>
    <stop offset="1" stop-color="{MOON}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="horizon" cx="0.5" cy="1" r="0.7">
    <stop offset="0" stop-color="{AKANE}" stop-opacity="0.28"/>
    <stop offset="1" stop-color="{AKANE}" stop-opacity="0"/>
  </radialGradient>
  <pattern id="tone" width="7" height="7" patternUnits="userSpaceOnUse">
    <circle cx="3.5" cy="3.5" r="1.05" fill="{PAPER}" fill-opacity="0.10"/>
  </pattern>
  <pattern id="toneDark" width="6" height="6" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="3" r="1.1" fill="#000" fill-opacity="0.22"/>
  </pattern>
  <pattern id="moonTone" width="6" height="6" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="3" r="1.15" fill="{MOON_DEEP}" fill-opacity="0.55"/>
  </pattern>
  {extra}
</defs>"""


def sky(rng, star_count=140, top=0, bottom=H * 0.7):
    parts = [f'<rect width="{W}" height="{H}" fill="url(#sky)"/>',
             f'<rect y="{H*0.35:.0f}" width="{W}" height="{H*0.65:.0f}" fill="url(#horizon)"/>']
    for _ in range(star_count):
        x, y = rng.uniform(0, W), rng.uniform(top, bottom)
        r = rng.choice([0.7, 0.9, 1.1, 1.1, 1.4, 1.8])
        o = rng.uniform(0.35, 0.95)
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{PAPER}" fill-opacity="{o:.2f}"/>')
    # a few four-point sparkles
    for _ in range(6):
        x, y = rng.uniform(0, W), rng.uniform(top, bottom * 0.8)
        parts.append(sparkle(x, y, rng.uniform(5, 9)))
    return "\n".join(parts)


def sparkle(x, y, s, color=PAPER, o=0.9):
    return (f'<path d="M{x:.1f} {y-s:.1f} Q{x:.1f} {y:.1f} {x+s:.1f} {y:.1f} Q{x:.1f} {y:.1f} '
            f'{x:.1f} {y+s:.1f} Q{x:.1f} {y:.1f} {x-s:.1f} {y:.1f} Q{x:.1f} {y:.1f} {x:.1f} {y-s:.1f}Z" '
            f'fill="{color}" fill-opacity="{o}"/>')


def moon(cx, cy, r, lit=0.62, uid="m"):
    """Waxing moon: lit disc with a night-coloured shadow offset to the left.
    lit: 0 = new moon, 1 = full."""
    off = r * 2 * lit
    return f"""<circle cx="{cx}" cy="{cy}" r="{r*2.6:.0f}" fill="url(#glow)"/>
<clipPath id="{uid}c"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>
<g clip-path="url(#{uid}c)">
  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{MOON}"/>
  <circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#moonTone)" opacity="0.55"/>
  <circle cx="{cx + r*0.28:.1f}" cy="{cy - r*0.22:.1f}" r="{r*0.16:.1f}" fill="{MOON_DEEP}" opacity="0.55"/>
  <circle cx="{cx + r*0.05:.1f}" cy="{cy + r*0.35:.1f}" r="{r*0.11:.1f}" fill="{MOON_DEEP}" opacity="0.5"/>
  <circle cx="{cx + r*0.5:.1f}" cy="{cy + r*0.25:.1f}" r="{r*0.07:.1f}" fill="{MOON_DEEP}" opacity="0.5"/>
  <circle cx="{cx - off:.1f}" cy="{cy}" r="{r*1.02:.1f}" fill="{RAISE}"/>
  <circle cx="{cx - off:.1f}" cy="{cy}" r="{r*1.02:.1f}" fill="url(#tone)"/>
</g>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{DEEP}" stroke-width="3"/>"""


def speed_lines(cx, cy, rng, n=34, r0=140, r1=900, o=0.05):
    out = []
    for i in range(n):
        a = (i / n) * math.tau + rng.uniform(-0.04, 0.04)
        w = rng.uniform(0.003, 0.009)
        x1, y1 = cx + math.cos(a - w) * r1, cy + math.sin(a - w) * r1
        x2, y2 = cx + math.cos(a + w) * r1, cy + math.sin(a + w) * r1
        x0, y0 = cx + math.cos(a) * r0, cy + math.sin(a) * r0
        out.append(f'<path d="M{x0:.0f} {y0:.0f} L{x1:.0f} {y1:.0f} L{x2:.0f} {y2:.0f}Z" fill="{PAPER}" fill-opacity="{o}"/>')
    return "\n".join(out)


# --- skyline ---------------------------------------------------------------

def windows(x, y, w, h, rng, lit=0.22, color=MOON, size=4, gap=12):
    out = []
    cols = max(1, int((w - 8) // gap))
    rows = max(1, int((h - 12) // (gap + 3)))
    ox = x + (w - (cols - 1) * gap - size) / 2
    for r in range(rows):
        for c in range(cols):
            if rng.random() < lit:
                o = rng.uniform(0.45, 1)
                out.append(f'<rect x="{ox + c*gap:.1f}" y="{y + 10 + r*(gap+3):.1f}" width="{size}" height="{size+1}" fill="{color}" fill-opacity="{o:.2f}"/>')
    return "".join(out)


def dome(x, base, w, h, fill):
    """Mughal dome on a drum, with a finial."""
    r = w / 2
    cx = x + r
    return (f'<rect x="{x:.0f}" y="{base-h:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{fill}"/>'
            f'<path d="M{x-4:.0f} {base-h:.0f} C{x-4:.0f} {base-h-r*1.5:.0f} {cx:.0f} {base-h-r*1.7:.0f} {cx:.0f} {base-h-r*2.0:.0f} '
            f'C{cx:.0f} {base-h-r*1.7:.0f} {x+w+4:.0f} {base-h-r*1.5:.0f} {x+w+4:.0f} {base-h:.0f}Z" fill="{fill}"/>'
            f'<rect x="{cx-1:.0f}" y="{base-h-r*2.0-14:.0f}" width="2" height="14" fill="{fill}"/>')


def minaret(x, base, h, fill, w=10):
    return (f'<rect x="{x:.0f}" y="{base-h:.0f}" width="{w}" height="{h:.0f}" fill="{fill}"/>'
            f'<rect x="{x-3:.0f}" y="{base-h*0.62:.0f}" width="{w+6}" height="4" fill="{fill}"/>'
            f'<rect x="{x-3:.0f}" y="{base-h*0.9:.0f}" width="{w+6}" height="4" fill="{fill}"/>'
            f'<path d="M{x-2:.0f} {base-h:.0f} Q{x+w/2:.0f} {base-h-18:.0f} {x+w+2:.0f} {base-h:.0f}Z" fill="{fill}"/>')


def shikhara(x, base, w, h, fill):
    """Nagara temple spire: curvilinear tower with an amalaka cap and flag."""
    cx = x + w / 2
    top = base - h
    return (f'<path d="M{x:.0f} {base:.0f} L{x:.0f} {base-h*0.25:.0f} C{x+w*0.05:.0f} {top+h*0.35:.0f} {cx-w*0.18:.0f} {top+h*0.08:.0f} {cx-5:.0f} {top+6:.0f} '
            f'L{cx+5:.0f} {top+6:.0f} C{cx+w*0.18:.0f} {top+h*0.08:.0f} {x+w*0.95:.0f} {top+h*0.35:.0f} {x+w:.0f} {base-h*0.25:.0f} L{x+w:.0f} {base:.0f}Z" fill="{fill}"/>'
            f'<ellipse cx="{cx:.0f}" cy="{top+3:.0f}" rx="9" ry="4" fill="{fill}"/>'
            f'<rect x="{cx-1:.0f}" y="{top-22:.0f}" width="2" height="24" fill="{fill}"/>'
            f'<path d="M{cx+1:.0f} {top-22:.0f} L{cx+16:.0f} {top-17:.0f} L{cx+1:.0f} {top-12:.0f}Z" fill="{AKANE}"/>')


def water_tank(x, base, fill):
    return (f'<rect x="{x+6:.0f}" y="{base-70:.0f}" width="3" height="70" fill="{fill}"/>'
            f'<rect x="{x+31:.0f}" y="{base-70:.0f}" width="3" height="70" fill="{fill}"/>'
            f'<path d="M{x+7:.0f} {base-40:.0f} L{x+33:.0f} {base-66:.0f} M{x+33:.0f} {base-40:.0f} L{x+7:.0f} {base-66:.0f}" stroke="{fill}" stroke-width="2"/>'
            f'<rect x="{x:.0f}" y="{base-96:.0f}" width="40" height="28" rx="4" fill="{fill}"/>'
            f'<path d="M{x:.0f} {base-96:.0f} Q{x+20:.0f} {base-110:.0f} {x+40:.0f} {base-96:.0f}Z" fill="{fill}"/>')


def skyline(rng, base, fill, hmin, hmax, lit=0.18, x0=-20, x1=W + 20,
            landmarks=(), win=True, antenna=0.25, gaps=(0, 4, 10, 18)):
    """A row of towers between x0 and x1. landmarks: list of (x, kind, size)."""
    out = []
    # keep clear sky around landmarks so their silhouettes read
    span = {"dome": lambda s: (-40, s + 40), "shikhara": lambda s: (-14, s + 14), "tank": lambda s: (-20, 60)}
    reserved = [(lx + span[k](sz)[0], lx + span[k](sz)[1]) for lx, k, sz in landmarks]
    x = x0
    while x < x1:
        w = rng.choice([34, 42, 50, 58, 66, 80])
        hit = next((r for r in reserved if x < r[1] and x + w > r[0]), None)
        if hit:
            x = hit[1] + 6
            continue
        h = rng.uniform(hmin, hmax)
        out.append(f'<rect x="{x:.0f}" y="{base-h:.0f}" width="{w}" height="{h+2:.0f}" fill="{fill}"/>')
        if rng.random() < 0.3:  # stepped top
            out.append(f'<rect x="{x+w*0.2:.0f}" y="{base-h-14:.0f}" width="{w*0.6:.0f}" height="16" fill="{fill}"/>')
        if rng.random() < antenna:
            out.append(f'<rect x="{x+w/2-1:.0f}" y="{base-h-34:.0f}" width="2" height="34" fill="{fill}"/>'
                       f'<circle cx="{x+w/2:.0f}" cy="{base-h-35:.0f}" r="2.2" fill="{AKANE}"/>')
        if win:
            out.append(windows(x, base - h, w, h, rng, lit=lit))
        x += w + rng.choice(gaps)
    for lx, kind, size in landmarks:
        if size == 1:  # placeholder: only reserves sky (e.g. for a tower drawn elsewhere)
            continue
        if kind == "dome":
            out.append(dome(lx, base, size, size * 0.9, fill))
            out.append(minaret(lx - 26, base, size * 2.3, fill))
            out.append(minaret(lx + size + 16, base, size * 2.3, fill))
        elif kind == "shikhara":
            out.append(shikhara(lx, base, size, size * 2.2, fill))
        elif kind == "tank":
            th = rng.uniform(70, 110)
            out.append(f'<rect x="{lx-14:.0f}" y="{base-th:.0f}" width="68" height="{th+2:.0f}" fill="{fill}"/>')
            out.append(water_tank(lx, base - th, fill))
    return "\n".join(out)


def ground(y, fill=DEEP):
    return f'<rect x="0" y="{y}" width="{W}" height="{H-y+2}" fill="{fill}"/>'


def person(x, base, h=46, fill=DEEP, bag=False, flip=False, arm_up=False):
    """Simple ink silhouette: head + rounded torso + legs."""
    s = h / 46
    t = f'translate({x:.0f} {base:.0f}) scale({-s if flip else s:.3f} {s:.3f})'
    arm = ('<path d="M6 -32 L16 -50" stroke="{f}" stroke-width="4.5" stroke-linecap="round"/>' if arm_up
           else '<path d="M6 -30 L10 -16" stroke="{f}" stroke-width="4.5" stroke-linecap="round"/>').format(f=fill)
    b = f'<rect x="-11" y="-30" width="6" height="12" rx="2" fill="{fill}"/>' if bag else ""
    return (f'<g transform="{t}"><circle cx="0" cy="-40" r="6" fill="{fill}"/>'
            f'<path d="M-7 -32 Q0 -36 7 -32 L7 -14 L-7 -14Z" fill="{fill}"/>'
            f'<rect x="-6" y="-15" width="4.5" height="15" fill="{fill}"/><rect x="1.5" y="-15" width="4.5" height="15" fill="{fill}"/>'
            f'{arm}{b}</g>')


def frame():
    """Inner panel border like a manga frame."""
    return f'<rect x="1.5" y="1.5" width="{W-3}" height="{H-3}" fill="none" stroke="{DEEP}" stroke-width="3"/>'


def svg(body, extra_defs="", label=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
            f'preserveAspectRatio="xMidYMid slice" role="img" aria-label="{label}">\n'
            f'{defs(extra_defs)}\n{body}\n</svg>\n')


# --- scenes ----------------------------------------------------------------

def scene_communities():
    """Rooftop chai meetup under string lights, city behind."""
    rng = random.Random(11)
    b = [sky(rng)]
    b.append(moon(1180, 140, 74, 0.34, "mc"))
    b.append(skyline(rng, 430, "#23201D", 90, 210, lit=0.12, x1=1060, landmarks=[(250, "dome", 64), (820, "shikhara", 62)]))
    b.append(skyline(rng, 470, "#1A1816", 50, 130, lit=0.2, landmarks=[(560, "tank", 0)]))
    # rooftop slab
    b.append(f'<rect x="0" y="460" width="{W}" height="100" fill="{DEEP}"/>')
    b.append(f'<rect x="0" y="460" width="{W}" height="100" fill="url(#toneDark)"/>')
    b.append(f'<rect x="0" y="452" width="{W}" height="10" fill="#0B0A09"/>')
    # string lights: catenary between poles
    for (xa, xb, sag) in [(560, 1000, 50), (1000, 1420, 46)]:
        b.append(f'<rect x="{xa-2}" y="300" width="4" height="160" fill="#0B0A09"/>')
        b.append(f'<rect x="{xb-2}" y="300" width="4" height="160" fill="#0B0A09"/>')
        mx = (xa + xb) / 2
        b.append(f'<path d="M{xa} 304 Q{mx} {304+sag*2} {xb} 304" fill="none" stroke="#0B0A09" stroke-width="2"/>')
        for i in range(1, 14):
            t = i / 14
            x = (1 - t) ** 2 * xa + 2 * (1 - t) * t * mx + t ** 2 * xb
            y = (1 - t) ** 2 * 304 + 2 * (1 - t) * t * (304 + sag * 2) + t ** 2 * 304
            c = MOON if i % 3 else AKANE
            b.append(f'<circle cx="{x:.0f}" cy="{y+6:.0f}" r="9" fill="{c}" fill-opacity="0.18"/>'
                     f'<circle cx="{x:.0f}" cy="{y+6:.0f}" r="3.6" fill="{c}"/>')
    # table, chai and people sit right of centre, clear of the hero title
    b.append('<g transform="translate(170 0)">')
    # table with chai glasses + laptop glow
    b.append(f'<rect x="830" y="410" width="240" height="10" rx="3" fill="#0B0A09"/>'
             f'<rect x="850" y="418" width="6" height="42" fill="#0B0A09"/><rect x="1044" y="418" width="6" height="42" fill="#0B0A09"/>')
    b.append(f'<path d="M920 410 L930 384 L986 384 L996 410Z" fill="#0B0A09"/>'
             f'<path d="M934 386 L982 386 L974 368 L942 368Z" fill="{VIOLET}" fill-opacity="0.55"/>'
             f'<ellipse cx="958" cy="372" rx="70" ry="30" fill="{VIOLET}" fill-opacity="0.12"/>')
    for gx in (870, 1010, 1030):
        b.append(f'<path d="M{gx} 410 L{gx-4} 394 L{gx+12} 394 L{gx+8} 410Z" fill="{MOON}" fill-opacity="0.85"/>')
        b.append(f'<path d="M{gx+4} 390 q4 -8 0 -14 q-4 -6 0 -12" fill="none" stroke="{PAPER}" stroke-opacity="0.35" stroke-width="1.5"/>')
    # people around the table
    for x, h, kw in [(800, 58, {}), (770, 52, {"flip": True}), (1100, 60, {"arm_up": True, "flip": True}),
                     (1140, 54, {"bag": True}), (1210, 56, {}), (1250, 50, {"flip": True})]:
        b.append(person(x, 460, h, "#0B0A09", **kw))
    b.append('</g>')
    b.append(frame())
    return svg("\n".join(b), label="Founders meeting on a rooftop under string lights")


def scene_news():
    """Paper planes carrying the news across the skyline, broadcast tower."""
    rng = random.Random(23)
    b = [sky(rng)]
    b.append(moon(1260, 130, 76, 0.5, "mn"))
    b.append(skyline(rng, 440, "#23201D", 90, 220, lit=0.12, landmarks=[(470, "shikhara", 64), (970, "shikhara", 1)], gaps=(4, 12, 24)))
    # broadcast tower
    tx, base = 1030, 470
    b.append(f'<path d="M{tx-44} {base} L{tx-6} 150 L{tx+6} 150 L{tx+44} {base}Z" fill="#1A1816"/>')
    for i in range(7):
        y = base - i * 46
        hw = 44 - i * 5.4
        b.append(f'<path d="M{tx-hw:.0f} {y} L{tx+hw-5.4:.0f} {y-46} M{tx+hw:.0f} {y} L{tx-hw+5.4:.0f} {y-46}" stroke="{NIGHT}" stroke-width="2"/>')
    b.append(f'<rect x="{tx-1}" y="110" width="2" height="42" fill="#1A1816"/><circle cx="{tx}" cy="108" r="4" fill="{AKANE}"/>')
    for i, r in enumerate((26, 48, 72)):
        b.append(f'<path d="M{tx-r} {108-r*0.4:.0f} A{r} {r} 0 0 1 {tx+r} {108-r*0.4:.0f}" fill="none" stroke="{AKANE}" stroke-opacity="{0.6-i*0.17:.2f}" stroke-width="3" stroke-linecap="round"/>')
    b.append(skyline(rng, 480, "#1A1816", 50, 120, lit=0.2, landmarks=[(1240, "tank", 0), (960, "tank", 1)]))
    b.append(ground(478))
    b.append(f'<rect x="0" y="478" width="{W}" height="90" fill="url(#toneDark)"/>')
    # paper planes with dashed trails
    planes = [(260, 170, -12, 1.25, "M60 300 Q160 120 260 170"), (620, 110, 8, 0.9, "M420 210 Q520 60 620 110"),
              (1330, 300, -20, 1.0, "M1180 380 Q1250 260 1330 300")]
    for x, y, rot, s, trail in planes:
        b.append(f'<path d="{trail}" fill="none" stroke="{PAPER}" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>')
        b.append(f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
                 f'<path d="M0 0 L-46 -14 L-30 0Z" fill="{PAPER}"/>'
                 f'<path d="M0 0 L-46 -14 L-36 10Z" fill="{MIST}"/>'
                 f'<path d="M-30 0 L-36 10 L-26 2Z" fill="#8C8579"/></g>')
    # folded newspaper on ground
    b.append(f'<g transform="translate(150 528) rotate(-6)"><rect x="0" y="-34" width="120" height="34" fill="{PAPER}"/>'
             f'<rect x="8" y="-28" width="60" height="7" fill="{NIGHT}"/><rect x="8" y="-17" width="104" height="3" fill="{MIST}"/>'
             f'<rect x="8" y="-10" width="80" height="3" fill="{MIST}"/><rect x="76" y="-28" width="36" height="7" fill="{AKANE}"/></g>')
    b.append(frame())
    return svg("\n".join(b), label="Paper planes carrying news over a city at night")


def scene_events():
    """Open-air stage, spotlights, festoon flags, crowd in the foreground."""
    rng = random.Random(37)
    b = [sky(rng, 110)]
    b.append(moon(1050, 92, 46, 0.3, "me"))
    b.append(skyline(rng, 380, "#23201D", 80, 200, lit=0.1, landmarks=[(150, "dome", 50), (1300, "shikhara", 50)]))
    # stage group: scaled and pushed right so it clears the hero title
    b.append('<g transform="translate(688 128) scale(0.7)">')
    # spotlights
    for x, ang, c in [(470, -18, MOON), (970, 18, MOON), (720, 0, VIOLET)]:
        b.append(f'<g transform="translate({x} 420) rotate({ang})"><path d="M-10 0 L-120 -420 L120 -420 L10 0Z" fill="{c}" fill-opacity="0.09"/>'
                 f'<path d="M-4 0 L-50 -420 L50 -420 L4 0Z" fill="{c}" fill-opacity="0.08"/></g>')
    # stage
    b.append(f'<rect x="380" y="250" width="680" height="16" fill="#0B0A09"/>'
             f'<rect x="380" y="250" width="14" height="190" fill="#0B0A09"/><rect x="1046" y="250" width="14" height="190" fill="#0B0A09"/>'
             f'<rect x="394" y="266" width="652" height="150" fill="{RAISE}"/>'
             f'<rect x="394" y="266" width="652" height="150" fill="url(#tone)"/>')
    # screen with moon logo
    b.append(f'<rect x="560" y="290" width="320" height="96" rx="4" fill="{NIGHT}" stroke="{INK}" stroke-width="3"/>'
             f'<circle cx="640" cy="338" r="24" fill="{MOON}"/><circle cx="630" cy="338" r="24" fill="{NIGHT}"/>'
             f'<rect x="684" y="322" width="150" height="12" rx="3" fill="{PAPER}"/><rect x="684" y="344" width="104" height="8" rx="3" fill="{MIST}"/>')
    b.append(f'<rect x="360" y="410" width="720" height="22" fill="#0B0A09"/>')
    b.append(person(720, 410, 50, "#0B0A09", arm_up=True))
    b.append(f'<rect x="748" y="378" width="3" height="32" fill="#0B0A09"/>')
    # festoon flags: one string over the stage (inside the scaled group), one across the left sky
    cols = [MOON, AKANE, VIOLET, PAPER]

    def festoon(xa, xb, y0, sag):
        mx = (xa + xb) / 2
        out = [f'<path d="M{xa} {y0} Q{mx} {y0+sag*2} {xb} {y0}" fill="none" stroke="#0B0A09" stroke-width="2"/>']
        n = int((xb - xa) / 30)
        for i in range(1, n):
            t = i / n
            x = (1 - t) ** 2 * xa + 2 * (1 - t) * t * mx + t ** 2 * xb
            y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t ** 2 * y0
            out.append(f'<path d="M{x-8:.0f} {y:.0f} L{x+8:.0f} {y:.0f} L{x:.0f} {y+18:.0f}Z" fill="{cols[i % 4]}" fill-opacity="0.9"/>')
        return "".join(out)

    b.append(festoon(380, 1060, 250, 40))
    b.append('</g>')
    b.append(festoon(-20, 960, 250, 60))
    # crowd: rows of heads + shoulders
    for row, (y, s, col) in enumerate([(470, 0.9, "#161412"), (505, 1.05, "#100F0D"), (548, 1.25, "#080706")]):
        x = -20 + row * 17
        while x < W + 40:
            hh = rng.uniform(0.9, 1.1) * s
            b.append(f'<circle cx="{x:.0f}" cy="{y-30*hh:.0f}" r="{11*hh:.1f}" fill="{col}"/>'
                     f'<path d="M{x-22*hh:.0f} {y+20} Q{x-22*hh:.0f} {y-16*hh:.0f} {x:.0f} {y-17*hh:.0f} Q{x+22*hh:.0f} {y-16*hh:.0f} {x+22*hh:.0f} {y+20}Z" fill="{col}"/>')
            if rng.random() < 0.06:  # phone torch
                b.append(f'<rect x="{x+8:.0f}" y="{y-70*hh:.0f}" width="7" height="12" rx="1.5" fill="{PAPER}"/>'
                         f'<circle cx="{x+11.5:.0f}" cy="{y-66*hh:.0f}" r="12" fill="{PAPER}" fill-opacity="0.12"/>')
            x += rng.uniform(36, 50) * s
    b.append(frame())
    return svg("\n".join(b), label="A crowd at an open-air startup event under the moon")


def scene_hall():
    """Hall of Fame: crown constellation over a podium of towers."""
    rng = random.Random(51)
    b = [sky(rng, 170)]
    b.append(moon(1350, 90, 42, 0.92, "mh"))
    # constellation: a crown, hung above the podium
    pts = {"l": (640, 230), "p1": (670, 130), "v1": (725, 185), "p2": (780, 90), "v2": (835, 185),
           "p3": (890, 130), "r": (920, 230)}
    edges = [("l", "p1"), ("p1", "v1"), ("v1", "p2"), ("p2", "v2"), ("v2", "p3"), ("p3", "r"), ("r", "l")]
    for a, c in edges:
        (x1, y1), (x2, y2) = pts[a], pts[c]
        b.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{PAPER}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="1 6" stroke-linecap="round"/>')
    for k, (x, y) in pts.items():
        big = k == "p2"
        b.append(f'<circle cx="{x}" cy="{y}" r="{18 if big else 9}" fill="{MOON if big else PAPER}" fill-opacity="0.16"/>'
                 f'<circle cx="{x}" cy="{y}" r="{4.5 if big else 3}" fill="{MOON if big else PAPER}"/>')
    for x in (720, 780, 840):
        b.append(f'<circle cx="{x}" cy="232" r="2.5" fill="{AKANE}"/>')
    b.append(sparkle(780, 90, 18, MOON, 1))
    # podium towers, rank 2 / 1 / 3 with crowns of light
    base = 480
    b.append(skyline(rng, base - 10, "#23201D", 90, 190, lit=0.1, landmarks=[(140, "shikhara", 56)]))
    for x, w, h, rank in [(990, 110, 230, "2"), (1120, 130, 320, "1"), (1270, 110, 180, "3")]:
        b.append(f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" fill="#1A1816"/>')
        b.append(f'<rect x="{x}" y="{base-h}" width="{w}" height="6" fill="{MOON if rank=="1" else MIST}"/>')
        b.append(windows(x, base - h + 50, w, h - 60, rng, lit=0.3))
        if rank != "1":
            b.append(f'<rect x="{x+w/2-1}" y="{base-h-40}" width="2" height="40" fill="#1A1816"/>')
            b.append(f'<path d="M{x+w/2+1} {base-h-40} L{x+w/2+30} {base-h-32} L{x+w/2+1} {base-h-24}Z" fill="{VIOLET}"/>')
        b.append(f'<text x="{x+w/2}" y="{base-h+38}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="28" fill="{MOON if rank=="1" else PAPER}" fill-opacity="0.9">{rank}</text>')
    b.append(f'<path d="M1163 {base-330} L1159 {base-362} L1173 {base-348} L1185 {base-370} L1197 {base-348} L1211 {base-362} L1207 {base-330}Z" fill="{MOON}"/>'
             f'<rect x="1163" y="{base-330}" width="44" height="5" fill="{MOON_DEEP}"/>')
    b.append(skyline(rng, base + 30, "#141311", 40, 110, lit=0.22, x0=-20, x1=960))
    b.append(skyline(rng, base + 30, "#141311", 40, 110, lit=0.22, x0=1400, x1=W + 20))
    b.append(ground(base + 28))
    b.append(frame())
    return svg("\n".join(b), label="A crown constellation above a podium of towers")


def scene_launch():
    """A founder on a hill with a telescope, city lights below: the start."""
    rng = random.Random(67)
    b = [sky(rng, 200, bottom=H * 0.8)]
    b.append(speed_lines(1030, 210, rng, n=48, r0=150, o=0.04))
    b.append(moon(1030, 210, 120, 0.58, "ml"))
    # small rocket trail arcing up
    b.append(f'<path d="M300 470 C360 300 460 200 600 140" fill="none" stroke="{PAPER}" stroke-opacity="0.5" stroke-width="2.5" stroke-dasharray="3 10" stroke-linecap="round"/>')
    b.append(f'<g transform="translate(600 140) rotate(55)"><path d="M0 -22 Q9 -8 8 12 L-8 12 Q-9 -8 0 -22Z" fill="{PAPER}"/>'
             f'<circle cx="0" cy="-4" r="3.5" fill="{VIOLET}"/><path d="M-8 6 L-14 16 L-8 14Z M8 6 L14 16 L8 14Z" fill="{AKANE}"/>'
             f'<path d="M-5 13 L0 30 L5 13Z" fill="{MOON}"/></g>')
    b.append(skyline(rng, 470, "#23201D", 40, 120, lit=0.22, landmarks=[(220, "dome", 46), (700, "shikhara", 48)], gaps=(4, 10, 20)))
    # hill
    b.append(f'<path d="M560 {H} C700 440 860 400 1040 404 C1220 408 1340 440 {W} 470 L{W} {H}Z" fill="#0B0A09"/>')
    b.append(f'<path d="M560 {H} C700 440 860 400 1040 404 C1220 408 1340 440 {W} 470 L{W} {H}Z" fill="url(#toneDark)"/>')
    b.append(f'<path d="M0 {H} L0 500 C200 490 400 500 620 {H}Z" fill="{DEEP}"/>')
    # telescope + person
    b.append(f'<g transform="translate(1000 404)"><path d="M0 0 L-14 -40 M0 0 L14 -40 M0 0 L0 -40" stroke="{DEEP}" stroke-width="3"/>'
             f'<g transform="translate(0 -44) rotate(-28)"><rect x="-30" y="-7" width="64" height="14" rx="3" fill="{DEEP}"/>'
             f'<rect x="30" y="-9" width="10" height="18" rx="2" fill="{DEEP}"/></g></g>')
    b.append(person(1058, 404, 62, DEEP, arm_up=True, flip=True))
    b.append(frame())
    return svg("\n".join(b), label="A founder with a telescope on a hill looking at the moon")


def main():
    os.makedirs(OUT, exist_ok=True)
    scenes = {
        "communities.svg": scene_communities(),
        "news.svg": scene_news(),
        "events.svg": scene_events(),
        "hall-of-fame.svg": scene_hall(),
        "launch.svg": scene_launch(),
    }
    for name, data in scenes.items():
        with open(os.path.join(OUT, name), "w") as f:
            f.write(data)
        print(f"{name:20s} {len(data)/1024:6.1f} KB")


if __name__ == "__main__":
    main()
