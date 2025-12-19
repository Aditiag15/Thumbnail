# cleanup.py
import requests
r = requests.post("http://127.0.0.1:8000/cleanup", data={"upload_id":"paste_upload_id_here"})
print(r.status_code, r.text)
