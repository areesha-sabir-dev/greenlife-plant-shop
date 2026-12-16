import { useEffect, useRef, useState } from "react";
import { onToast } from "../toast";

// How long each kind of notice stays on screen (errors a little longer, so they can be read).
const DURATION = { success: 3500, error: 5500 };

// Shows the notices sent with toast.success / toast.error: top right on wide screens,
// at the bottom on phones. Each one closes by itself or with its × button.
function Toaster() {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Map());

  const dismiss = (id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const allTimers = timers.current;
    const stop = onToast(({ type, text }) => {
      const id = ++nextId.current;
      // At most 3 on screen; the oldest goes first.
      setToasts((list) => [...list.slice(-2), { id, type, text }]);
      allTimers.set(id, setTimeout(() => dismiss(id), DURATION[type] || DURATION.success));
    });
    return () => {
      stop();
      allTimers.forEach(clearTimeout);
      allTimers.clear();
    };
  }, []);

  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} role={t.type === "error" ? "alert" : "status"}>
          <span className="toast-icon" aria-hidden="true">
            {t.type === "error" ? "!" : "✓"}
          </span>
          <p>{t.text}</p>
          <button type="button" className="toast-close" aria-label="Close" onClick={() => dismiss(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default Toaster;
