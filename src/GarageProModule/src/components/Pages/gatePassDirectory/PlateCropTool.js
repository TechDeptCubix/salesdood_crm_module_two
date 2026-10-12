// PlateCropTool.jsx
//
// A minimal drag-to-crop overlay for selecting just the license plate region
// out of a captured/uploaded vehicle photo, before running OCR on it.
// No external cropping library required — plain canvas + mouse/touch events.

import React, { useEffect, useRef, useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";

/**
 * @param {string} imageSrc - data URL of the full captured/uploaded image
 * @param {(croppedDataUrl: string) => void} onCropConfirm
 * @param {() => void} onCancel
 */
export default function PlateCropTool({ imageSrc, onCropConfirm, onCancel }) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [box, setBox] = useState(null); // { x, y, w, h } in displayed (CSS) pixels
  const [dragStart, setDragStart] = useState(null);

  // Reset crop box whenever a new image is loaded
  useEffect(() => {
    setBox(null);
    setImgLoaded(false);
  }, [imageSrc]);

  const getRelativePos = (clientX, clientY) => {
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: Math.min(Math.max(clientX - rect.left, 0), rect.width),
      y: Math.min(Math.max(clientY - rect.top, 0), rect.height),
    };
  };

  // Because the <img> uses object-contain inside a container that may have a
  // different aspect ratio than the image itself, the image is letterboxed —
  // it does NOT necessarily fill the container. This computes the actual
  // displayed rect of the image (in container-relative CSS pixels) so crop
  // coordinates map correctly. Without this, scale factors are computed
  // against the full container instead of the actual image bounds, which
  // shrinks/shifts every crop (worse on each successive re-crop).
  const getRenderedImageRect = () => {
    const containerRect = containerRef.current.getBoundingClientRect();
    const img = imgRef.current;
    const containerAspect = containerRect.width / containerRect.height;
    const imageAspect = img.naturalWidth / img.naturalHeight;

    let renderedWidth, renderedHeight, offsetX, offsetY;

    if (imageAspect > containerAspect) {
      // Image is relatively wider than container -> letterboxed top/bottom
      renderedWidth = containerRect.width;
      renderedHeight = containerRect.width / imageAspect;
      offsetX = 0;
      offsetY = (containerRect.height - renderedHeight) / 2;
    } else {
      // Image is relatively taller than container -> letterboxed left/right
      renderedHeight = containerRect.height;
      renderedWidth = containerRect.height * imageAspect;
      offsetY = 0;
      offsetX = (containerRect.width - renderedWidth) / 2;
    }

    return { offsetX, offsetY, width: renderedWidth, height: renderedHeight };
  };

  const handlePointerDown = (e) => {
    const point = e.touches ? e.touches[0] : e;
    const pos = getRelativePos(point.clientX, point.clientY);
    setDragStart(pos);
    setBox({ x: pos.x, y: pos.y, w: 0, h: 0 });
  };

  const handlePointerMove = (e) => {
    if (!dragStart) return;
    const point = e.touches ? e.touches[0] : e;
    const pos = getRelativePos(point.clientX, point.clientY);

    setBox({
      x: Math.min(dragStart.x, pos.x),
      y: Math.min(dragStart.y, pos.y),
      w: Math.abs(pos.x - dragStart.x),
      h: Math.abs(pos.y - dragStart.y),
    });
  };

  const handlePointerUp = () => {
    setDragStart(null);
  };

  const handleConfirm = () => {
    if (!box || box.w < 10 || box.h < 10 || !imgRef.current) return;

    const img = imgRef.current;
    const imgRect = getRenderedImageRect();

    // Convert the crop box from container-relative coords to image-relative
    // coords by subtracting the letterbox offset, then clamp to the image's
    // actual displayed bounds so a box dragged into the letterbox margin
    // doesn't pull in blank space or skew the scale math.
    const boxLeftInImage = Math.max(box.x - imgRect.offsetX, 0);
    const boxTopInImage = Math.max(box.y - imgRect.offsetY, 0);
    const boxRightInImage = Math.min(box.x + box.w - imgRect.offsetX, imgRect.width);
    const boxBottomInImage = Math.min(box.y + box.h - imgRect.offsetY, imgRect.height);

    const boxWidthInImage = boxRightInImage - boxLeftInImage;
    const boxHeightInImage = boxBottomInImage - boxTopInImage;

    if (boxWidthInImage < 4 || boxHeightInImage < 4) return;

    // Scale factor between the rendered image size and its natural resolution,
    // so the crop maps back correctly onto the full-resolution source image.
    const scaleX = img.naturalWidth / imgRect.width;
    const scaleY = img.naturalHeight / imgRect.height;

    const canvas = document.createElement("canvas");
    canvas.width = boxWidthInImage * scaleX;
    canvas.height = boxHeightInImage * scaleY;
    const ctx = canvas.getContext("2d");

    ctx.drawImage(
      img,
      boxLeftInImage * scaleX,
      boxTopInImage * scaleY,
      boxWidthInImage * scaleX,
      boxHeightInImage * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    onCropConfirm(canvas.toDataURL("image/jpeg", 0.95));
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-slate-950">
      <div className="px-3 py-2 bg-slate-900 border-b border-slate-800">
        <p className="text-xs font-semibold text-slate-200">
          Drag a box tightly around the license plate
        </p>
        <p className="text-[10px] text-slate-500">
          A tighter crop gives much more accurate text recognition
        </p>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 overflow-hidden select-none touch-none cursor-crosshair"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        <img
          ref={imgRef}
          src={imageSrc}
          alt="Captured vehicle"
          onLoad={() => setImgLoaded(true)}
          className="absolute inset-0 h-full w-full object-contain pointer-events-none"
          draggable={false}
        />

        {imgLoaded && box && (
          <>
            <div
              className="absolute border-2 border-indigo-400 bg-indigo-400/10 pointer-events-none"
              style={{
                left: box.x,
                top: box.y,
                width: box.w,
                height: box.h,
                boxShadow: "0 0 0 9999px rgba(0,0,0,0.5)",
              }}
            />
            <div className="absolute top-1 left-1 bg-black/70 text-[10px] text-indigo-300 font-mono px-1.5 py-0.5 rounded pointer-events-none">
              {Math.round(box.w)}×{Math.round(box.h)}
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-center gap-3 px-3 py-3 bg-slate-900 border-t border-slate-800">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium px-4 py-2 rounded-full"
        >
          <FaTimes size={12} /> Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={!box || box.w < 10 || box.h < 10}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2 rounded-full"
        >
          <FaCheck size={12} /> Use This Crop
        </button>
      </div>
    </div>
  );
}