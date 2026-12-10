export default function AdvancementToast({ toast }) {
  if (!toast) return null;

  return (
    <div
      className="mc-advancement-toast"
      role="status"
      aria-live="polite"
      key={toast.id}
    >
      <div className="mc-toast-icon" aria-hidden="true">
        <span>{toast.icon || '✦'}</span>
      </div>
      <div className="mc-toast-body">
        <div className="mc-toast-kicker">Advancement Made!</div>
        <div className="mc-toast-title">{toast.title}</div>
      </div>
    </div>
  );
}
