import { FormEvent, useMemo, useState } from 'react';
import { AlertCircle, BedDouble, CheckCircle2, Plus, RefreshCw, X } from 'lucide-react';
import { AddBedsInput } from '../hooks/useHospitalStore';
import { Translations } from '../i18n';
import { computeNextSequentialBedCodes } from '../services/hospitalRepository';
import { BedRecord, BedStatus, Department, Language } from '../types';

interface AddBedsModalProps {
  lang: Language;
  t: Translations;
  departments: Department[];
  existingBeds: BedRecord[];
  onClose: () => void;
  onConfirm: (input: AddBedsInput) => Promise<BedRecord[]>;
}

export function AddBedsModal({
  lang,
  t,
  departments,
  existingBeds,
  onClose,
  onConfirm,
}: AddBedsModalProps) {
  const [departmentId, setDepartmentId] = useState<string>(departments[0]?.id ?? '');
  const [status, setStatus] = useState<BedStatus>('available');
  const [quantity, setQuantity] = useState<number>(1);
  const [initialCaseCode, setInitialCaseCode] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const safeQuantity = Math.min(24, Math.max(1, Number.isFinite(quantity) ? quantity : 1));

  const previewCodes = useMemo(() => {
    const existingCodes = existingBeds.map((b) => b.id);
    return computeNextSequentialBedCodes(existingCodes, safeQuantity);
  }, [existingBeds, safeQuantity]);

  const previewRangeLabel =
    previewCodes.length === 1
      ? previewCodes[0]
      : `${previewCodes[0]} → ${previewCodes[previewCodes.length - 1]}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !departmentId) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onConfirm({
        departmentId,
        status,
        quantity: safeQuantity,
        initialCaseCode: status === 'occupied' ? initialCaseCode : undefined,
      });
      onClose();
    } catch {
      setSubmitError(t.errorOperationFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-beds-modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#111A2B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-beds-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              {t.addBedsModalTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.addBedsModalSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            aria-label={t.cancelCaseButton}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {submitError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700/60 text-red-800 dark:text-red-200 text-xs flex items-start gap-2"
            >
              <AlertCircle
                className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          {/* Target Department & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="add-beds-department"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.targetDepartmentLabel}
              </label>
              <select
                id="add-beds-department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500 cursor-pointer"
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code} · {lang === 'ar' ? dept.nameAr : dept.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="add-beds-quantity"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.bedQuantityLabel}
              </label>
              <input
                id="add-beds-quantity"
                type="number"
                min={1}
                max={24}
                value={quantity}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  setQuantity(Number.isNaN(val) ? 1 : Math.min(24, Math.max(1, val)));
                }}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Initial Status */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.initialStatusLabel}
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.initialStatusLabel}>
              <button
                type="button"
                onClick={() => setStatus('available')}
                aria-pressed={status === 'available'}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  status === 'available'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.statusAvailable}</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('occupied')}
                aria-pressed={status === 'occupied'}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  status === 'occupied'
                    ? 'bg-sky-600 text-white border-sky-500'
                    : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <BedDouble className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.statusOccupied}</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('cleaning')}
                aria-pressed={status === 'cleaning'}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  status === 'cleaning'
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.statusCleaning}</span>
              </button>
            </div>
          </div>

          {/* Optional Initial Case Code when Occupied */}
          {status === 'occupied' && (
            <div>
              <label
                htmlFor="add-beds-case-code"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.initialCaseCodeLabel}
              </label>
              <input
                id="add-beds-case-code"
                type="text"
                value={initialCaseCode}
                onChange={(e) => setInitialCaseCode(e.target.value)}
                placeholder={t.initialCaseCodePlaceholder}
                className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 dark:bg-[#0B1220] border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {t.initialCaseCodeHint}
              </p>
            </div>
          )}

          {/* Sequential Bed Codes Preview */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {t.generatedCodesPreviewLabel}
            </span>
            <span className="text-xs font-mono-tabular font-semibold text-teal-700 dark:text-teal-400">
              {previewRangeLabel}
            </span>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-[#0B1220] dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              {t.cancelCaseButton}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isSubmitting ? t.addingBedsProgress : t.confirmAddBedsButton}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
