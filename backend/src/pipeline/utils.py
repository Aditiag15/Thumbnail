import os
import cv2
import base64
import io
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = os.path.join(BASE_DIR, "..", "fonts", "Roboto-Bold.ttf")


def extract_and_score_frames(video_path, frames_dir, fps=1.0):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError("Could not open video file")

    video_fps = cap.get(cv2.CAP_PROP_FPS) or 25
    frame_interval = max(int(video_fps / fps), 1)

    results = []
    frame_idx = 0
    saved_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_idx % frame_interval == 0:
            filename = f"frame_{saved_idx:06d}.png"
            frame_path = os.path.join(frames_dir, filename)
            cv2.imwrite(frame_path, frame)

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()

            score = sharpness

            pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            buffer = io.BytesIO()
            pil_img.save(buffer, format="PNG")

            results.append({
                "filename": filename,
                "score": float(score),
                "emotion": "Neutral",
                "base64": base64.b64encode(buffer.getvalue()).decode()
            })

            saved_idx += 1

        frame_idx += 1

    cap.release()
    return results


def generate_thumbnail_from_frame(
    frame_path,
    overlay_text=None,
    font_size=36
):
    with Image.open(frame_path) as im:
        img = im.convert("RGB")

    draw = ImageDraw.Draw(img)

    if overlay_text:
        try:
            font = ImageFont.truetype(FONT_PATH, font_size)
        except:
            font = ImageFont.load_default()

        w, h = img.size
        text_w, text_h = draw.textbbox((0, 0), overlay_text, font=font)[2:]
        x = (w - text_w) // 2
        y = h - text_h - 30

        draw.rectangle(
            [x - 10, y - 10, x + text_w + 10, y + text_h + 10],
            fill=(0, 0, 0)
        )
        draw.text((x, y), overlay_text, fill="white", font=font)

    final_dir = os.path.join(os.path.dirname(frame_path), "..", "final")
    os.makedirs(final_dir, exist_ok=True)

    out_path = os.path.join(final_dir, "final_thumbnail.png")
    img.save(out_path)

    buffer = io.BytesIO()
    img.save(buffer, format="PNG")

    return out_path, base64.b64encode(buffer.getvalue()).decode()
