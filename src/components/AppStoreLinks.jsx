export default function AppStoreLinks({ compact = false }) {
  const linkClass = compact
    ? 'inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white/60 px-3 text-sm font-medium text-slate-700 hover:bg-white'
    : 'flex min-h-16 items-center gap-4 rounded-xl bg-[#10213b] px-5 text-lg font-semibold text-white transition hover:bg-[#203a5d]';
  const iconClass = compact ? 'h-4 w-4 shrink-0' : 'h-7 w-7 shrink-0';

  return (
    <div className={compact ? "flex flex-wrap gap-2" : "grid gap-3"} role="group" aria-label="Lojas de aplicativos">
      <a href="https://play.google.com/store/apps/details?id=com.restitua.app" target="_blank" rel="noopener noreferrer" className={linkClass}>
        <svg aria-hidden="true" viewBox="0 0 48 48" className={iconClass}>
          <path fill="#38bdf8" d="M5 3a3 3 0 0 0-1 2v38a3 3 0 0 0 1 2l21-21z" />
          <path fill="#22c55e" d="M5 3c1-.8 2-.8 3.5 0l24 14-6.5 7z" />
          <path fill="#facc15" d="m32.5 17 10 5.6a1.6 1.6 0 0 1 0 2.8l-10 5.6-6.5-7z" />
          <path fill="#f43f46" d="m5 45 21-21 6.5 7-24 14c-1.5.8-2.5.8-3.5 0z" />
        </svg>
        Google Play
      </a>
      <a href="https://apps.apple.com/br/app/restitua/id6761657331" target="_blank" rel="noopener noreferrer" className={linkClass}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={iconClass}>
          <path d="M17.1 12.3c0-2 1.6-3 1.7-3.1-1-1.5-2.6-1.7-3.2-1.7-1.4-.2-2.7.9-3.4.9-.7 0-1.8-.9-3-.8-1.5 0-2.9.9-3.7 2.3-1.6 2.8-.4 6.9 1.1 9.1.8 1.1 1.6 2.2 2.8 2.1 1.1 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2-1.1 2.8-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.3-.9-2.3-4.2zM14.8 6.1c.7-.9 1.2-2 1.1-3.2-1.1.1-2.3.7-3.1 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.4-.6 3.1-1.5z" />
        </svg>
        App Store
      </a>
    </div>
  );
}
