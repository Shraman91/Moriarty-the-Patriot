import { DeskNav } from "./desk-nav";

export function PageShell({ label, title, description, actions, children, wide = false, className = "" }: Readonly<{
  label: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
  className?: string;
}>) {
  return (
    <main className={`interior records-shell ${className}`.trim()} id="main-content" tabIndex={-1}>
      <DeskNav />
      <section className={wide ? "interior-content interior-content--wide" : "interior-content"}>
        <div className="records-heading">
          <div>
            <p className="records-kicker"><span aria-hidden="true" />{label}</p>
            <h1>{title}</h1>
            {description && <p className="records-description">{description}</p>}
          </div>
          {actions && <div className="records-heading-actions">{actions}</div>}
        </div>
        {children}
      </section>
    </main>
  );
}
