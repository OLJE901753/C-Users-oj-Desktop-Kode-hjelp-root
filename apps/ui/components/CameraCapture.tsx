"use client";
import { useEffect, useRef, useState } from "react";
import { useApiHelpers } from "@/lib/api";
import { openDB } from "idb";

async function toWebP(file: File, maxBytes = 4 * 1024 * 1024): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, Math.sqrt((maxBytes / (file.size || maxBytes))));
  canvas.width = Math.floor(bitmap.width * scale);
  canvas.height = Math.floor(bitmap.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let quality = 0.85;
  let blob = await new Promise<Blob>((resolve) => canvas.toBlob(b => resolve(b!), 'image/webp', quality));
  while (blob.size > maxBytes && quality > 0.3) {
    quality -= 0.1;
    blob = await new Promise<Blob>((resolve) => canvas.toBlob(b => resolve(b!), 'image/webp', quality));
  }
  return blob;
}

async function getDB() {
  return openDB('hitec', 1, { upgrade(db) { db.createObjectStore('uploadQueue', { keyPath: 'id', autoIncrement: true }); } });
}

type Meta = { project_uid: string; work_type: string; procedure_id?: string; team_id?: string };

export default function CameraCapture() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [streamOk, setStreamOk] = useState(false);
  const [meta, setMeta] = useState<Meta>({ project_uid: '', work_type: '' });
  const { uploadMedia, predictImage } = useApiHelpers();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setStreamOk(true);
        }
      } catch {
        setStreamOk(false);
      }
    })();
    return () => {
      const s = videoRef.current?.srcObject as MediaStream | undefined;
      s?.getTracks().forEach(t => t.stop());
    };
  }, []);

  async function captureAndSend(file?: File) {
    try {
      let blob: Blob;
      if (file) {
        blob = await toWebP(file);
      } else {
        const video = videoRef.current!;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(video, 0, 0);
        blob = await new Promise<Blob>((resolve) => canvas.toBlob(b => resolve(b!), 'image/webp', 0.9));
      }
      const fileWebp = new File([blob], `capture-${Date.now()}.webp`, { type: 'image/webp' });
      if (navigator.onLine) {
        const item = await uploadMedia(fileWebp, meta);
        setStatus('Uploaded');
        const pred = await predictImage({ s3_path: item.s3_path, work_type: meta.work_type });
        setStatus(`AI: ${pred.predicted_label}`);
      } else {
        const db = await getDB();
        await db.add('uploadQueue', { createdAt: Date.now(), file: fileWebp, meta });
        setStatus('Queued');
        if ('serviceWorker' in navigator && 'SyncManager' in window) {
          const reg = await navigator.serviceWorker.ready;
          try { await reg.sync.register('hitec-upload-queue'); } catch {}
        }
      }
    } catch (e) {
      setStatus('Error');
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input placeholder="Project UID" value={meta.project_uid} onChange={e=>setMeta(m=>({...m, project_uid: e.target.value}))} className="border p-2 rounded" />
        <input placeholder="Work Type" value={meta.work_type} onChange={e=>setMeta(m=>({...m, work_type: e.target.value}))} className="border p-2 rounded" />
      </div>
      {streamOk ? (
        <div>
          <video ref={videoRef} className="w-full rounded"/>
          <button onClick={() => captureAndSend()} className="mt-2 px-4 py-2 bg-blue-600 text-white rounded">Capture</button>
        </div>
      ) : (
        <div>
          <input type="file" accept="image/*" onChange={e=>e.target.files && captureAndSend(e.target.files[0])} />
        </div>
      )}
      {status && <div className="text-sm text-gray-700">{status}</div>}
    </div>
  );
}


