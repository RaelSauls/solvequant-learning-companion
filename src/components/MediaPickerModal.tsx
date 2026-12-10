import { useState } from 'react';
import { Image as ImageIcon, Trash2, Upload, X } from 'lucide-react';
import { api } from '../lib/api';
import type { MediaAssetItem } from '../types/cms';

interface MediaPickerModalProps {
  isOpen: boolean;
  assets: MediaAssetItem[];
  onClose: () => void;
  onSelect: (asset: MediaAssetItem) => void;
  onAssetsChanged: () => Promise<void>;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export default function MediaPickerModal({
  isOpen,
  assets,
  onClose,
  onSelect,
  onAssetsChanged,
}: MediaPickerModalProps) {
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const dataUrl = await fileToBase64(file);
      const uploaded = await api.uploadMedia({
        originalName: file.name,
        mimeType: file.type || 'image/png',
        dataUrl,
        sizeBytes: file.size,
        altText: altText.trim() || file.name,
      });
      setAltText('');
      await onAssetsChanged();
      onSelect(uploaded);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await api.deleteMedia(id);
      await onAssetsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Media and Diagram Manager"
    >
      <div className="w-full max-w-3xl max-h-[88vh] bg-[#0F1E36] border border-[#233B61] rounded-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#1E3659] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white font-semibold">
            <ImageIcon className="w-4 h-4 text-teal-300" aria-hidden="true" />
            <span>Upload or Select Diagram / Image</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="w-8 h-8 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-5">
          {/* Upload Zone */}
          <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1 flex flex-col gap-1">
              <label
                htmlFor="media-alt-input"
                className="text-xs font-semibold text-sky-300"
              >
                Image Alt Description (Optional)
              </label>
              <input
                id="media-alt-input"
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="e.g., Coordinate grid reflection diagram"
                className="px-3 py-2 text-sm bg-[#0F1E36] border border-[#233B61] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
            </div>

            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white transition-colors cursor-pointer shrink-0">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                onChange={handleFileChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>
          </div>

          {error && (
            <div className="px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Library Grid */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Uploaded Media Library</span>
              <span className="font-mono tabular-nums">
                {assets.length} files
              </span>
            </div>

            {assets.length === 0 ? (
              <div className="border border-dashed border-[#233E66] rounded-xl p-8 text-center text-sm text-slate-400">
                No diagrams uploaded yet. Upload a PNG, JPG, SVG, or WebP file
                above.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {assets.map((asset) => (
                  <div
                    key={asset.id}
                    className="bg-[#0B172A] border border-[#233E66] rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="h-32 bg-[#07101E] flex items-center justify-center p-2 overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.altText || asset.originalName}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="p-2.5 flex flex-col gap-2">
                      <span
                        className="text-xs text-slate-200 truncate"
                        title={asset.originalName}
                      >
                        {asset.originalName}
                      </span>
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onSelect(asset);
                            onClose();
                          }}
                          className="flex-1 px-2.5 py-1 text-xs font-semibold rounded bg-teal-600/25 border border-teal-400/50 text-teal-200 hover:bg-teal-600/40 cursor-pointer"
                        >
                          Select
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(asset.id)}
                          aria-label={`Delete ${asset.originalName}`}
                          className="p-1.5 rounded bg-[#142847] border border-[#233E66] text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
