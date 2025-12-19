# save_thumb.py
import json, base64, sys

# Paste the JSON response or load from file.
# For simplicity, assume you saved the response to response.json
resp_file = "response.json"

with open(resp_file, "r", encoding="utf-8") as f:
    data = json.load(f)

thumb = data["top_thumbnails"][0]["base64"]
out = "thumb0.png"
with open(out, "wb") as f:
    f.write(base64.b64decode(thumb))
print("Saved", out)
