"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Dossier({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const element = dialog.current;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    element?.showModal();
    heading.current?.focus();
    return () => {
      element?.close();
      if (opener.current?.isConnected && opener.current !== document.body) opener.current.focus();
      else document.querySelector<HTMLElement>("#main-content")?.focus();
    };
  }, []);
  return (
    <dialog ref={dialog} className="dossier" aria-modal="true" aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); close(); }}>
      <header><h2 ref={heading} id={titleId} tabIndex={-1}>{title}</h2><button type="button" onClick={close} aria-label="Close dossier"><X size={21} /></button></header>
      <div className="dossier-body">{children}</div>
    </dialog>
  );
}
