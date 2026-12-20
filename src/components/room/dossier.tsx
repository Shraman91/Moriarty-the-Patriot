"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Dossier({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const element = dialog.current;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    return () => {
      element?.close();
      opener.current?.focus();
    };
  }, []);
  return (
    <dialog ref={dialog} className="dossier" aria-labelledby="dossier-title" onCancel={(event) => { event.preventDefault(); close(); }}>
      <header><h2 id="dossier-title">{title}</h2><button type="button" onClick={close} aria-label="Close dossier"><X size={21} /></button></header>
      <div className="dossier-body">{children}</div>
    </dialog>
  );
}
