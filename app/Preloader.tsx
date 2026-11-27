export function Preloader({ label = "Loading" }: { label?: string }) {
  return (
    <main className="preloader" aria-busy="true" aria-live="polite">
      <span className="preloader-mark" aria-hidden="true" />
      <span className="preloader-label">{label}</span>
    </main>
  );
}
