import { useRef, useState } from "react";
import compressImage from "../utils/compressImage";
import optimizeImage from "../utils/imageUrl";
import { uploadImage } from "../services/adminService";

// Photo picker for the product form. The first photo is the main one.
export default function ImageUploader({ images, onAdd, onRemove, onMakeMain, max = 6, hint }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(0);
  const [errors, setErrors] = useState([]);

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = ""; // lets the same photo be picked again later
    if (files.length === 0) return;

    const room = Math.max(max - images.length, 0);
    const chosen = files.slice(0, room);
    const problems = [];
    if (files.length > chosen.length) problems.push(`Only ${max} photos are allowed per product.`);

    setErrors([]);
    setUploading(chosen.length);

    // One at a time keeps things steady on a slow phone connection
    for (const file of chosen) {
      try {
        const blob = await compressImage(file);
        const image = await uploadImage(blob);
        onAdd(image);
      } catch (err) {
        problems.push(`${file.name}: ${err.message}`);
      } finally {
        setUploading((count) => count - 1);
      }
    }

    setErrors(problems);
  };

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <li key={image.publicId}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-primary/[0.06]">
              <img
                src={optimizeImage(image.url, 400)}
                alt={`Product photo ${index + 1}`}
                className="h-full w-full object-cover"
              />
              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-background px-2.5 py-1 text-xs font-medium text-primary">
                  Main
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              {index !== 0 ? (
                <button type="button" onClick={() => onMakeMain(index)} className="min-h-[44px] text-primary underline underline-offset-4">
                  Make main
                </button>
              ) : (
                <span />
              )}
              <button type="button" onClick={() => onRemove(index)} className="min-h-[44px] text-red-700 underline underline-offset-4">
                Remove
              </button>
            </div>
          </li>
        ))}

        {images.length < max && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading > 0}
              className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/25 px-2 text-center text-sm text-primary transition-colors hover:border-primary disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="h-7 w-7" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {uploading > 0 ? `Uploading ${uploading} left...` : "Add photos"}
            </button>
          </li>
        )}
      </ul>

      <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />

      {errors.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-sm text-foreground/60">
        {hint ?? `Up to ${max} photos. The first one is shown on the shop and homepage. Portrait photos look best.`}
      </p>
    </div>
  );
}
