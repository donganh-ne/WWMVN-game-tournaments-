"use client";

import { useState, useCallback, useRef } from "react";
import Cropper, { Area } from "react-easy-crop";

type Props = {
  file: File;
  aspect?: number;
  onCrop: (croppedBlob: Blob, previewUrl: string) => void;
  onCancel: () => void;
};

function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas context not available"));

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Canvas toBlob failed"));
          resolve(blob);
        },
        "image/png",
        0.95
      );
    };
    image.onerror = () => reject(new Error("Image load failed"));
  });
}

export default function ImageCropper({ file, aspect = 1, onCrop, onCancel }: Props) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [processing, setProcessing] = useState(false);
  const fileReaderRef = useRef<FileReader | null>(null);

  useState(() => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setImageSrc(reader.result as string);
    });
    reader.readAsDataURL(file);
    fileReaderRef.current = reader;
  });

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  async function handleConfirm() {
    if (!imageSrc || !croppedAreaPixels) return;
    setProcessing(true);
    try {
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels);
      const previewUrl = URL.createObjectURL(blob);
      onCrop(blob, previewUrl);
    } catch {
      // silently fail — caller shows error
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-gold-primary/20 bg-white-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gold-primary/10 px-6 py-4">
          <h3 className="font-heading text-lg font-semibold text-ink-primary">
            Cắt ảnh
          </h3>
          <button
            onClick={onCancel}
            className="rounded-full p-1.5 text-ink-muted transition hover:bg-gold-primary/5 hover:text-ink-primary"
            aria-label="Đóng"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Cropper area */}
        <div className="relative h-80 bg-ink-primary/5">
          {imageSrc ? (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              cropShape="rect"
              showGrid={false}
              style={{
                containerStyle: { backgroundColor: "#f0ece2" },
                cropAreaStyle: {
                  border: "2px solid #b8934e",
                  boxShadow: "0 0 0 9999em rgba(0,0,0,0.4)",
                },
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-ink-muted">
              Đang tải ảnh...
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="border-t border-gold-primary/10 px-6 py-4">
          <div className="flex items-center gap-4">
            <span className="text-xs text-ink-muted">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 accent-gold-primary"
            />
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-full border border-gold-primary/15 px-4 py-2.5 text-sm font-medium text-ink-secondary transition hover:border-gold-primary/25 hover:text-ink-primary"
            >
              Hủy
            </button>
            <button
              onClick={handleConfirm}
              disabled={processing}
              className="flex-1 rounded-full bg-gold-primary px-4 py-2.5 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-gold-light active:scale-[0.98] disabled:opacity-60"
            >
              {processing ? "Đang xử lý..." : "Xác nhận"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
