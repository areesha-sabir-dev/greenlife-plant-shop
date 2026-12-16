// Small GreenLife-styled notices ("toasts") instead of the browser's alert() pop-up.
// Any page calls toast.success("...") or toast.error("..."); <Toaster /> in App shows them.
const EVENT = "greenlife:toast";

function show(type, text) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { type, text } }));
}

export const toast = {
  success: (text) => show("success", text),
  error: (text) => show("error", text)
};

export function onToast(handler) {
  const listener = (e) => handler(e.detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
