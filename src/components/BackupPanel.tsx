import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Upload } from 'lucide-react';
import { api } from '../lib/api';

interface BackupPanelProps {
  onRestored: () => Promise<void>;
}

function formatBackupFilename(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `solvequant-backup-${yyyy}-${mm}-${dd}-${hh}-${min}.json`;
}

export default function BackupPanel({ onRestored }: BackupPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingFile, setPendingFile] = useState<{
    name: string;
    content: string;
  } | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleDownloadBackup = async () => {
    setStatusMessage(null);
    try {
      const json = await api.exportBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = formatBackupFilename(new Date());
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to download backup file.',
      });
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusMessage(null);
    try {
      const content = await file.text();
      setPendingFile({ name: file.name, content });
    } catch {
      setPendingFile(null);
      setStatusMessage({
        type: 'error',
        text: 'Could not read the selected file.',
      });
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingFile) return;
    setRestoring(true);
    setStatusMessage(null);
    try {
      const counts = await api.importBackup(pendingFile.content);
      await onRestored();
      setPendingFile(null);
      setStatusMessage({
        type: 'success',
        text: `Restored ${counts.subjects} subjects, ${counts.categories} categories, and ${counts.topics} topics.`,
      });
    } catch (err) {
      setPendingFile(null);
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Failed to restore from backup file.',
      });
    } finally {
      setRestoring(false);
    }
  };

  return (
    <section
      aria-labelledby="backup-restore-heading"
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="backup-restore-heading"
          className="text-base font-semibold text-white"
        >
          Backup &amp; Restore
        </h2>
        <p className="text-sm text-slate-400">
          Content is saved only in this browser. Download a backup after each
          editing session. Restoring replaces all current content.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleDownloadBackup}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download backup</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={restoring}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] hover:border-teal-400/50 text-sky-200 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
        >
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Restore from backup</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Select backup JSON file"
        />
      </div>

      {pendingFile && (
        <div
          role="alert"
          className="bg-amber-500/10 border border-amber-400/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-200">
            Replace all current content with{' '}
            <span className="font-semibold text-amber-100">
              {pendingFile.name}
            </span>
            ? This cannot be undone.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={restoring}
              onClick={handleConfirmRestore}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer disabled:opacity-50"
            >
              {restoring ? 'Restoring...' : 'Replace content'}
            </button>
            <button
              type="button"
              disabled={restoring}
              onClick={() => setPendingFile(null)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200'
              : 'bg-rose-500/10 border-rose-400/40 text-rose-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}
    </section>
  );
}
