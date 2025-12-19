import requests

VIDEO = r"C:\Users\User\Desktop\test.mp4"  # <-- CHANGE PATH IF NEEDED

url = "http://127.0.0.1:8000/upload_video"

with open(VIDEO, "rb") as f:
    files = {"file": ("test.mp4", f, "video/mp4")}
    data = {"fps": "1.0", "top_n": "3"}
    r = requests.post(url, files=files, data=data)

print("Status:", r.status_code)
print(r.text[:2000])
