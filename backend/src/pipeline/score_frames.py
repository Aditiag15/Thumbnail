import os
import cv2
import base64
import io
from PIL import Image, ImageDraw, ImageFont

# --------------------------------------------------
# Paths
# --------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

FACE_PATH = os.path.join(BASE_DIR, "..", "models", "haarcascade_frontalface_default.xml")
SMILE_PATH = os.path.join(BASE_DIR, "..", "models", "haarcascade_smile.xml")
FONT_PATH = os.path.join(BASE_DIR, "..", "fonts", "Roboto-Bold.ttf")

# --------------------------------------------------
# Load cascades safely
# --------------------------------------------------
face_cascade = cv2.CascadeClassifier(FACE_PATH)
smile_cascade = cv2.CascadeClassifier(SMILE_PATH)

FACE_ENABLED = not face_cascade.empty()
SMILE_ENABLED = not smile_cascade.empty()

if not FACE_ENABLED:
    print("⚠️ Face detection disabled")
if not SMILE_ENABLED:
    print("⚠️ Smile detection disabled")

# --------------------------------------------------
# Extract frames + score them
# --------------------------------------------------
def extract_and_score_frames(video_path, frames_dir, fps=1.0):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError("Could not open video file")

    video_fps = cap.get(cv2.CAP_PROP_FPS)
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

            # Sharpness
            sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()

            faces, smiles = [], []

            if FACE_ENABLED:
                faces = face_cascade.detectMultiScale(gray, 1.3, 5)

            if SMILE_ENABLED and len(faces) > 0:
                for (x, y, w, h) in faces:
                    roi_gray = gray[y:y+h, x:x+w]
                    smiles = smile_cascade.detectMultiScale(
                        roi_gray,
                        scaleFactor=1.8,
                        minNeighbors=20
                    )

            emotion = "Happy" if len(smiles) > 0 else "Neutral"

            final_score = sharpness + len(faces) * 100 + len(smiles) * 150

            pil_img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            buffer = io.BytesIO()
            pil_img.save(buffer, format="PNG")
            b64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

            results.append({
                "filename": filename,
                "score": float(final_score),
                "emotion": emotion,
                "base64": b64
            })

            saved_idx += 1

        frame_idx += 1

    cap.release()
    return results

# --------------------------------------------------
# Generate final thumbnail (FONT SIZE + POSITION WORKS)
# --------------------------------------------------
def generate_thumbnail_from_frame(
    frame_path,
    crop=None,
    overlay_text=None,
    font_size=36,
    position="bottom"
):
    if not os.path.exists(frame_path):
        raise FileNotFoundError(f"Frame not found: {frame_path}")

    with Image.open(frame_path) as im:
        img = im.convert("RGB")

    draw = ImageDraw.Draw(img)

    if overlay_text and overlay_text.strip():
        try:
            font = ImageFont.truetype(FONT_PATH, int(font_size))
        except:
            font = ImageFont.load_default()

        text = overlay_text.strip()
        bbox = draw.textbbox((0, 0), text, font=font)

        text_w = bbox[2] - bbox[0]
        text_h = bbox[3] - bbox[1]

        img_w, img_h = img.size
        x = (img_w - text_w) // 2

        if position == "top":
            y = 20
        elif position == "center":
            y = (img_h - text_h) // 2
        else:
            y = img_h - text_h - 30

        draw.rectangle(
            [x - 10, y - 10, x + text_w + 10, y + text_h + 10],
            fill=(0, 0, 0)
        )
        draw.text((x, y), text, fill=(255, 255, 255), font=font)

    final_dir = os.path.join(os.path.dirname(frame_path), "..", "final")
    os.makedirs(final_dir, exist_ok=True)

    out_path = os.path.join(final_dir, "final_thumbnail.png")
    img.save(out_path, "PNG")

    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    b64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

    return out_path, b64
