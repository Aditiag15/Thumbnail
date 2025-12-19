import os
import cv2
from src.pipeline.utils import safe_mkdir

def extract_frames(video_path: str, out_dir: str, sample_fps: float = 1.0, max_frames: int = 300):
    safe_mkdir(out_dir)
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise RuntimeError("Could not open video")
    video_fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    if sample_fps <= 0:
        sample_fps = 1.0
    frame_step = max(1, int(round(video_fps / sample_fps)))
    saved_paths = []
    idx = 0
    saved = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        if idx % frame_step == 0:
            fname = os.path.join(out_dir, f"frame_{idx:06d}.png")
            cv2.imwrite(fname, frame)
            saved_paths.append(fname)
            saved += 1
            if saved >= max_frames:
                break
        idx += 1
    cap.release()
    return saved_paths
