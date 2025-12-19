import requests, base64

UPLOAD_ID = "PUT_UPLOAD_ID_HERE"
FILENAME = "PUT_FRAME_FILENAME_HERE"

url = "http://127.0.0.1:8000/generate_thumbnail"

payload = {
    "upload_id": UPLOAD_ID,
    "filename": FILENAME,
    "crop": {"x": 0, "y": 0, "w": 400, "h": 300},
    "overlay_text": "My Thumbnail"
}

response = requests.post(url, json=payload)
print("Status:", response.status_code)
print(response.text[:500])

if response.status_code == 200:
    data = response.json()
    with open("final_thumb.png", "wb") as f:
        f.write(base64.b64decode(data["base64"]))
    print("Saved final_thumb.png")
