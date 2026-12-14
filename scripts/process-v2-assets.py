"""
Studio-grade flood-fill alpha matting & fringe decontamination for v2 isometric assets.
Reads generated JPGs from the artifact directory and splash tile from public/assets,
produces razor-sharp transparent PNGs in public/assets/v2/, plus a QA contact sheet
rendered on a dark teal backdrop so any halo or enclosed white hole is immediately visible.
"""
import json
import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw

ARTIFACT_DIR = r"C:\Users\shilf\.gemini\antigravity\brain\ba0d9cd6-5150-4cf2-aa53-d91a3a5eb619"
PROMO_DIR = r"d:\software-engineering\campus-ledger-promo"
OUT_DIR = os.path.join(PROMO_DIR, "public", "assets", "v2")
QA_DIR = os.path.join(PROMO_DIR, "out", "qa")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(QA_DIR, exist_ok=True)

ASSETS = [
    ("iso-island-base", os.path.join(ARTIFACT_DIR, "iso_island_base_1797211685211.jpg"), {"tol": 26, "soft": 58}),
    ("iso-island-base7", os.path.join(ARTIFACT_DIR, "iso_island_base_v2_1797211713772.jpg"), {"tol": 26, "soft": 58}),
    ("iso-island-full", os.path.join(ARTIFACT_DIR, "iso_island_full_1797211685997.jpg"), {"tol": 26, "soft": 58}),
    ("b-canteen-lv1", os.path.join(ARTIFACT_DIR, "b_canteen_lv1_1797211684740.jpg"), {"tol": 24, "soft": 54}),
    ("b-canteen-lv5", os.path.join(ARTIFACT_DIR, "b_canteen_lv5_1797211690184.jpg"), {"tol": 24, "soft": 54}),
    ("b-bike-lv1", os.path.join(ARTIFACT_DIR, "b_bike_lv1_1797211733923.jpg"), {"tol": 24, "soft": 54, "clear_holes": True}),
    ("b-library-lv5", os.path.join(ARTIFACT_DIR, "b_library_lv5_1797211683651.jpg"), {"tol": 24, "soft": 54}),
    ("b-store-lv5", os.path.join(ARTIFACT_DIR, "b_store_lv5_1797211726132.jpg"), {"tol": 24, "soft": 54}),
    ("b-court-lv5", os.path.join(ARTIFACT_DIR, "b_court_lv5_1797211727217.jpg"), {"tol": 24, "soft": 54}),
    ("b-club-lv5", os.path.join(ARTIFACT_DIR, "b_club_lv5_1797211718177.jpg"), {"tol": 24, "soft": 54}),
    ("b-work-lv1", os.path.join(ARTIFACT_DIR, "b_work_lv1_1797211721010.jpg"), {"tol": 24, "soft": 54}),
    ("xiaohe-rain", os.path.join(ARTIFACT_DIR, "xiaohe_rain_1797211714595.jpg"), {"tol": 26, "soft": 60, "clear_holes": True}),
]


def flood_fill_bg(rgb: np.ndarray, bg: np.ndarray, tol: float, extra_seeds=None) -> np.ndarray:
    """BFS from image borders (and optional interior seeds) for pixels within tol of bg."""
    h, w, _ = rgb.shape
    diff = np.linalg.norm(rgb - bg[None, None, :], axis=2)
    is_near = diff <= tol
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    def push(y, x):
        if 0 <= y < h and 0 <= x < w and not visited[y, x] and is_near[y, x]:
            visited[y, x] = True
            q.append((y, x))

    for x in range(w):
        push(0, x)
        push(h - 1, x)
    for y in range(h):
        push(y, 0)
        push(y, w - 1)
    if extra_seeds:
        for sy, sx in extra_seeds:
            push(sy, sx)

    while q:
        y, x = q.popleft()
        if y > 0 and not visited[y - 1, x] and is_near[y - 1, x]:
            visited[y - 1, x] = True
            q.append((y - 1, x))
        if y + 1 < h and not visited[y + 1, x] and is_near[y + 1, x]:
            visited[y + 1, x] = True
            q.append((y + 1, x))
        if x > 0 and not visited[y, x - 1] and is_near[y, x - 1]:
            visited[y, x - 1] = True
            q.append((y, x - 1))
        if x + 1 < w and not visited[y, x + 1] and is_near[y, x + 1]:
            visited[y, x + 1] = True
            q.append((y, x + 1))

    return visited


def dilate_mask(mask: np.ndarray, iters: int = 1) -> np.ndarray:
    out = mask.copy()
    for _ in range(iters):
        p = np.pad(out, 1, mode="constant", constant_values=False)
        out = (
            p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1]
            | p[1:-1, :-2] | p[1:-1, 2:]
            | p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
        )
    return out


def matte_image(img: Image.Image, bg: np.ndarray, tol: float, soft: float, clear_holes: bool = False) -> Image.Image:
    rgb = np.asarray(img.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape

    extra_seeds = []
    if clear_holes:
        # Find pure-white enclosed background pockets (e.g. under umbrella shaft or between shed pillars).
        # Must be very close to pure white (dist < 10) and decently sized (> 120 px) so we don't touch eye sparkles!
        diff_strict = np.linalg.norm(rgb - bg[None, None, :], axis=2)
        bg_ext = flood_fill_bg(rgb, bg, tol)
        cand = (diff_strict < 10.0) & (~bg_ext)
        seen = np.zeros((h, w), dtype=bool)
        ys, xs = np.where(cand)
        for y0, x0 in zip(ys, xs):
            if seen[y0, x0]:
                continue
            comp = []
            dq = deque([(y0, x0)])
            seen[y0, x0] = True
            while dq:
                cy, cx = dq.popleft()
                comp.append((cy, cx))
                for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                    if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and cand[ny, nx]:
                        seen[ny, nx] = True
                        dq.append((ny, nx))
            # Ignore small highlights (like eye/forehead glints) and keep true background holes
            if len(comp) >= 400:
                extra_seeds.append(comp[0])

    bg_mask = flood_fill_bg(rgb, bg, tol, extra_seeds=extra_seeds)

    # Smooth anti-aliased boundary within 2px of background
    ring1 = dilate_mask(bg_mask, 1) & (~bg_mask)
    ring2 = dilate_mask(bg_mask, 2) & (~bg_mask) & (~ring1)
    diff = np.linalg.norm(rgb - bg[None, None, :], axis=2)

    alpha = np.ones((h, w), dtype=np.float32)
    alpha[bg_mask] = 0.0

    # Soft feather on ring1 and ring2 where pixel blends into bg color
    a1 = np.clip((diff - tol * 0.65) / max(1.0, (soft - tol * 0.65)), 0.0, 1.0)
    alpha[ring1] = a1[ring1]

    a2 = np.clip((diff - tol * 0.5) / max(1.0, (soft * 0.85 - tol * 0.5)), 0.0, 1.0)
    alpha[ring2] = np.minimum(1.0, np.maximum(alpha[ring2] * 0.0, a2[ring2]))
    # Only feather ring2 pixels that are actually bright/close to bg
    far_ring2 = ring2 & (diff > soft)
    alpha[far_ring2] = 1.0

    # Un-premultiply fringe pixels to remove white halo cleanly!
    fringe = (ring1 | ring2) & (alpha > 0.03) & (alpha < 0.99)
    out_rgb = rgb.copy()
    a_safe = np.maximum(alpha[fringe], 0.2)[:, None]
    out_rgb[fringe] = np.clip((rgb[fringe] - (1.0 - alpha[fringe])[:, None] * bg[None, :]) / a_safe, 0.0, 255.0)

    rgba = np.dstack([out_rgb, alpha * 255.0]).astype(np.uint8)
    out_img = Image.fromarray(rgba, mode="RGBA")

    # Tight crop around non-transparent pixels with 12px padding
    bbox = out_img.getbbox()
    if bbox:
        pad = 12
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        out_img = out_img.crop((x0, y0, x1, y1))

    return out_img


meta = {}
thumbs = []

for name, src_path, opts in ASSETS:
    img = Image.open(src_path)
    # Sample pure corner bg color
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    corners = np.array([arr[2, 2], arr[2, -3], arr[-3, 2], arr[-3, -3]])
    bg = np.median(corners, axis=0)
    out = matte_image(img, bg, tol=opts["tol"], soft=opts["soft"], clear_holes=opts.get("clear_holes", False))
    dest = os.path.join(OUT_DIR, f"{name}.png")
    out.save(dest, optimize=True)
    meta[name] = {"width": out.width, "height": out.height}
    thumbs.append((name, out))
    print(f"OK {name}: {out.width}x{out.height} -> {dest}")

# Also cleanly extract the floating hero island from splash-c-campus-tile-v3.png (removing the baked-in CampusLedger text!)
splash_path = os.path.join(PROMO_DIR, "public", "assets", "splash-c-campus-tile-v3.png")
splash = Image.open(splash_path).convert("RGB")
sw, sh = splash.size
# Crop top 64% (above the "CampusLedger" text)
splash_crop = splash.crop((0, int(sh * 0.16), sw, int(sh * 0.64)))
sarr = np.asarray(splash_crop, dtype=np.float32)
sbg = np.median(np.array([sarr[4, 4], sarr[4, -5], sarr[-5, 4], sarr[-5, -5]]), axis=0)
hero_island = matte_image(splash_crop, sbg, tol=20, soft=48, clear_holes=False)
hero_dest = os.path.join(OUT_DIR, "hero-splash-island.png")
hero_island.save(hero_dest, optimize=True)
meta["hero-splash-island"] = {"width": hero_island.width, "height": hero_island.height}
thumbs.append(("hero-splash-island", hero_island))
print(f"OK hero-splash-island: {hero_island.width}x{hero_island.height} -> {hero_dest}")

# Write metadata
meta_path = os.path.join(PROMO_DIR, "src", "v2", "assetsMeta.json")
os.makedirs(os.path.dirname(meta_path), exist_ok=True)
with open(meta_path, "w", encoding="utf-8") as f:
    json.dump(meta, f, indent=2)

# Build QA Contact Sheet on dark teal backdrop (#1B4D4F) to verify zero white halos or missed holes!
cols = 4
cell = 380
rows = (len(thumbs) + cols - 1) // cols
sheet = Image.new("RGBA", (cols * cell, rows * cell), (27, 77, 79, 255))
draw = ImageDraw.Draw(sheet)

for idx, (name, im) in enumerate(thumbs):
    r, c = divmod(idx, cols)
    ox, oy = c * cell, r * cell
    # Subtle grid box
    draw.rectangle([ox + 8, oy + 8, ox + cell - 8, oy + cell - 8], outline=(60, 130, 132, 255), width=2)
    scale = min((cell - 56) / im.width, (cell - 76) / im.height)
    nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
    resized = im.resize((nw, nh), Image.LANCZOS)
    px = ox + (cell - nw) // 2
    py = oy + 16 + (cell - 60 - nh) // 2
    sheet.alpha_composite(resized, (px, py))
    draw.text((ox + 18, oy + cell - 34), f"{name} ({im.width}x{im.height})", fill=(246, 241, 232, 255))

qa_path = os.path.join(QA_DIR, "v2-assets-qa.png")
sheet.convert("RGB").save(qa_path)
print(f"QA sheet -> {qa_path}")
