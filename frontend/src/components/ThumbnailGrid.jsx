// export default function ThumbnailGrid({ thumbnails, onSelect }) {
//   return (
//     <div className="grid">
//       {thumbnails.map((t, i) => (
//         <div key={i} className="thumb" onClick={() => onSelect(t)}>
//           <img src={`data:image/png;base64,${t.base64}`} />
//           <p>Score: {Math.round(t.score)}</p>
//           <p>Emotion: <b>{t.emotion}</b></p>
//         </div>
//       ))}
//     </div>
//   );
// }


// export default function ThumbnailGrid({
//   thumbnails,
//   onSelect,
//   onCompare,
//   compareList = []
// }) {
//   return (
//     <div className="thumbnail-grid">
//       {thumbnails.map((thumb, index) => {
//         const isSelected = compareList.some(
//           (t) => t.base64 === thumb.base64
//         );

//         return (
//           <div
//             key={index}
//             className="thumbnail-card"
//             style={{
//               border: isSelected ? "3px solid #2563eb" : "1px solid #ddd"
//             }}
//           >
//             <img
//               src={`data:image/png;base64,${thumb.base64}`}
//               alt="thumbnail"
//               onClick={() => onSelect(thumb)}
//               style={{ cursor: "pointer" }}
//             />

//             <p>Score: {Math.round(thumb.score)}</p>
//             <p>Emotion: <b>{thumb.emotion}</b></p>

//             <button onClick={() => onCompare(thumb)}>
//               {isSelected ? "Selected" : "Compare"}
//             </button>
//           </div>
//         );
//       })}
//     </div>
//   );
// }




export default function ThumbnailGrid({
  thumbnails,
  onSelect,
  onCompare,
  compareList,
}) {
  return (
    <div className="thumbnail-grid">
      {thumbnails.map((thumb, index) => {
        const isSelected = compareList.some(
          (t) => t.filename === thumb.filename
        );

        return (
          <div
            key={index}
            className="thumbnail-card"
            style={{
              border: isSelected ? "3px solid #4f46e5" : "1px solid #ddd",
            }}
          >
            <img
              src={`data:image/png;base64,${thumb.base64}`}
              alt="thumbnail"
              onClick={() => onSelect(thumb)}
              style={{ cursor: "pointer" }}
            />

            <p>Score: {Math.round(thumb.score)}</p>
            <p>
              Emotion: <b>{thumb.emotion}</b>
            </p>

            <button
              onClick={(e) => {
                e.stopPropagation(); // IMPORTANT
                onCompare(thumb);
              }}
            >
              {isSelected ? "Remove" : "Compare"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
