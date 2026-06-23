'use client';
import * as React from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Camera, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AIDropzone({
  onFile,
  loading,
  preview,
}: {
  onFile: (file: File) => void;
  loading?: boolean;
  preview?: string | null;
}) {
  const onDrop = React.useCallback(
    (files: File[]) => files[0] && onFile(files[0]),
    [onFile],
  );
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { 'image/*': [] },
    disabled: loading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        'relative rounded-2xl border-2 border-dashed transition-all p-8 text-center cursor-pointer',
        'min-h-[260px] flex flex-col items-center justify-center gap-3',
        isDragActive
          ? 'border-brand-400 bg-brand-500/10'
          : 'border-border hover:border-border-strong bg-surface',
        loading && 'opacity-70 cursor-wait',
      )}
    >
      <input {...getInputProps()} />
      {preview ? (
        <div className="relative w-full max-w-md aspect-[16/10] rounded-xl overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover" />
          {loading && (
            <div className="absolute inset-0 bg-black/60 grid place-items-center backdrop-blur-sm">
              <div className="flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing with AI…
              </div>
            </div>
          )}
        </div>
      ) : loading ? (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-brand-300" />
          <p className="text-sm text-muted">Analyzing image with AI…</p>
        </>
      ) : (
        <>
          <div className="h-12 w-12 rounded-xl bg-brand-500/15 border border-brand-500/30 text-brand-300 grid place-items-center">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium">Drop a vehicle photo here</p>
            <p className="text-xs text-muted mt-1">
              or <span className="text-brand-300 underline underline-offset-2">browse</span> — PNG, JPG, WEBP, max 10 MB
            </p>
          </div>
          <div className="absolute bottom-3 right-3 text-[10px] text-muted flex items-center gap-1">
            <Upload className="h-3 w-3" /> drag &amp; drop supported
          </div>
        </>
      )}
    </div>
  );
}
