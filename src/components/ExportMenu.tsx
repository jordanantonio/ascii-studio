import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Terminal,
  Video,
  Square,
} from 'lucide-react';
import { CanvasVideoRecorder } from '../export';

interface ExportMenuProps {
  disabled: boolean;
  isRecording: boolean;
  onCopyText: () => void;
  onDownloadTxt: () => void;
  onDownloadAnsi: () => void;
  onCopyAnsi: () => void;
  onDownloadHtml: () => void;
  onDownloadPng: () => void;
  onToggleRecordWebm: () => void;
}

export function ExportMenu({
  disabled,
  isRecording,
  onCopyText,
  onDownloadTxt,
  onDownloadAnsi,
  onCopyAnsi,
  onDownloadHtml,
  onDownloadPng,
  onToggleRecordWebm,
}: ExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [copiedRecently, setCopiedRecently] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, []);

  const handleCopyText = () => {
    onCopyText();
    setCopiedRecently(true);
    setTimeout(() => setCopiedRecently(false), 1500);
    setOpen(false);
  };

  const canRecord = CanvasVideoRecorder.isSupported();

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      <button
        type="button"
        disabled={disabled}
        onClick={handleCopyText}
        title="Copy ASCII text (C)"
        className="inline-flex items-center gap-1.5 rounded-md border border-studio-border bg-studio-surface px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white disabled:opacity-40 transition-colors"
      >
        {copiedRecently ? (
          <Check className="h-3.5 w-3.5 text-emerald-400" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-cyan-400" />
        )}
        <span className="hidden sm:inline">{copiedRecently ? 'Copied' : 'Copy'}</span>
      </button>

      {isRecording && (
        <button
          type="button"
          onClick={onToggleRecordWebm}
          className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 animate-pulse transition-colors"
        >
          <Square className="h-3 w-3 fill-current" />
          <span>Stop Rec</span>
        </button>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Export</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-80" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-60 rounded-lg border border-studio-border bg-studio-panel/95 backdrop-blur-md shadow-2xl py-1.5 z-50">
          <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-studio-muted">
            Text & Terminal
          </div>
          <MenuItem
            icon={<FileText className="h-3.5 w-3.5 text-slate-400" />}
            label="Plain Text (.txt)"
            hint="UTF-8"
            onClick={() => {
              onDownloadTxt();
              setOpen(false);
            }}
          />
          <MenuItem
            icon={<Terminal className="h-3.5 w-3.5 text-emerald-400" />}
            label="ANSI Truecolor (.ans)"
            hint="24-bit"
            onClick={() => {
              onDownloadAnsi();
              setOpen(false);
            }}
          />
          <MenuItem
            icon={<Copy className="h-3.5 w-3.5 text-emerald-400" />}
            label="Copy ANSI Escapes"
            hint="Terminal"
            onClick={() => {
              onCopyAnsi();
              setOpen(false);
            }}
          />

          <div className="my-1.5 border-t border-studio-border/80" />
          <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-studio-muted">
            Web & Media
          </div>
          <MenuItem
            icon={<Code2 className="h-3.5 w-3.5 text-amber-400" />}
            label="Standalone HTML (.html)"
            hint="Styled"
            onClick={() => {
              onDownloadHtml();
              setOpen(false);
            }}
          />
          <MenuItem
            icon={<ImageIcon className="h-3.5 w-3.5 text-cyan-400" />}
            label="High-Res PNG (.png)"
            hint="2x DPI"
            onClick={() => {
              onDownloadPng();
              setOpen(false);
            }}
          />
          {canRecord && (
            <MenuItem
              icon={
                isRecording ? (
                  <Square className="h-3.5 w-3.5 text-rose-400 fill-current" />
                ) : (
                  <Video className="h-3.5 w-3.5 text-rose-400" />
                )
              }
              label={isRecording ? 'Stop WebM Recording' : 'Record WebM Video'}
              hint={isRecording ? 'Active' : 'Canvas'}
              onClick={() => {
                onToggleRecordWebm();
                setOpen(false);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onClick: () => void;
}

function MenuItem({ icon, label, hint, onClick }: MenuItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-200 hover:bg-studio-surface hover:text-white transition-colors text-left"
    >
      <span className="flex items-center gap-2.5">
        {icon}
        <span>{label}</span>
      </span>
      {hint && <span className="text-[10px] font-mono text-studio-muted">{hint}</span>}
    </button>
  );
}
