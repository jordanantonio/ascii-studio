import { UploadCloud } from 'lucide-react';

interface DropOverlayProps {
  visible: boolean;
}

export function DropOverlay({ visible }: DropOverlayProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-studio-bg/80 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-none">
      <div className="rounded-2xl border-2 border-dashed border-cyan-400 bg-studio-panel/95 px-12 py-10 text-center shadow-2xl space-y-3">
        <div className="mx-auto h-12 w-12 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
          <UploadCloud className="h-6 w-6 text-cyan-300" />
        </div>
        <h3 className="text-base font-semibold text-white">Drop image or video to convert</h3>
        <p className="text-xs text-studio-muted">
          Supports PNG, JPEG, WebP, GIF, MP4, WebM — processed 100% locally in your browser
        </p>
      </div>
    </div>
  );
}
