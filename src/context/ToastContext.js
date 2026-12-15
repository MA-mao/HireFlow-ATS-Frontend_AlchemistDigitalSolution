"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list.slice(-2), { id, type, message }]);
    setTimeout(() => dismiss(id), 4500);
  }, [dismiss]);

  const api = useMemo(
    () => ({ success: (m) => push("success", m), error: (m) => push("error", m) }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed inset-x-3 bottom-3 z-[90] flex flex-col items-end gap-2 sm:left-auto sm:right-5 sm:bottom-5" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} role="status" className="animate-rise flex w-full items-start gap-3 rounded-xl border border-white/15 bg-[#152521] px-4 py-3 text-sm text-white shadow-xl sm:w-96">
            {toast.type === "success"
              ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />
              : <CircleAlert className="mt-0.5 size-4 shrink-0 text-marigold" />}
            <p className="flex-1">{toast.message}</p>
            <button onClick={() => dismiss(toast.id)} aria-label="Dismiss notification" className="text-white/60 hover:text-white">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
