import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Ambulance, Building2, Droplet, PhoneCall, X } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="emergency-modal-title"
      className="m-auto w-full max-w-lg rounded-2xl border border-rose-500/40 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      <div className="border-b border-rose-500/20 bg-rose-500/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="emergency-modal-title" className="text-base font-bold text-white">
                Emergency Medical Triage
              </h2>
              <p className="text-xs text-rose-200/80">24/7 Rapid Response & Bed Dispatch</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-4">
          <p className="text-sm font-semibold text-rose-200">
            Experiencing chest pain, severe shortness of breath, stroke signs, or major trauma?
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Do not wait for an online consultation. Call local emergency dispatch immediately.
          </p>
          <a
            href="tel:112"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-500"
          >
            <PhoneCall className="h-4 w-4" />
            Call National Emergency / Ambulance (112 / 108)
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              onNavigateTab?.('hospitals');
              onClose();
            }}
            className="flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-800/70 p-3.5 text-left transition hover:border-teal-500/50 hover:bg-slate-800"
          >
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
            <div>
              <p className="text-sm font-semibold text-white">Nearest ICU & ER Beds</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Reserve vacant trauma, oxygen, or ICU beds live.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigateTab?.('blood');
              onClose();
            }}
            className="flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-800/70 p-3.5 text-left transition hover:border-rose-500/50 hover:bg-slate-800"
          >
            <Droplet className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="text-sm font-semibold text-white">Urgent Blood SOS</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Broadcast blood request to verified nearby donors.
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 px-4 py-3 text-xs text-slate-300">
          <span className="flex items-center gap-2">
            <Ambulance className="h-4 w-4 text-amber-400" />
            AIIMS National Poisons Information Centre
          </span>
          <span className="font-mono font-semibold text-white">1800-116-117</span>
        </div>
      </div>
    </dialog>
  );
};
