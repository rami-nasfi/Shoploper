import React, { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";

const MAX = 8;

// images has the address of the photos that are already saved, and the files that are new.
// The order can be changed with the mouse, or with the button "1" for the main photo.
function Photos({ images, onChange }) {
  const [held, setHeld] = useState(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [] },
    onDrop: (files) => onChange([...images, ...files].slice(0, MAX)),
  });

  const move = (from, to) => {
    const next = [...images];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };

  return (
    <>
      {images.length > 0 && (
        <ul className="photos">
          {images.map((image, index) => (
            <li
              key={typeof image === "string" ? image : `${image.name}-${image.lastModified}`}
              draggable
              data-held={held === index}
              onDragStart={() => setHeld(index)}
              onDragEnd={() => setHeld(null)}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={() => {
                if (held === null || held === index) return;
                move(held, index);
                setHeld(index);
              }}
            >
              <Preview image={image} index={index} />
              {index === 0 ? (
                <em>Main photo</em>
              ) : (
                <button type="button" className="first" aria-label={`Make photo ${index + 1} the main photo`} title="Make it the main photo" onClick={() => move(index, 0)}>
                  1
                </button>
              )}
              <button type="button" className="bin" aria-label={`Remove photo ${index + 1}`} onClick={() => onChange(images.filter((_, i) => i !== index))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {images.length < MAX && (
        <div {...getRootProps({ className: "drop" })} data-over={isDragActive}>
          <input {...getInputProps()} aria-label="Add photos" />
          <strong>Add photos</strong>
          <small>
            Choose them or drop them here. {images.length} of {MAX}.
          </small>
        </div>
      )}
    </>
  );
}

function Preview({ image, index }) {
  const [url, setUrl] = useState(typeof image === "string" ? image : "");

  useEffect(() => {
    if (typeof image === "string") return;
    const address = URL.createObjectURL(image);
    setUrl(address);
    // Without this, the browser keeps the file in its memory
    return () => URL.revokeObjectURL(address);
  }, [image]);

  return url && <img src={url} alt={`${index + 1}`} draggable={false} />;
}

export default Photos;
