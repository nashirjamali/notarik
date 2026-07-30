"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconCamera, IconLoader2, IconX } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
};

export function CameraCapture({ open, onOpenChange, onCapture }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (!open) {
      stop();
      setReady(false);
      setError("");
      return;
    }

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
  }, [open, stop]);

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[100dvh] max-h-[100dvh] w-full max-w-none flex-col gap-0 rounded-none border-0 bg-black p-0 text-white sm:rounded-none"
      >
        <DialogHeader className="flex-row items-center justify-between px-4 py-3">
          <DialogTitle className="text-sm font-medium text-white">
            Position the receipt in frame
          </DialogTitle>
          <DialogDescription className="sr-only">
            Take a photo of your receipt
          </DialogDescription>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onOpenChange(false)}
            aria-label="Close camera"
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <IconX size={20} />
          </Button>
        </DialogHeader>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden">
          {error ? (
            <div className="flex max-w-xs flex-col items-center gap-4 px-6 text-center">
              <p className="text-sm leading-relaxed text-white/80">{error}</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                Go back
              </Button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-contain"
              />
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-white/70">
                  <IconLoader2 size={18} className="animate-spin" />
                  Starting camera…
                </div>
              )}
            </>
          )}
        </div>

        {!error && (
          <div className="flex items-center justify-center px-4 py-6">
            <Button
              type="button"
              onClick={shoot}
              disabled={!ready}
              size="icon-lg"
              aria-label="Capture photo"
              className="size-16 rounded-full bg-white text-black ring-4 ring-white/30 hover:bg-white/90"
            >
              <IconCamera size={26} />
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
