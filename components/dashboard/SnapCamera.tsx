"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { CameraIcon, RefreshIcon, XIcon } from "@/components/icons";

type Props = {
  onCapture: (file: File) => void;
  onClose: () => void;
};

export function SnapCamera({ onCapture, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("This browser can't access the camera. Upload a photo instead.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setReady(true);
      } catch (e) {
        const name = e instanceof DOMException ? e.name : "";
        setError(
          name === "NotAllowedError"
            ? "Camera access was blocked. Allow it in your browser, or upload a photo."
            : "Couldn't start the camera. Upload a photo instead.",
        );
      }
    }

    start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [stop]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function shoot() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `receipt-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        stop();
        onCapture(file);
      },
      "image/jpeg",
      0.92,
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Take a photo of your receipt"
      className="fixed inset-0 z-[var(--z-modal)] flex flex-col bg-ink"
    >
      <div className="flex items-center justify-between px-5 py-4">
        <p className="text-sm font-medium tracking-[0.28px] text-grey-25">
          Position the receipt in frame
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close camera"
          className="inline-flex size-10 items-center justify-center overflow-clip rounded-[8px] bg-grey-800 text-grey-25"
        >
          <XIcon size={20} />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {error ? (
          <div className="flex max-w-sm flex-col items-center gap-4 px-6 text-center">
            <p className="text-sm leading-relaxed tracking-[0.28px] text-grey-300">{error}</p>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Go back
            </Button>
          </div>
        ) : (
          <>
            <video ref={videoRef} playsInline muted className="h-full w-full object-contain" />
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm tracking-[0.28px] text-grey-300">
                <RefreshIcon size={18} className="animate-spin" />
                Starting camera…
              </div>
            )}
          </>
        )}
      </div>

      {!error && (
        <div className="flex items-center justify-center px-4 py-6">
          <button
            type="button"
            onClick={shoot}
            disabled={!ready}
            aria-label="Capture photo"
            className="inline-flex size-16 items-center justify-center overflow-clip rounded-[12px] bg-primary text-primary-ink disabled:opacity-40"
          >
            <CameraIcon size={26} />
          </button>
        </div>
      )}
    </div>
  );
}
