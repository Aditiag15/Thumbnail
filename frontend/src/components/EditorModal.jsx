// frontend/src/components/EditorModal.jsx
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

export default function EditorModal({ isOpen, onClose, uploadId, filename, imgBase64, onSaved }) {
  const [crop, setCrop] = useState({ unit: "px", x: 0, y: 0, width: 200, height: 200 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [overlayText, setOverlayText] = useState("");
  const imgRef = useRef(null);
  const previewCanvasRef = useRef(null);

  useEffect(() => {
    // reset when image changes
    setOverlayText("");
    if (imgRef.current) {
      const img = imgRef.current;
      const size = Math.min(img.width || 300, img.height || 300) * 0.6;
      setCrop({
        unit: "px",
        x: Math.round(((img.width || 300) - size) / 2),
        y: Math.round(((img.height || 300) - size) / 2),
        width: Math.round(size),
        height: Math.round(size),
      });
    } else {
      setCrop({ unit: "px", x: 0, y: 0, width: 200, height: 200 });
    }
    setCompletedCrop(null);
  }, [imgBase64]);

  function onImageLoaded(img) {
    imgRef.current = img;
    // set default crop centered after image loads
    const w = img.width;
    const h = img.height;
    const size = Math.min(w, h) * 0.6;
    setCrop({
      unit: "px",
      x: Math.round((w - size) / 2),
      y: Math.round((h - size) / 2),
      width: Math.round(size),
      height: Math.round(size),
    });
    return false;
  }

  useEffect(() => {
    if (!completedCrop || !imgRef.current || !previewCanvasRef.current) return;
    const image = imgRef.current;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext("2d");

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );
  }, [completedCrop]);

  if (!isOpen) return null;

  async function handleSave() {
    const image = imgRef.current;
    if (!image) return alert("Image not loaded");

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const usedCrop = completedCrop || crop;

    const cropPayload = {
      x: Math.round((usedCrop.x || 0) * scaleX),
      y: Math.round((usedCrop.y || 0) * scaleY),
      w: Math.round((usedCrop.width || usedCrop.w || 0) * scaleX),
      h: Math.round((usedCrop.height || usedCrop.h || 0) * scaleY),
    };

    try {
      const payload = { upload_id: uploadId, filename, crop: cropPayload, overlay_text: overlayText || null };
      const resp = await axios.post("http://localhost:8000/generate_thumbnail", payload, { timeout: 120000 });
      onSaved({ base64: resp.data.base64, path: resp.data.final_path });
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to generate final thumbnail. Check backend logs.");
    }
  }

  return (
    <div style={modalBackdrop}>
      <div style={modalContent}>
        <h3>Edit Thumbnail</h3>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: "1 1 60%" }}>
            <ReactCrop
              src={`data:image/png;base64,${imgBase64}`}
              crop={crop}
              onChange={(c) => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              onImageLoaded={onImageLoaded}
            />
          </div>

          <div style={{ width: 260 }}>
            <div>
              <label>Overlay text</label>
              <input value={overlayText} onChange={(e) => setOverlayText(e.target.value)} style={{ width: "100%" }} />
            </div>

            <div style={{ marginTop: 12 }}>
              <button onClick={handleSave}>Save final thumbnail</button>
              <button onClick={onClose} style={{ marginLeft: 8 }}>Cancel</button>
            </div>

            <div style={{ marginTop: 12 }}>
              <small>Preview</small>
              <canvas ref={previewCanvasRef} style={{ display: "block", marginTop: 8, width: "100%" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// minimal inline styles for modal
const modalBackdrop = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
};

const modalContent = {
  background: "#fff",
  padding: 16,
  borderRadius: 8,
  width: "90%",
  maxWidth: 1000,
  maxHeight: "90vh",
  overflow: "auto",
};


// import axios from "axios";
// import { useState } from "react";

// export default function EditorModal({ thumbnail, uploadId, onClose, onFinal }) {
//   const [text, setText] = useState("");
//   const [saving, setSaving] = useState(false);

//   const save = async () => {
//     try {
//       setSaving(true);
//       const res = await axios.post("http://localhost:8000/generate_thumbnail", {
//         upload_id: uploadId,
//         frame_index: thumbnail.frame_index,
//         overlay_text: text,
//       });

//       onFinal(res.data.base64);
//       onClose();
//     } catch (err) {
//       alert("Failed to generate thumbnail");
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <div className="modal-overlay">
//       <div className="modal-box">
//         <h2>Edit Thumbnail</h2>

//         <img
//           src={`data:image/png;base64,${thumbnail.base64}`}
//           className="editor-image"
//         />

//         <input
//           placeholder="Overlay text"
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//         />

//         <div className="modal-actions">
//           <button onClick={onClose}>Cancel</button>
//           <button onClick={save} disabled={saving}>
//             {saving ? "Saving..." : "Save"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
