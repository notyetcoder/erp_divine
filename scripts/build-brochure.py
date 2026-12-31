#!/usr/bin/env python3
"""
Builds public/divine-erp-solutions-brochure.pdf (the brochure linked from the website).

Run from the repo root:  python3 scripts/build-brochure.py
Needs: reportlab. Uses the Poppins fonts if installed, otherwise Helvetica.
The logo is read from src/lib/logoMark.ts so the brochure always matches the website.
All wording restates what the website already says. Edit the text below and run it again.
"""
import re, sys
from pathlib import Path
from reportlab.lib.colors import HexColor, Color
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "divine-erp-solutions-brochure.pdf"

# ---- brand (from the visiting card) ----
NAVY, SOFT, GOLD = HexColor("#0d203e"), HexColor("#142d50"), HexColor("#f2c14a")
INK, MUTED, LINE = HexColor("#0d203e"), HexColor("#566781"), HexColor("#dfe6f0")
SURFACE, TINT = HexColor("#f3f6fb"), HexColor("#e9eff8")
WHITE = HexColor("#ffffff")
SOFTWHITE = HexColor("#cdd8ea")

SITE, EMAIL, WA = "erpdivine.vercel.app", "erpdivine@gmail.com", "+91 96647 75528"
WA_URL = "https://wa.me/919664775528?text=Hello%20Divine%20ERP%20Solutions%2C%20I%20would%20like%20to%20talk%20about%20my%20business%20process."
TAGLINE = "Less Manual Work. More Business."

# ---- fonts ----
FD = Path("/usr/share/fonts/truetype/google-fonts")
def font(name, file, fallback):
    p = FD / file
    if p.exists():
        pdfmetrics.registerFont(TTFont(name, str(p)))
        return name
    return fallback
REG = font("Pop", "Poppins-Regular.ttf", "Helvetica")
MED = font("PopM", "Poppins-Medium.ttf", "Helvetica")
SEMI = font("PopS", "Poppins-SemiBold.ttf", "Helvetica-Bold")
BOLD = font("PopB", "Poppins-Bold.ttf", "Helvetica-Bold")

W, H = A4
M = 48  # page margin

# ---- the logo, from the website's own data ----
src = (ROOT / "src" / "lib" / "logoMark.ts").read_text()
LOGO_D = re.search(r'd:\s*"([^"]+)"', src).group(1)
LOGO_VB = [float(v) for v in re.search(r'viewBox:\s*"([^"]+)"', src).group(1).split()]

def mark(c, x, y, size, color):
    """Draw the logo with its lower-left corner at (x, y), `size` points wide."""
    s = size / LOGO_VB[2]
    h = LOGO_VB[3] * s
    p = c.beginPath()
    toks = re.findall(r"[MLCZ]|-?\d+(?:\.\d+)?", LOGO_D)
    i = 0
    def pt(a, b): return x + float(a) * s, y + h - float(b) * s
    while i < len(toks):
        t = toks[i]; i += 1
        if t == "M": p.moveTo(*pt(toks[i], toks[i + 1])); i += 2
        elif t == "L": p.lineTo(*pt(toks[i], toks[i + 1])); i += 2
        elif t == "C":
            a = pt(toks[i], toks[i + 1]); b = pt(toks[i + 2], toks[i + 3]); e = pt(toks[i + 4], toks[i + 5])
            p.curveTo(*a, *b, *e); i += 6
        elif t == "Z": p.close()
    c.setFillColor(color)
    c.drawPath(p, stroke=0, fill=1, fillMode=1)  # fillMode 1 = even-odd
    return h

# ---- small drawing helpers ----
def text(c, x, y, s, f=REG, size=10, color=INK, align="l", space=0):
    if f == SEMI: f = BOLD if size >= 15 else MED   # Poppins has no SemiBold file here
    c.setFont(f, size); c.setFillColor(color)
    if space:
        w = pdfmetrics.stringWidth(s, f, size) + space * (len(s) - 1)
        if align == "c": x -= w / 2
        elif align == "r": x -= w
        t = c.beginText(x, y); t.setFont(f, size); t.setCharSpace(space); t.setFillColor(color); t.textLine(s)
        t.setCharSpace(0)  # the PDF keeps this setting until it is changed, so always put it back
        c.drawText(t)
        return
    {"l": c.drawString, "c": c.drawCentredString, "r": c.drawRightString}[align](x, y, s)

def para(c, x, y, s, f=REG, size=10, color=MUTED, width=300, lead=None):
    """Draws wrapped text from y downward; returns the y below the last line."""
    lead = lead or size * 1.5
    for line in simpleSplit(s, f, size, width):
        text(c, x, y, line, f, size, color); y -= lead
    return y

def box(c, x, y, w, h, r=10, fill=SURFACE, stroke=None, sw=0.8):
    c.setFillColor(fill) if fill is not None else None
    if stroke is not None: c.setStrokeColor(stroke); c.setLineWidth(sw)
    c.roundRect(x, y, w, h, r, stroke=1 if stroke is not None else 0, fill=1 if fill is not None else 0)

def link(c, url, x, y, w, h): c.linkURL(url, (x, y, x + w, y + h), relative=0)

def chrome(c, n, total):
    """Header and footer for the inside pages."""
    mark(c, M, H - M - 17, 17, NAVY)
    text(c, M + 26, H - M - 9, "DIVINE", SEMI, 9, NAVY, space=2.2)
    text(c, M + 26 + pdfmetrics.stringWidth("DIVINE", SEMI, 9) + 6 * 2.2 + 4, H - M - 9, "ERP SOLUTIONS", MED, 7, MUTED, space=2.4)
    c.setFillColor(GOLD); c.rect(W - M - 36, H - M - 8, 36, 2.5, stroke=0, fill=1)
    c.setStrokeColor(LINE); c.setLineWidth(0.7); c.line(M, 46, W - M, 46)
    text(c, M, 30, f"Divine ERP Solutions  ·  {TAGLINE}", REG, 7.5, MUTED)
    text(c, W - M, 30, f"{EMAIL}  ·  {n} / {total}", REG, 7.5, MUTED, "r")

def heading(c, y, lines, size=28):
    for ln in lines:
        text(c, M, y, ln, SEMI, size, NAVY); y -= size * 1.18
    return y

TOTAL = 4
c = canvas.Canvas(str(OUT), pagesize=A4)
c.setTitle("Divine ERP Solutions: Less Manual Work. More Business.")
c.setAuthor("Divine ERP Solutions")
c.setSubject("ERPNext implementation for small manufacturing and trading businesses")
c.setKeywords("ERPNext, ERP implementation, manufacturing, trading, India")

# =============================== PAGE 1: cover ===============================
c.setFillColor(NAVY); c.rect(0, 0, W, H, stroke=0, fill=1)
c.setFillColor(SOFT)
p = c.beginPath(); p.moveTo(W * 0.80, H); p.lineTo(W, H); p.lineTo(W, 0); p.lineTo(W * 0.90, 0); p.lineTo(W * 0.72, H * 0.36); p.close()
c.drawPath(p, stroke=0, fill=1)
c.setFillColor(GOLD)
p = c.beginPath(); p.moveTo(W * 0.885, H); p.lineTo(W * 0.935, H); p.lineTo(W, H * 0.885); p.lineTo(W, H * 0.845); p.close()
c.drawPath(p, stroke=0, fill=1)
c.rect(0, 0, W, 9, stroke=0, fill=1)

mark(c, 56, H - 56 - 62, 62, WHITE)
text(c, 56 + 62 + 20, H - 56 - 30, "DIVINE", SEMI, 28, WHITE, space=5)
text(c, 56 + 62 + 20, H - 56 - 50, "ERP SOLUTIONS", MED, 9.5, GOLD, space=5.2)

c.setFillColor(GOLD); c.rect(56, H * 0.52 + 70, 44, 4, stroke=0, fill=1)
text(c, 56, H * 0.52, "Less Manual Work.", SEMI, 44, WHITE)
text(c, 56, H * 0.52 - 54, "More Business.", SEMI, 44, GOLD)
para(c, 56, H * 0.52 - 104, "ERPNext, set up properly for small manufacturing and trading businesses.", REG, 15, SOFTWHITE, 340, 23)

text(c, 56, 118, "From diaries and sheets to one clear system.", MED, 11.5, WHITE)
text(c, 56, 92, f"{SITE}   ·   {EMAIL}", REG, 9.5, SOFTWHITE)
link(c, "https://" + SITE, 56, 88, 120, 14); link(c, "mailto:" + EMAIL, 56 + 150, 88, 120, 14)
c.showPage()

# ================================ PAGE 2 ====================================
chrome(c, 2, TOTAL)
y = heading(c, H - 118, ["From diaries and sheets", "to one clear system."], 29)
y = para(c, M, y - 6, "Good systems start with a good process. We take time to understand how work moves through your business, make that flow simpler, and then set up ERPNext, a modern and flexible system that can grow with you for years to come.", REG, 10.5, MUTED, 470, 16.5)

top = y - 26; ph = 196; gap = 16; pw = (W - 2 * M - gap) / 2
# left: today
box(c, M, top - ph, pw, ph, 14, SURFACE)
text(c, M + 20, top - 28, "TODAY", SEMI, 8.5, MUTED, space=2.4)
yy = top - 56
for item in ["The credit diary", "Invoices_final_v3.xlsx", "A call to the accountant", "The shop-floor WhatsApp group"]:
    c.setFillColor(HexColor("#b9c4d6")); c.circle(M + 24, yy + 3.2, 2.4, stroke=0, fill=1)
    text(c, M + 36, yy, item, MED, 10.5, INK); yy -= 22
para(c, M + 20, top - ph + 30, "Someone adds it up by hand and hopes the places agree.", REG, 8.8, MUTED, pw - 40, 13)
# right: one system
rx = M + pw + gap
box(c, rx, top - ph, pw, ph, 14, NAVY)
text(c, rx + 20, top - 28, "WITH ONE SYSTEM", SEMI, 8.5, GOLD, space=2.4)
text(c, rx + 20, top - 54, "Who owes us money today?", SEMI, 11.5, WHITE)
rows = [("Sample customer A", "12 days late", True), ("Sample customer B", "due Friday", False), ("Sample customer C", "due next week", False)]
yy = top - 82
for a, b, flag in rows:
    c.setStrokeColor(HexColor("#2a4268")); c.setLineWidth(0.6); c.line(rx + 20, yy + 14, rx + pw - 20, yy + 14)
    text(c, rx + 20, yy, a, REG, 9.8, SOFTWHITE); text(c, rx + pw - 20, yy, b, MED, 9.8, GOLD if flag else WHITE, "r"); yy -= 24
para(c, rx + 20, top - ph + 30, "Built from the invoices and payments themselves. Sample data.", REG, 8.5, SOFTWHITE, pw - 40, 12.5)

# three benefits
by = top - ph - 34; cw = (W - 2 * M - 2 * 14) / 3; chh = 118
for i, (t, d) in enumerate([("Better processes", "Clear steps your whole team follows the same way."),
                             ("Better visibility", "See orders, stock and production as they happen."),
                             ("Better decisions", "Real numbers replace guesswork and last-minute calls.")]):
    x = M + i * (cw + 14)
    box(c, x, by - chh, cw, chh, 12, WHITE, LINE)
    c.setFillColor(GOLD); c.roundRect(x + 18, by - 22, 26, 4, 2, stroke=0, fill=1)
    text(c, x + 18, by - 46, t, SEMI, 11.5, NAVY)
    para(c, x + 18, by - 66, d, REG, 9.2, MUTED, cw - 36, 13.5)

# honest note
ny = by - chh - 34; nh = 108
box(c, M, ny - nh, W - 2 * M, nh, 14, TINT)
c.setFillColor(GOLD); c.rect(M, ny - nh + 14, 4, nh - 28, stroke=0, fill=1)
text(c, M + 24, ny - 30, "New, and honest about it", SEMI, 12.5, NAVY)
para(c, M + 24, ny - 50, "We have not yet completed a client project, and we will not pretend otherwise. We are not an official Frappe partner. What we offer is care, curiosity and hard work on your behalf, and we would rather earn your trust over time than close a quick sale.", REG, 9.6, INK, W - 2 * M - 48, 14.5)
c.showPage()

# ================================ PAGE 3 ====================================
chrome(c, 3, TOTAL)
y = heading(c, H - 118, ["Where we can help"], 29)
y = para(c, M, y - 4, "Practical help for small and growing businesses, built around the way you already work and ready for where you are heading. If your need is not listed, tell us about it. We would be glad to look at it with you.", REG, 10.5, MUTED, 470, 16.5)

items = [("Garment & Apparel Manufacturing", "Track styles, sizes, fabrics and trims from order to finished garment."),
         ("Warehouse & Inventory Management", "Know what you have, where it is, and what needs to be reordered."),
         ("E-commerce Integrations", "Connect online orders with your stock and dispatch so nothing is entered twice."),
         ("Export Documentation & Compliance", "Prepare export papers from the same data you already have in the system."),
         ("Production Planning & Tracking", "Plan work, follow progress, and spot delays before they become problems."),
         ("Custom Process Automation", "Remove repeated manual steps in the way your business already works.")]
gx = 14; cw = (W - 2 * M - gx) / 2; chh = 112; gy = 12; ty = y - 22
for i, (t, d) in enumerate(items):
    col, row = i % 2, i // 2
    x = M + col * (cw + gx); yt = ty - row * (chh + gy)
    box(c, x, yt - chh, cw, chh, 14, WHITE, LINE)
    c.setFillColor(NAVY); c.circle(x + 30, yt - 30, 13, stroke=0, fill=1)
    text(c, x + 30, yt - 34.2, str(i + 1), SEMI, 11, GOLD, "c")
    lines = simpleSplit(t, MED, 11, cw - 36)
    yy = yt - 62
    for ln in lines: text(c, x + 18, yy, ln, SEMI, 11, NAVY); yy -= 14
    para(c, x + 18, yy - 1, d, REG, 9, MUTED, cw - 36, 13)

# modules strip
my = ty - 3 * (chh + gy) - 14
text(c, M, my, "Everything ERPNext can run", SEMI, 14, NAVY)
para(c, M, my - 20, "We set up the parts of ERPNext your business needs, and add the rest when you are ready.", REG, 9.8, MUTED, 470, 15)
mods = ["Selling", "Buying", "Accounting", "Point of Sale", "Stock", "Manufacturing", "Assets", "Quality", "CRM", "HR and Payroll", "Projects", "Support", "Website and E-commerce"]
x, yy = M, my - 56
for m in mods:
    tw = pdfmetrics.stringWidth(m, MED, 9) + 20
    if x + tw > W - M: x = M; yy -= 28
    box(c, x, yy - 7, tw, 21, 10.5, SURFACE, LINE, 0.6); text(c, x + 10, yy, m, MED, 9, NAVY); x += tw + 6
text(c, M, yy - 44, "Sample screens, a flow map of how documents connect, and a free sample workspace are on our website.", REG, 8.8, MUTED)
link(c, "https://" + SITE, M, yy - 48, 420, 12)
c.showPage()

# ================================ PAGE 4 ====================================
chrome(c, 4, TOTAL)
y = heading(c, H - 118, ["How we work"], 29)
y = para(c, M, y - 4, "Four simple steps, done together with you. We review how things are going after launch and keep improving, because a good process is never really finished.", REG, 10.5, MUTED, 470, 16.5)

steps = [("Understand your current flow", "We sit with your team and learn how work really happens today."),
         ("Identify bottlenecks", "Together we find where time is lost and where mistakes creep in."),
         ("Design a practical solution", "We shape a simple, flexible setup that fits your business and can grow with it."),
         ("Implement and support", "We set it up, train your team, and stay with you as things settle in.")]
sy = y - 22
for i, (t, d) in enumerate(steps):
    cy = sy - i * 41
    if i < len(steps) - 1:
        c.setStrokeColor(LINE); c.setLineWidth(1.4); c.line(M + 14, cy - 15, M + 14, cy - 26)
    c.setFillColor(NAVY); c.circle(M + 14, cy, 14, stroke=0, fill=1)
    text(c, M + 14, cy - 4, str(i + 1), SEMI, 11.5, GOLD, "c")
    text(c, M + 42, cy + 1, t, SEMI, 11.5, NAVY)
    text(c, M + 42, cy - 15, d, REG, 9.3, MUTED)

# trial
ty = sy - 4 * 41 - 4; th = 74
box(c, M, ty - th, W - 2 * M, th, 14, TINT)
c.setFillColor(GOLD); c.rect(M, ty - th + 14, 4, th - 28, stroke=0, fill=1)
text(c, M + 24, ty - 28, "Want to look around first?", SEMI, 12.5, NAVY)
para(c, M + 24, ty - 47, "ERPNext has a free 14-day trial. Try it at your own pace, and when you want it set up properly for your business, talk to us. The trial runs on ERPNext's own cloud service.", REG, 9.4, INK, W - 2 * M - 48, 14)

# why
wy = ty - th - 24
text(c, M, wy, "Why work with us", SEMI, 14, NAVY)
why = [("We focus on real value", "We only suggest what will genuinely help your business."),
       ("We take time to understand you", "Every business is different. We listen first and recommend later."),
       ("We build for the long term", "Clean foundations today, so your operations stay easy to scale tomorrow."),
       ("We prefer long-term relationships", "We would rather earn your trust over time than close a quick sale.")]
cw = (W - 2 * M - 14) / 2; wh = 56
for i, (t, d) in enumerate(why):
    col, row = i % 2, i // 2
    x = M + col * (cw + 14); yt = wy - 14 - row * (wh + 8)
    box(c, x, yt - wh, cw, wh, 12, WHITE, LINE)
    c.setFillColor(GOLD); c.circle(x + 18, yt - 19, 4, stroke=0, fill=1)
    text(c, x + 30, yt - 23, t, SEMI, 9.8, NAVY)
    para(c, x + 30, yt - 37, d, REG, 8.4, MUTED, cw - 46, 11.5)

# call to action
cy = wy - 14 - 2 * (wh + 8) - 4; chh = 104
box(c, M, cy - chh, W - 2 * M, chh, 18, NAVY)
c.setFillColor(SOFT)
p = c.beginPath(); p.moveTo(W - M - 150, cy); p.lineTo(W - M, cy); p.lineTo(W - M, cy - chh); p.lineTo(W - M - 90, cy - chh); p.close()
c.saveState(); cp = c.beginPath(); cp.roundRect(M, cy - chh, W - 2 * M, chh, 18); c.clipPath(cp, stroke=0, fill=0); c.drawPath(p, stroke=0, fill=1); c.restoreState()
text(c, M + 26, cy - 34, "Ready to streamline your operations?", SEMI, 15, WHITE)
para(c, M + 26, cy - 52, "Tell us a little about your business and how work flows today. We reply personally, with no obligation.", REG, 9.4, SOFTWHITE, 330, 13.5)
lx = M + 26; ly = cy - 84
text(c, lx, ly, "WhatsApp", MED, 8.5, GOLD, space=1.2); text(c, lx + 62, ly, WA, SEMI, 10.5, WHITE); link(c, WA_URL, lx, ly - 4, 190, 16)
text(c, lx + 200, ly, "Email", MED, 8.5, GOLD, space=1.2); text(c, lx + 238, ly, EMAIL, SEMI, 10.5, WHITE); link(c, "mailto:" + EMAIL, lx + 200, ly - 4, 190, 16)
text(c, W - M - 22, cy - 34, SITE, MED, 9.5, GOLD, "r"); link(c, "https://" + SITE, W - M - 140, cy - 40, 120, 16)
mark(c, W - M - 62, cy - chh + 16, 36, WHITE)

para(c, M, 70, "ERPNext and Frappe are the names of their respective owners. We are an independent ERP implementation service and not an official Frappe partner.", REG, 7.2, MUTED, W - 2 * M, 10)
c.showPage()
c.save()
print("wrote", OUT, "pages:", TOTAL)
