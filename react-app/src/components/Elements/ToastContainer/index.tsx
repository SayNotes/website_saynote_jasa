"use client";

import React, { useEffect } from "react";
import {
  CheckCircle,
  WarningCircle,
  Info,
  X,
} from "@phosphor-icons/react/dist/ssr";
import {
  useAppDispatch,
  useAppSelector,
  dismissToast,
  ToastItem,
} from "@/store/ReduxProvider";

const SingleToast: React.FC<{ toast: ToastItem }> = ({ toast }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(dismissToast(toast.id));
    }, 2800);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <div className="pointer-events-auto flex items-center gap-2.5 bg-card border border-zinc-700/90 text-zinc-100 rounded-md px-3.5 py-2.5 shadow-xl max-w-xs w-full">
      {toast.type === "error" ? (
        <WarningCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
      ) : toast.type === "info" ? (
        <Info className="w-4 h-4 text-zinc-300 flex-shrink-0" />
      ) : (
        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
      )}
      <p className="text-xs font-poppins-medium text-zinc-100 flex-1 leading-snug">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        className="text-zinc-500 hover:text-zinc-200 flex-shrink-0"
        aria-label="Tutup notifikasi"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

const ToastContainer: React.FC = () => {
  const toasts = useAppSelector((s) => s.ui.toasts);

  if (toasts.length === 0) return null;

  return (
    <div role="status" aria-live="polite" className="fixed bottom-24 sm:bottom-5 left-5 z-[130] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <SingleToast key={toast.id} toast={toast} />
      ))}
    </div>
  );
};

export default ToastContainer;
