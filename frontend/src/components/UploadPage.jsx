import axios from "axios";
import { useState } from "react";
import ThumbnailGrid from "../components/ThumbnailGrid";
import "../styles/theme.css";
import Editor from "./Editor";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [fps, setFps] = useState(1);
  const [topN, setTopN] = useState(5);
  const [loading, setLoading] = useState(false);

  const [thumbnails, setThumbnails] = useState([]);
  const [uploadId, setUploadId] = useState(null);
  const [selectedThumb, setSelectedThumb] = useState(null);
  const [finalImage, setFinalImage] = useState(null);

  const [darkMode, setDarkMode] = useState(false);

  const uploadVideo = async () => {
    if (!file) return alert("Please select a video");

    setLoading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("fps", fps);
    form.append("top_n", topN);

    try {
      const res = await axios.post(
        "http://localhost:8000/upload_video",
        form
      );
      setThumbnails(res.data.top_thumbnails);
      setUploadId(res.data.upload_id);
      setFinalImage(null);
    } catch {
      alert("Upload failed");
    }

    setLoading(false);
  };

  return (
    <div className={`container ${darkMode ? "dark" : ""}`}>
      <button onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "☀ Light" : "🌙 Dark"}
      </button>

      {/* Upload */}
      <div className="card">
        <h2>Upload Video</h2>

        <input type="file" onChange={(e) => setFile(e.target.files[0])} />

        <div className="row">
          <div>
            <label>FPS</label>
            <input type="number" value={fps} onChange={(e) => setFps(e.target.value)} />
          </div>
          <div>
            <label>Top N</label>
            <input type="number" value={topN} onChange={(e) => setTopN(e.target.value)} />
          </div>
        </div>

        <button onClick={uploadVideo}>
          {loading ? "Processing..." : "Upload"}
        </button>
      </div>

      {/* Thumbnails */}
      {thumbnails.length > 0 && (
        <div className="card">
          <h2>Generated Thumbnails</h2>
          <ThumbnailGrid thumbnails={thumbnails} onSelect={setSelectedThumb} />
        </div>
      )}

      {/* Final Thumbnail */}
      {finalImage && (
        <div className="card final-card">
          <h2>Final Thumbnail</h2>

          <div className="final-preview">
            <img
              src={`data:image/png;base64,${finalImage}`}
              alt="final"
            />
          </div>

          <a
            href={`data:image/png;base64,${finalImage}`}
            download="thumbnail.png"
          >
            <button>⬇ Download Thumbnail</button>
          </a>
        </div>
      )}

      {/* Editor */}
      {selectedThumb && (
        <Editor
          thumbnail={selectedThumb}
          uploadId={uploadId}
          onClose={() => setSelectedThumb(null)}
          onFinal={setFinalImage}
        />
      )}
    </div>
  );
}

