import React, { useEffect, useRef, useState } from 'react';
import { Archive, CheckCircle2, Download, FileCode2, X } from 'lucide-react';
import { downloadFullSourceZip } from '../../services/zipExporter';
import { useNotifications } from '../../context/NotificationContext';

interface RepositoryExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RepositoryExportModal: React.FC<RepositoryExportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { notify } = useNotifications();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    setStatus(null);
    try {
      await downloadFullSourceZip();
      const msg = 'Source code ZIP generated and downloaded.';
      setStatus(msg);
      notify({ title: 'Repository Exported', message: msg, type: 'success' });
    } catch (err: any) {
      setError(err.message || 'Failed to download source archive.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="export-modal-title"
      className="m-auto w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <Archive className="h-5 w-5 text-teal-400" />
          <h2 id="export-modal-title" className="text-base font-bold text-white">
            Export Full-Stack Repository
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close export modal"
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-4 p-6">
        <div className="rounded-xl border border-slate-800 bg-slate-800/50 p-4 text-xs text-slate-300">
          <div className="mb-2 flex items-center gap-2 font-semibold text-white">
            <FileCode2 className="h-4 w-4 text-teal-400" />
            Included in `medicare-ai-fullstack-frontend-backend.zip`
          </div>
          <ul className="space-y-1 text-slate-400">
            <li>• Express TypeScript backend (`server.ts`)</li>
            <li>• React 19 + Tailwind CSS frontend (`src/`)</li>
            <li>• ML Heart Disease scoring pipeline & RBAC dashboards</li>
          </ul>
        </div>

        {status && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{status}</span>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Close
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {downloading ? 'Packaging ZIP...' : 'Download Full Source ZIP'}
          </button>
        </div>
      </div>
    </dialog>
  );
};
