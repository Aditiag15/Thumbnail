import os
import shutil
import uuid
from fastapi import APIRouter, UploadFile, File, Form
from pydantic import BaseModel

from src.pipeline.score_frames import (
    extract_and_score_frames,
    generate_thumbnail_from_frame
)

router = APIRouter()

UPLOAD_ROOT = "uploads"
os.makedirs(UPLOAD_ROOT, exist_ok=True)

# --------------------------------------------------
# Upload video + extract frames
# --------------------------------------------------
@router.post("/upload_video")
def upload_video(
    file: UploadFile = File(...),
    fps: float = Form(1.0),
    top_n: int = Form(5)
):
    upload_id = str(uuid.uuid4())
    upload_dir = os.path.join(UPLOAD_ROOT, upload_id)
    frames_dir = os.path.join(upload_dir, "frames")

    os.makedirs(frames_dir, exist_ok=True)

    video_path = os.path.join(upload_dir, file.filename)

    with open(video_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    frames = extract_and_score_frames(video_path, frames_dir, fps)

    # Sort by score
    frames = sorted(frames, key=lambda x: x["score"], reverse=True)
    top_frames = frames[:top_n]

    return {
        "upload_id": upload_id,
        "top_thumbnails": top_frames
    }

# --------------------------------------------------
# Request model for thumbnail generation
# --------------------------------------------------
class GenerateThumbnailRequest(BaseModel):
    upload_id: str
    frame: str
    overlay_text: str | None = None
    font_size: int = 36
    position: str = "bottom"

# --------------------------------------------------
# Generate final thumbnail
# --------------------------------------------------
@router.post("/generate_thumbnail")
def generate_thumbnail(data: GenerateThumbnailRequest):
    upload_dir = os.path.join(UPLOAD_ROOT, data.upload_id)
    frames_dir = os.path.join(upload_dir, "frames")

    frame_path = os.path.join(frames_dir, data.frame)

    if not os.path.exists(frame_path):
        return {"error": "Frame not found"}

    out_path, b64 = generate_thumbnail_from_frame(
        frame_path=frame_path,
        overlay_text=data.overlay_text,
        font_size=data.font_size,
        position=data.position
    )

    return {
        "base64": b64
    }
