import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check, Eraser, RotateCcw, Undo2, X } from 'lucide-react';

type Tool = 'erase' | 'restore';

interface ManualBrushEditorProps {
  originalUrl: string;
  cutoutUrl: string;
  onSave: (result: Blob) => void;
  onClose: () => void;
}

/** Brush operates on the full-resolution alpha matte; the PNG RGB detail is kept intact. */
export function ManualBrushEditor({ originalUrl, cutoutUrl, onSave, onClose }: ManualBrushEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalRef = useRef<HTMLCanvasElement | null>(null);
  const strokeRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const historyRef = useRef<ImageData[]>([]);
  const [historyCount, setHistoryCount] = useState(0);
  const [tool, setTool] = useState<Tool>('erase');
  const [size, setSize] = useState(28);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Image load failed. Please reopen the brush editor.'));
      image.src = src;
    });
    Promise.all([load(originalUrl), load(cutoutUrl)]).then(([original, cutout]) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = cutout.naturalWidth;
      canvas.height = cutout.naturalHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Canvas is unavailable');
      ctx.drawImage(cutout, 0, 0, canvas.width, canvas.height);
      const originalCanvas = document.createElement('canvas');
      originalCanvas.width = canvas.width;
      originalCanvas.height = canvas.height;
      originalCanvas.getContext('2d')?.drawImage(original, 0, 0, canvas.width, canvas.height);
      originalRef.current = originalCanvas;
      historyRef.current = [];
      setHistoryCount(0);
      setLoading(false);
    }).catch((cause) => {
      if (!cancelled) setError(cause instanceof Error ? cause.message : 'Cannot load image.');
    });
    return () => { cancelled = true; };
  }, [originalUrl, cutoutUrl]);

  const location = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * canvas.width,
      y: ((event.clientY - bounds.top) / bounds.height) * canvas.height,
    };
  };

  const paint = (x: number, y: number, previousX: number, previousY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const source = originalRef.current;
    if (!ctx || !source) return;
    const radius = size / 2;
    const distance = Math.hypot(x - previousX, y - previousY);
    const steps = Math.max(1, Math.ceil(distance / Math.max(1, radius * 0.35)));
    ctx.save();
    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      const px = previousX + (x - previousX) * t;
      const py = previousY + (y - previousY) * t;
      if (tool === 'erase') {
        // Small soft transition only; avoids harsh/jagged cutout edges.
        ctx.globalCompositeOperation = 'destination-out';
        const gradient = ctx.createRadialGradient(px, py, radius * 0.72, px, py, radius);
        gradient.addColorStop(0, 'rgba(0,0,0,1)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Restore real source RGB and alpha, rather than painting a solid color.
        ctx.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(source, 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (loading) return;
    event.preventDefault();
    const canvas = event.currentTarget;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    // Limit memory used for full-resolution undo history.
    const history = historyRef.current;
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.length > 5) history.shift();
    setHistoryCount(history.length);
    canvas.setPointerCapture(event.pointerId);
    const { x, y } = location(event);
    strokeRef.current = { active: true, x, y };
    paint(x, y, x, y);
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!strokeRef.current.active) return;
    event.preventDefault();
    const { x, y } = location(event);
    paint(x, y, strokeRef.current.x, strokeRef.current.y);
    strokeRef.current.x = x;
    strokeRef.current.y = y;
  };

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    strokeRef.current.active = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const undo = () => {
    const canvas = canvasRef.current;
    const last = historyRef.current.pop();
    if (last && canvas) canvas.getContext('2d')?.putImageData(last, 0, 0);
    setHistoryCount(historyRef.current.length);
  };

  const reset = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const image = new Image();
    image.onload = () => {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      ctx?.drawImage(image, 0, 0, canvas.width, canvas.height);
      historyRef.current = [];
      setHistoryCount(0);
    };
    image.src = cutoutUrl;
  };

  const save = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSaving(true);
    setError(null);
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error('PNG export failed.')), 'image/png');
      });
      onSave(blob);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Manual erase and restore editor" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-2 sm:p-6">
      <div className="flex max-h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Manual Erase / Restore</h2>
            <p className="text-xs text-slate-500">Erase leftover particles, or restore mistakenly removed areas.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border px-3 py-2" aria-label="Close editor"><X size={18}/></button>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          <button type="button" onClick={() => setTool('erase')} aria-pressed={tool === 'erase'} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${tool === 'erase' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}><Eraser size={16}/> Erase</button>
          <button type="button" onClick={() => setTool('restore')} aria-pressed={tool === 'restore'} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tool === 'restore' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>Restore</button>
          <label className="ml-1 flex items-center gap-2 text-sm text-slate-700">Brush size <input type="range" min="4" max="120" value={size} onChange={(event) => setSize(Number(event.target.value))}/><span className="w-8 tabular-nums">{size}</span></label>
          <button type="button" onClick={undo} disabled={!historyCount} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"><Undo2 size={15}/> Undo</button>
          <button type="button" onClick={reset} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"><RotateCcw size={15}/> Reset edits</button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-slate-200 p-3 sm:p-5">
          <div className="checkerboard-bg mx-auto w-fit max-w-full overflow-hidden border border-slate-300 shadow-md">
            <canvas ref={canvasRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} className="block h-auto max-h-[55vh] max-w-full cursor-crosshair touch-none" style={{ width: 'auto', maxWidth: '100%' }} aria-label="Paint directly on the image to erase or restore" />
          </div>
          {loading && !error && <p className="py-3 text-center text-sm">Loading image...</p>}
          {error && <p role="alert" className="py-3 text-center text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 p-4">
          <p className="text-xs text-slate-500">Drag with mouse or finger. Save to update the preview and downloads.</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
            <button type="button" onClick={save} disabled={saving || loading || !!error} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"><Check size={16}/>{saving ? 'Saving...' : 'Save edits'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
