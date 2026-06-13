import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ImageBuffer } from './engine';
import {
  CanvasVideoRecorder,
  copyAnsiToClipboard,
  copyFrameTextToClipboard,
  frameToAnsi,
  frameToPlainText,
  frameToPngBlob,
  frameToStandaloneHtml,
  sanitizeExportBasename,
  triggerDownload,
} from './export';
import {
  useAsciiRenderer,
  useKeyboardShortcuts,
  useStudioSettings,
  useToast,
  useViewport,
} from './hooks';
import {
  BUILTIN_SAMPLES,
  classifyMediaFile,
  extractImageFromClipboard,
  loadImageFromFile,
  ProceduralSampleLoop,
  revokeMediaUrl,
  VideoFrameEngine,
  WebcamEngine,
  type ActiveMediaSource,
  type FpsCap,
  type SampleId,
  type VideoState,
  type WebcamError,
} from './media';
import { DropOverlay } from './components/DropOverlay';
import { LeftInspector } from './components/inspector/LeftInspector';
import { PresetManagerDrawer } from './components/PresetManagerDrawer';
import { StatusBar } from './components/StatusBar';
import { ToastStack } from './components/ToastStack';
import { TopToolbar } from './components/TopToolbar';
import { VideoTransportBar } from './components/VideoTransportBar';
import { ViewportCanvas } from './components/ViewportCanvas';

export default function App() {
  const {
    settings,
    presets,
    activePresetId,
    updateSettings,
    updateFilters,
    updateColor,
    toggleInvert,
    applyPreset,
    savePreset,
    removePreset,
    resetSettings,
  } = useStudioSettings();

  const {
    viewport,
    zoomIn,
    zoomOut,
    setZoom,
    panBy,
    resetViewport,
    toggleSplit,
    setSplitPosition,
  } = useViewport();

  const { toasts, pushToast, dismissToast } = useToast();

  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [sourceBuffer, setSourceBuffer] = useState<ImageBuffer | null>(null);
  const [activeMedia, setActiveMedia] = useState<ActiveMediaSource>({
    kind: 'sample',
    name: BUILTIN_SAMPLES[0].name,
    sampleId: 'sphere',
  });
  const [fpsCap, setFpsCap] = useState<FpsCap>(24);
  const [samplePlaying, setSamplePlaying] = useState(true);
  const [videoState, setVideoState] = useState<VideoState | null>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sampleLoopRef = useRef<ProceduralSampleLoop | null>(null);
  const videoEngineRef = useRef<VideoFrameEngine | null>(null);
  const webcamEngineRef = useRef<WebcamEngine | null>(null);
  const recorderRef = useRef<CanvasVideoRecorder | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  const { frame, telemetry } = useAsciiRenderer(sourceBuffer, settings);

  // Tear down any active live media engines
  const stopAllLiveSources = useCallback(() => {
    sampleLoopRef.current?.stop();
    videoEngineRef.current?.pause();
    webcamEngineRef.current?.stop();
    setWebcamActive(false);
    setVideoState(null);
  }, []);

  // Initialize default animated procedural sphere on mount
  useEffect(() => {
    const loop = new ProceduralSampleLoop();
    sampleLoopRef.current = loop;
    loop.start('sphere', (buf) => setSourceBuffer(buf), 24);

    return () => {
      loop.stop();
      videoEngineRef.current?.dispose();
      webcamEngineRef.current?.stop();
      revokeMediaUrl(activeObjectUrlRef.current);
    };
  }, []);

  // Select a built-in procedural sample
  const handleSelectSample = useCallback(
    (sampleId: SampleId) => {
      stopAllLiveSources();
      revokeMediaUrl(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;

      const meta = BUILTIN_SAMPLES.find((s) => s.id === sampleId) ?? BUILTIN_SAMPLES[0];
      setActiveMedia({ kind: 'sample', name: meta.name, sampleId });
      setSamplePlaying(true);

      if (!sampleLoopRef.current) {
        sampleLoopRef.current = new ProceduralSampleLoop();
      }
      sampleLoopRef.current.start(sampleId, (buf) => setSourceBuffer(buf), fpsCap);
    },
    [fpsCap, stopAllLiveSources]
  );

  // Load an uploaded / dropped / pasted file (image or video)
  const handleUploadFile = useCallback(
    async (file: File) => {
      const kind = classifyMediaFile(file);
      if (kind === 'unsupported') {
        pushToast(`Unsupported file type: ${file.name}`, 'error');
        return;
      }

      stopAllLiveSources();
      revokeMediaUrl(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;

      if (kind === 'image') {
        try {
          const loaded = await loadImageFromFile(file);
          activeObjectUrlRef.current = loaded.objectUrl;
          setActiveMedia({
            kind: 'image',
            name: loaded.name,
            objectUrl: loaded.objectUrl,
          });
          setSourceBuffer(loaded.buffer);
          pushToast(`Loaded image: ${loaded.name}`, 'success');
        } catch (err) {
          pushToast(
            err instanceof Error ? err.message : 'Failed to load image',
            'error'
          );
        }
        return;
      }

      // Video file
      try {
        if (!videoEngineRef.current) {
          videoEngineRef.current = new VideoFrameEngine();
        }
        const engine = videoEngineRef.current;
        engine.setFpsCap(fpsCap);
        engine.setCallbacks(
          (buf, st) => {
            setSourceBuffer(buf);
            setVideoState(st);
          },
          (st) => setVideoState(st)
        );
        const initialState = await engine.loadFile(file);
        setActiveMedia({ kind: 'video', name: file.name });
        setVideoState(initialState);
        await engine.play();
        pushToast(`Loaded video: ${file.name}`, 'success');
      } catch (err) {
        pushToast(
          err instanceof Error ? err.message : 'Failed to load video',
          'error'
        );
      }
    },
    [fpsCap, pushToast, stopAllLiveSources]
  );

  // Toggle live webcam
  const handleToggleWebcam = useCallback(async () => {
    if (webcamActive) {
      webcamEngineRef.current?.stop();
      setWebcamActive(false);
      handleSelectSample('sphere');
      pushToast('Webcam stopped', 'info');
      return;
    }

    stopAllLiveSources();
    try {
      if (!webcamEngineRef.current) {
        webcamEngineRef.current = new WebcamEngine();
      }
      await webcamEngineRef.current.start((buf) => setSourceBuffer(buf), fpsCap);
      setWebcamActive(true);
      setActiveMedia({ kind: 'webcam', name: 'Live Webcam' });
      pushToast('Live webcam ASCII active', 'success');
    } catch (err) {
      const camErr = err as WebcamError;
      pushToast(camErr?.message || 'Unable to access webcam', 'error', 4200);
      handleSelectSample('sphere');
    }
  }, [fpsCap, handleSelectSample, pushToast, stopAllLiveSources, webcamActive]);

  // Clipboard paste handler (Cmd+V / Ctrl+V)
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const file = extractImageFromClipboard(event);
      if (file) {
        event.preventDefault();
        void handleUploadFile(file);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleUploadFile]);

  // Transport controls
  const handleTogglePlay = useCallback(() => {
    if (activeMedia.kind === 'video' && videoEngineRef.current) {
      videoEngineRef.current.togglePlay();
    } else if (activeMedia.kind === 'sample' && sampleLoopRef.current) {
      if (sampleLoopRef.current.isRunning()) {
        sampleLoopRef.current.pause();
        setSamplePlaying(false);
      } else {
        sampleLoopRef.current.resume();
        setSamplePlaying(true);
      }
    }
  }, [activeMedia.kind]);

  const handleSeek = useCallback((time: number) => {
    videoEngineRef.current?.seek(time);
  }, []);

  const handleToggleLoop = useCallback(() => {
    if (!videoEngineRef.current || !videoState) return;
    videoEngineRef.current.setLoop(!videoState.loop);
  }, [videoState]);

  const handleChangeFpsCap = useCallback((fps: FpsCap) => {
    setFpsCap(fps);
    sampleLoopRef.current?.setFpsCap(fps);
    videoEngineRef.current?.setFpsCap(fps);
    webcamEngineRef.current?.setFpsCap(fps);
  }, []);

  // Export handlers
  const basename = sanitizeExportBasename(activeMedia.name);

  const handleCopyText = useCallback(async () => {
    if (!frame) return;
    const ok = await copyFrameTextToClipboard(frame);
    pushToast(
      ok ? 'Copied ASCII art to clipboard' : 'Clipboard access failed',
      ok ? 'success' : 'error'
    );
  }, [frame, pushToast]);

  const handleDownloadTxt = useCallback(() => {
    if (!frame) return;
    triggerDownload(frameToPlainText(frame), `${basename}.txt`, 'text/plain;charset=utf-8');
    pushToast(`Exported ${basename}.txt`, 'success');
  }, [basename, frame, pushToast]);

  const handleDownloadAnsi = useCallback(() => {
    if (!frame) return;
    triggerDownload(frameToAnsi(frame), `${basename}.ans`, 'text/plain;charset=utf-8');
    pushToast(`Exported 24-bit ANSI (${basename}.ans)`, 'success');
  }, [basename, frame, pushToast]);

  const handleCopyAnsi = useCallback(async () => {
    if (!frame) return;
    const ok = await copyAnsiToClipboard(frame);
    pushToast(
      ok ? 'Copied 24-bit ANSI sequences to clipboard' : 'Clipboard access failed',
      ok ? 'success' : 'error'
    );
  }, [frame, pushToast]);

  const handleDownloadHtml = useCallback(() => {
    if (!frame) return;
    const html = frameToStandaloneHtml(frame, {
      title: `${activeMedia.name} — ASCII Studio`,
      fontSize: settings.fontSize,
      lineHeight: settings.lineHeight,
      crtScanlines: settings.crtScanlines,
    });
    triggerDownload(html, `${basename}.html`, 'text/html;charset=utf-8');
    pushToast(`Exported standalone ${basename}.html`, 'success');
  }, [activeMedia.name, basename, frame, pushToast, settings.crtScanlines, settings.fontSize, settings.lineHeight]);

  const handleDownloadPng = useCallback(async () => {
    if (!frame) return;
    try {
      const blob = await frameToPngBlob(frame, {
        fontSize: settings.fontSize,
        lineHeight: settings.lineHeight,
        crtScanlines: settings.crtScanlines,
        crtGlow: settings.crtGlow,
        scale: 2,
      });
      triggerDownload(blob, `${basename}-ascii.png`, 'image/png');
      pushToast(`Exported high-res ${basename}-ascii.png`, 'success');
    } catch {
      pushToast('PNG export failed', 'error');
    }
  }, [basename, frame, pushToast, settings.crtGlow, settings.crtScanlines, settings.fontSize, settings.lineHeight]);

  const handleToggleRecordWebm = useCallback(async () => {
    if (isRecording && recorderRef.current) {
      try {
        const blob = await recorderRef.current.stop();
        setIsRecording(false);
        triggerDownload(blob, `${basename}-ascii.webm`, 'video/webm');
        pushToast(`Saved WebM recording (${basename}-ascii.webm)`, 'success');
      } catch {
        setIsRecording(false);
        pushToast('Failed to finalize WebM recording', 'error');
      }
      return;
    }

    if (!canvasRef.current) return;
    try {
      const recorder = new CanvasVideoRecorder();
      recorder.start(canvasRef.current, fpsCap);
      recorderRef.current = recorder;
      setIsRecording(true);
      pushToast('Recording ASCII canvas to WebM...', 'info');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Unable to start WebM recording',
        'error'
      );
    }
  }, [basename, fpsCap, isRecording, pushToast]);

  const handleResetAll = useCallback(() => {
    resetSettings();
    resetViewport();
    pushToast('Reset settings and viewport', 'info');
  }, [pushToast, resetSettings, resetViewport]);

  const showShortcuts = useCallback(() => {
    pushToast(
      'Space (Play/Pause) • C (Copy) • I (Invert) • +/- (Zoom) • R (Reset) • ? (Help)',
      'info',
      5000
    );
  }, [pushToast]);

  // Global keyboard shortcuts
  const shortcutHandlers = useMemo(
    () => ({
      onTogglePlay: handleTogglePlay,
      onCopyText: () => void handleCopyText(),
      onToggleInvert: () => {
        toggleInvert();
        pushToast('Toggled luminance inversion', 'info', 1400);
      },
      onZoomIn: zoomIn,
      onZoomOut: zoomOut,
      onReset: handleResetAll,
      onToggleHelp: showShortcuts,
    }),
    [handleCopyText, handleResetAll, handleTogglePlay, pushToast, showShortcuts, toggleInvert, zoomIn, zoomOut]
  );
  useKeyboardShortcuts(shortcutHandlers);

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isDraggingFile) setIsDraggingFile(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget === e.target) {
      setIsDraggingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleUploadFile(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="h-screen w-screen flex flex-col bg-studio-bg text-slate-100 overflow-hidden"
    >
      <TopToolbar
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((v) => !v)}
        activeMedia={activeMedia}
        webcamActive={webcamActive}
        splitEnabled={viewport.splitEnabled}
        onToggleSplit={toggleSplit}
        onUploadFile={(file) => void handleUploadFile(file)}
        onSelectSample={handleSelectSample}
        onToggleWebcam={() => void handleToggleWebcam()}
        presets={presets}
        activePresetId={activePresetId}
        onSelectPreset={(preset) => {
          applyPreset(preset);
          pushToast(`Applied preset: ${preset.name}`, 'info', 1800);
        }}
        onOpenPresetsDrawer={() => setPresetsOpen(true)}
        onOpenShortcuts={showShortcuts}
        hasFrame={frame !== null}
        isRecording={isRecording}
        onCopyText={() => void handleCopyText()}
        onDownloadTxt={handleDownloadTxt}
        onDownloadAnsi={handleDownloadAnsi}
        onCopyAnsi={() => void handleCopyAnsi()}
        onDownloadHtml={handleDownloadHtml}
        onDownloadPng={() => void handleDownloadPng()}
        onToggleRecordWebm={() => void handleToggleRecordWebm()}
      />

      <main className="flex-1 flex min-h-0 overflow-hidden">
        <LeftInspector
          open={inspectorOpen}
          settings={settings}
          onUpdateSettings={updateSettings}
          onUpdateFilters={updateFilters}
          onUpdateColor={updateColor}
          onReset={handleResetAll}
        />

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <ViewportCanvas
            frame={frame}
            sourceBuffer={sourceBuffer}
            settings={settings}
            viewport={viewport}
            canvasRef={canvasRef}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onSetZoom={setZoom}
            onPanBy={panBy}
            onResetViewport={resetViewport}
            onSetSplitPosition={setSplitPosition}
          />

          <VideoTransportBar
            activeMedia={activeMedia}
            videoState={videoState}
            samplePlaying={samplePlaying}
            fpsCap={fpsCap}
            onTogglePlay={handleTogglePlay}
            onSeek={handleSeek}
            onToggleLoop={handleToggleLoop}
            onChangeFpsCap={handleChangeFpsCap}
          />
        </div>
      </main>

      <StatusBar activeMedia={activeMedia} frame={frame} telemetry={telemetry} />

      <PresetManagerDrawer
        open={presetsOpen}
        presets={presets}
        activePresetId={activePresetId}
        onClose={() => setPresetsOpen(false)}
        onApply={(preset) => {
          applyPreset(preset);
          pushToast(`Applied preset: ${preset.name}`, 'success', 1800);
        }}
        onSave={(name, desc) => {
          const created = savePreset(name, desc);
          pushToast(`Saved preset: ${created.name}`, 'success');
        }}
        onDelete={(id) => {
          removePreset(id);
          pushToast('Deleted custom preset', 'info');
        }}
      />

      <DropOverlay visible={isDraggingFile} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
