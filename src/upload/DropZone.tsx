import { useId, useState, type DragEvent } from 'react';
import { ACCEPTED_EXTENSIONS, checkFileName, formatBytes } from './acceptFile';

type Status = { type: 'idle' } | { type: 'received'; name: string; size: number } | { type: 'error'; message: string };

export function DropZone() {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<Status>({ type: 'idle' });

  const handle = (file: File | undefined) => {
    if (!file) return;
    const check = checkFileName(file.name);
    setStatus(check.ok ? { type: 'received', name: file.name, size: file.size } : { type: 'error', message: check.message });
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    handle(e.dataTransfer.files[0]);
  };

  return (
    <div id="upload" className="scroll-mt-6">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-[2rem] border-4 border-dashed px-6 py-10 text-center transition-colors focus-within:outline focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-volt ${
          dragging ? 'border-volt bg-volt/15' : 'border-paper/40 bg-ink-2/80 hover:border-paper/70'
        }`}
      >
        <span aria-hidden className="font-display text-5xl font-black text-volt">↓</span>
        <span className="font-display text-2xl font-black sm:text-3xl">Drop your Amazon export here</span>
        <span className="text-mute">
          The ZIP file, or the music history CSV inside it.{' '}
          <span className="font-semibold text-paper underline decoration-volt decoration-2 underline-offset-4">
            Or click to choose a file.
          </span>
        </span>
        <input id={inputId} type="file" accept={ACCEPTED_EXTENSIONS} className="sr-only" onChange={(e) => handle(e.target.files?.[0])} />
      </label>
      <div aria-live="polite" className="mt-3 min-h-6 text-sm">
        {status.type === 'received' && (
          <p className="text-volt">
            Got {status.name} ({formatBytes(status.size)}). It stays on this device. Reading it is the next build step,
            so nothing happens with it yet.
          </p>
        )}
        {status.type === 'error' && (
          <p role="alert" className="text-flare">
            {status.message}
          </p>
        )}
      </div>
    </div>
  );
}
