import json
import math
import os
import random
from collections import deque
from PIL import Image, ImageFilter

INPUT_PATH = os.path.join(
    os.path.dirname(__file__), "..", "public", "images", "chinmay-portrait.jpg"
)
OUTPUT_PATH = os.path.join(
    os.path.dirname(__file__), "..", "public", "data", "portrait-particles.json"
)

TARGET_COUNT = 32000
WORK_W = 300
WORK_H = 386

CROP_W = 762.0
CROP_H = 980.0

# Calibrated iris & socket positions from the cropped (762 x 980) portrait
LEFT_EYE = {
    "cx": (282.0 / CROP_W) * WORK_W,
    "cy": (338.5 / CROP_H) * WORK_H,
    "rx": (44.0 / CROP_W) * WORK_W,
    "ry": (16.5 / CROP_H) * WORK_H,
    "iris_r": (16.2 / CROP_W) * WORK_W,
}

RIGHT_EYE = {
    "cx": (468.0 / CROP_W) * WORK_W,
    "cy": (338.5 / CROP_H) * WORK_H,
    "rx": (44.0 / CROP_W) * WORK_W,
    "ry": (16.5 / CROP_H) * WORK_H,
    "iris_r": (16.2 / CROP_W) * WORK_W,
}

SCALE = 3.2 / WORK_H


def eye_aperture_norm(x: float, y: float, eye: dict) -> float:
    dx = (x - eye["cx"]) / eye["rx"]
    dy = (y - eye["cy"]) / eye["ry"]
    pinch = max(0.20, 1.0 - 0.60 * (dx * dx))
    return dx * dx + (dy / pinch) * (dy / pinch)


def pixel_to_world(
    x: float,
    y: float,
    fg_cx: float,
    fg_cy: float,
    face_cx: float,
    face_cy: float,
    lum: float,
    edge: float,
) -> tuple[float, float, float]:
    wx = (x - fg_cx) * SCALE
    wy = -(y - fg_cy) * SCALE

    head_dx = (x - face_cx) / (WORK_W * 0.34)
    head_dy = (y - face_cy) / (WORK_H * 0.34)
    radial = math.sqrt(head_dx * head_dx + head_dy * head_dy)
    dome = max(-0.35, 0.42 * math.cos(min(math.pi * 0.85, radial * 1.35)))

    nose_dx = (x - face_cx) / (WORK_W * 0.075)
    nose_dy = (y - (face_cy + WORK_H * 0.03)) / (WORK_H * 0.10)
    nose_ridge = 0.14 * math.exp(-(nose_dx * nose_dx + nose_dy * nose_dy))

    ny_norm = y / WORK_H
    torso_setback = -0.22 * max(0.0, (ny_norm - 0.68) / 0.32)

    wz = dome + nose_ridge + 0.14 * lum + 0.05 * edge + torso_setback
    return wx, wy, wz


def main() -> None:
    random.seed(42)
    img = Image.open(INPUT_PATH).convert("RGB")
    w, h = img.size

    mx = int(w * 0.022)
    my = int(h * 0.022)
    img = img.crop((mx, my, w - mx, h - my))
    img = img.resize((WORK_W, WORK_H), Image.Resampling.LANCZOS)

    px = img.load()
    gray_img = img.convert("L")
    blur_img = gray_img.filter(ImageFilter.GaussianBlur(radius=2.6))
    gray_px = gray_img.load()
    blur_px = blur_img.load()

    # Flood-fill white studio background
    bg = [[False] * WORK_W for _ in range(WORK_H)]
    q: deque[tuple[int, int]] = deque()

    def is_white_bg(x: int, y: int) -> bool:
        r, g, b = px[x, y]
        return r > 220 and g > 220 and b > 220 and (max(r, g, b) - min(r, g, b)) < 32

    for x in range(WORK_W):
        for y in (0, WORK_H - 1):
            if is_white_bg(x, y) and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))
    for y in range(WORK_H):
        for x in (0, WORK_W - 1):
            if is_white_bg(x, y) and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < WORK_W and 0 <= ny < WORK_H and not bg[ny][nx]:
                if is_white_bg(nx, ny):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    skin_sum_x = 0.0
    skin_sum_y = 0.0
    skin_weight = 0.0
    fg_min_x, fg_max_x = WORK_W, 0
    fg_min_y, fg_max_y = WORK_H, 0

    for y in range(WORK_H):
        for x in range(WORK_W):
            if not bg[y][x]:
                fg_min_x = min(fg_min_x, x)
                fg_max_x = max(fg_max_x, x)
                fg_min_y = min(fg_min_y, y)
                fg_max_y = max(fg_max_y, y)
                r, _, b = px[x, y]
                lum = gray_px[x, y] / 255.0
                if lum > 0.28 and r > b:
                    skin_sum_x += x * lum
                    skin_sum_y += y * lum
                    skin_weight += lum

    face_cx = (skin_sum_x / skin_weight) if skin_weight > 0 else WORK_W * 0.5
    face_cy = (skin_sum_y / skin_weight) if skin_weight > 0 else WORK_H * 0.42
    fg_cx = (fg_min_x + fg_max_x) * 0.5
    fg_cy = (fg_min_y + fg_max_y) * 0.5

    # Match both eyes at balanced depth Z so gaze feels unified
    _, _, lz_w = pixel_to_world(
        LEFT_EYE["cx"], LEFT_EYE["cy"], fg_cx, fg_cy, face_cx, face_cy, 0.55, 0.4
    )
    _, _, rz_w = pixel_to_world(
        RIGHT_EYE["cx"], RIGHT_EYE["cy"], fg_cx, fg_cy, face_cx, face_cy, 0.55, 0.4
    )
    avg_eye_z = 0.5 * (lz_w + rz_w)

    # 1) Organic, photo-matched eye particles (natural sclera density, subtle dark-brown/blue iris & catchlight)
    eye_particles: list[tuple[float, float, float, float, float, float, float]] = []

    for eye_idx, eye in enumerate((LEFT_EYE, RIGHT_EYE)):
        sclera_role = 1.0 if eye_idx == 0 else 2.0
        iris_role = 3.0 if eye_idx == 0 else 4.0
        ex_w = (eye["cx"] - fg_cx) * SCALE
        ey_w = -(eye["cy"] - fg_cy) * SCALE
        rx_w_rad = eye["rx"] * SCALE
        ry_w_rad = eye["ry"] * SCALE
        iris_r_w = eye["iris_r"] * SCALE

        # Natural dark iris + pupil + corneal catchlight scaled to 32k density
        for _ in range(180):
            while True:
                ox = (random.random() * 2.0 - 1.0) * eye["rx"] * 0.94
                oy = (random.random() * 2.0 - 1.0) * eye["ry"] * 0.92
                if eye_aperture_norm(eye["cx"] + ox, eye["cy"] + oy, eye) <= 0.90:
                    break
            wx = ex_w + ox * SCALE
            wy = ey_w - oy * SCALE
            wz = avg_eye_z - 0.014
            corner_fade = 1.0 - 0.45 * abs(ox / eye["rx"])
            upper_shadow = 0.72 if oy < 0 else 1.0
            sclera_lum = max(0.24, min(0.68, 0.64 * corner_fade * upper_shadow + (random.random() - 0.5) * 0.1))
            eye_particles.append((wx, wy, wz, sclera_lum, 0.25, sclera_role, 12.0))

        # Eyelid & lash line
        for side in (-1.0, 1.0):
            count_rim = 82 if side < 0 else 60
            for step in range(count_rim):
                t = (step / max(1, count_rim - 1)) * 2.0 - 1.0
                pinch = max(0.14, 1.0 - 0.64 * (t * t))
                ox = t * eye["rx"] * 1.02 + (random.random() - 0.5) * 0.45
                oy = side * eye["ry"] * pinch * 0.96 + (random.random() - 0.5) * 0.35
                wx = ex_w + ox * SCALE
                wy = ey_w - oy * SCALE
                wz = avg_eye_z + 0.01
                lum = (0.14 + random.random() * 0.12) if side < 0 else (0.36 + random.random() * 0.14)
                eye_particles.append((wx, wy, wz, lum, 0.72, 5.0, 13.0))

        # Delicate outer iris boundary
        for _ in range(62):
            ang = random.random() * math.pi * 2.0
            r_frac = 0.80 + random.random() * 0.18
            wx = ex_w + math.cos(ang) * iris_r_w * r_frac
            wy = ey_w + math.sin(ang) * iris_r_w * r_frac
            wz = avg_eye_z + 0.012
            eye_particles.append((wx, wy, wz, 0.26 + random.random() * 0.12, 0.45, iris_role, 15.0))

        # Subtle dark iris body
        for _ in range(52):
            ang = random.random() * math.pi * 2.0
            r_frac = 0.42 + random.random() * 0.38
            wx = ex_w + math.cos(ang) * iris_r_w * r_frac
            wy = ey_w + math.sin(ang) * iris_r_w * r_frac
            wz = avg_eye_z + 0.014
            eye_particles.append((wx, wy, wz, 0.14 + random.random() * 0.08, 0.22, iris_role, 14.5))

        # Crisp corneal catchlight reflection
        for _ in range(11):
            ang = random.random() * math.pi * 2.0
            r_frac = random.random() * 0.15
            wx = ex_w + iris_r_w * 0.22 + math.cos(ang) * iris_r_w * r_frac
            wy = ey_w + iris_r_w * 0.22 + math.sin(ang) * iris_r_w * r_frac
            wz = avg_eye_z + 0.022
            eye_particles.append((wx, wy, wz, 0.96, 0.95, iris_role, 17.0))

        if eye_idx == 0:
            left_socket_meta = {
                "center": [round(ex_w, 4), round(ey_w, 4), round(avg_eye_z, 4)],
                "rx": round(rx_w_rad, 4),
                "ry": round(ry_w_rad, 4),
                "irisRadius": round(iris_r_w, 4),
            }
        else:
            right_socket_meta = {
                "center": [round(ex_w, 4), round(ey_w, 4), round(avg_eye_z, 4)],
                "rx": round(rx_w_rad, 4),
                "ry": round(ry_w_rad, 4),
                "irisRadius": round(iris_r_w, 4),
            }

    # 2) Sample the rest of Chinmay's face & shoulders organically
    remaining_target = TARGET_COUNT - len(eye_particles)
    candidates: list[tuple[float, float, float, float, float, float]] = []

    for y in range(2, WORK_H - 2):
        for x in range(2, WORK_W - 2):
            if bg[y][x]:
                continue

            # Exclude inside eye opening so moving iris/sclera remains clean
            if (
                eye_aperture_norm(x, y, LEFT_EYE) < 0.94
                or eye_aperture_norm(x, y, RIGHT_EYE) < 0.94
            ):
                continue

            tl = gray_px[x - 1, y - 1] / 255.0
            tc = gray_px[x, y - 1] / 255.0
            tr = gray_px[x + 1, y - 1] / 255.0
            ml = gray_px[x - 1, y] / 255.0
            mr = gray_px[x + 1, y] / 255.0
            bl = gray_px[x - 1, y + 1] / 255.0
            bc = gray_px[x, y + 1] / 255.0
            br = gray_px[x + 1, y + 1] / 255.0

            gx = -tl + tr - 2.0 * ml + 2.0 * mr - bl + br
            gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br
            edge = min(1.0, math.sqrt(gx * gx + gy * gy) * 0.45)

            lum = gray_px[x, y] / 255.0
            local_contrast = min(1.0, abs(gray_px[x, y] - blur_px[x, y]) / 52.0)

            r, _, b = px[x, y]
            is_tilak = r > 135 and r - b > 55 and y < face_cy
            redness_boost = 1.45 if is_tilak else 0.0

            dx_f = (x - face_cx) / (WORK_W * 0.28)
            dy_f = (y - face_cy) / (WORK_H * 0.24)
            face_dist = math.sqrt(dx_f * dx_f + dy_f * dy_f)
            in_face_core = max(0.0, 1.0 - face_dist)

            near_bg = (
                bg[y - 1][x]
                or bg[y + 1][x]
                or bg[y][x - 1]
                or bg[y][x + 1]
                or bg[y - 2][x]
                or bg[y + 2][x]
                or bg[y][x - 2]
                or bg[y][x + 2]
            )
            silhouette_boost = 0.75 if near_bg else 0.0

            ny_norm = y / WORK_H
            bottom_fade = (
                1.0 if ny_norm < 0.80 else max(0.15, 1.0 - (ny_norm - 0.80) / 0.20)
            )

            if lum > 0.20:
                weight = (
                    0.22
                    + 1.9 * edge
                    + 1.3 * local_contrast
                    + 0.65 * lum
                    + 1.45 * in_face_core
                    + redness_boost
                    + silhouette_boost
                ) * bottom_fade
            else:
                weight = (
                    0.06
                    + 1.65 * edge
                    + 0.95 * local_contrast
                    + 0.75 * in_face_core
                    + silhouette_boost
                ) * bottom_fade

            if weight < 0.08:
                continue

            wx, wy, wz = pixel_to_world(
                x, y, fg_cx, fg_cy, face_cx, face_cy, lum, edge
            )
            candidates.append((weight, wx, wy, wz, lum, edge))

    scored: list[tuple[float, float, float, float, float, float, float, float]] = []
    for weight, wx, wy, wz, lum, edge in candidates:
        u = max(1e-7, random.random())
        key = math.log(u) / max(1e-4, weight)
        jx = wx + (random.random() - 0.5) * SCALE * 0.85
        jy = wy + (random.random() - 0.5) * SCALE * 0.85
        jz = wz + (random.random() - 0.5) * 0.025
        scored.append((key, jx, jy, jz, lum, edge, 0.0, weight))

    scored.sort(key=lambda item: item[0], reverse=True)
    face_selected = [
        (jx, jy, jz, lum, edge, role, w_val)
        for _, jx, jy, jz, lum, edge, role, w_val in scored[:remaining_target]
    ]

    combined = eye_particles + face_selected
    combined.sort(key=lambda item: item[6], reverse=True)

    positions: list[float] = []
    luminance: list[float] = []
    edges: list[float] = []
    eye_roles: list[float] = []

    for x, y, z, lum, edge, role, _ in combined:
        positions.extend((round(x, 4), round(y, 4), round(z, 4)))
        luminance.append(round(lum, 3))
        edges.append(round(edge, 3))
        eye_roles.append(role)

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(
            {
                "count": len(combined),
                "leftEye": left_socket_meta,
                "rightEye": right_socket_meta,
                "positions": positions,
                "luminance": luminance,
                "edges": edges,
                "eyeRoles": eye_roles,
            },
            f,
            separators=(",", ":"),
        )

    size_kb = os.path.getsize(OUTPUT_PATH) / 1024.0
    print(f"Generated {len(combined)} organic particles ({len(eye_particles)} eye) -> {size_kb:.1f} KB")


if __name__ == "__main__":
    main()
