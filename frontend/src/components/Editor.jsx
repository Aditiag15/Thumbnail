import axios from "axios";
import { useState } from "react";

export default function Editor({ thumbnail, uploadId, onClose, onFinal }) {
  const [text, setText] = useState("");
  const [fontSize, setFontSize] = useState(36);
  const [position, setPosition] = useState("bottom");

  const saveThumbnail = async () => {
    const res = await axios.post(
      "http://localhost:8000/generate_thumbnail",
      {
        upload_id: uploadId,
        frame: thumbnail.filename,
        overlay_text: text,
        font_size: fontSize,
        position
      }
    );
    onFinal(res.data.base64);
    onClose();
  };

  return (
    <div className="modal">
      <div className="modal-box">
        <h2>Edit Thumbnail</h2>

        {/* IMAGE PREVIEW (FIXED SIZE) */}
        <div className="editor-preview">
          <img
            src={`data:image/png;base64,${thumbnail.base64}`}
            alt="preview"
          />
        </div>

        {/* CONTROLS */}
        <label>Overlay Text</label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <label>Font Size: {fontSize}px</label>
        <input
          type="range"
          min="20"
          max="80"
          value={fontSize}
          onChange={(e) => setFontSize(e.target.value)}
        />

        <label>Text Position</label>
        <select value={position} onChange={(e) => setPosition(e.target.value)}>
          <option value="top">Top</option>
          <option value="center">Center</option>
          <option value="bottom">Bottom</option>
        </select>

        <div style={{ marginTop: "15px", display: "flex", gap: "10px" }}>
          <button onClick={saveThumbnail}>Save</button>
          <button className="secondary" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

