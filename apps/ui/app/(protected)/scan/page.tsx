"use client";
import CameraCapture from "@/components/CameraCapture";
import { withAuth } from "@/lib/auth";

function ScanPage() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-3">Scan</h1>
      <CameraCapture />
    </div>
  );
}

export default withAuth(ScanPage);


