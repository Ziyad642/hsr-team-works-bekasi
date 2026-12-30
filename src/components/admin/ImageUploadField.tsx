'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  currentImageUrl?: string;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onRemoveCurrentImage: () => void;
  disabled?: boolean;
  aspectClass?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageUploadField({
  label,
  helperText,
  currentImageUrl = '',
  selectedFile,
  onFileSelect,
  onRemoveCurrentImage,
  disabled = false,
  aspectClass = 'aspect-[16/10]',
}: ImageUploadFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState('');

  const filePreviewUrl = useMemo(() => {
    if (!selectedFile) return '';
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const activePreview = filePreviewUrl || currentImageUrl.trim();
  const hasImage = Boolean(activePreview);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Mohon pilih file gambar (JPG, PNG, WebP, atau HEIC).');
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10 MB.');
      e.target.value = '';
      return;
    }

    setError('');
    onFileSelect(file);
    // Reset value so picking the same file again still triggers onChange
    e.target.value = '';
  };

  const handleOpenPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleRemove = () => {
    setError('');
    if (selectedFile) {
      onFileSelect(null);
    } else {
      onRemoveCurrentImage();
    }
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="block text-sm font-bold text-hsr-dark"
      >
        {label}
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
      />

      {hasImage ? (
        <div className="rounded-xl border border-gray-200 bg-hsr-surface overflow-hidden">
          <div className={`relative w-full ${aspectClass} bg-gray-100 overflow-hidden`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePreview}
              alt="Preview foto upload"
              className="h-full w-full object-contain bg-hsr-surface"
            />
            <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-lg bg-gray-900/80 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-white">
              {selectedFile ? 'Foto Baru Dipilih' : 'Foto Tersimpan'}
            </span>
          </div>

          <div className="p-3 border-t border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              {selectedFile ? (
                <>
                  <p className="text-xs font-bold text-hsr-dark truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {formatFileSize(selectedFile.size)} • Siap diupload saat Simpan
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold text-hsr-dark truncate">
                    Foto saat ini tetap dipakai
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Klik Ganti Foto jika ingin upload file baru
                  </p>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={disabled}
                onClick={handleOpenPicker}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-bold text-gray-800 transition disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Ganti Foto
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={handleRemove}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700 transition disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={handleOpenPicker}
          className="w-full min-h-[124px] rounded-xl border-2 border-dashed border-gray-300 bg-hsr-surface hover:border-hsr-red hover:bg-red-50/40 active:scale-[0.99] transition-all px-4 py-5 flex flex-col items-center justify-center text-center gap-2 disabled:opacity-60"
        >
          <span className="h-11 w-11 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center text-hsr-red">
            <UploadCloud className="h-5 w-5" />
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-hsr-dark inline-flex items-center gap-1.5">
              <ImagePlus className="h-4 w-4 text-hsr-red" />
              Pilih Foto dari HP / Laptop
            </p>
            <p className="text-xs text-gray-500">
              Format JPG, PNG, WebP (maks. 10 MB)
            </p>
          </div>
        </button>
      )}

      {error && (
        <p className="text-xs font-semibold text-red-600">{error}</p>
      )}

      {helperText && !error && (
        <p className="text-[11px] text-gray-500 leading-relaxed">{helperText}</p>
      )}
    </div>
  );
}
