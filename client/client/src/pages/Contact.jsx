import { useEffect, useRef, useState } from "react";
import api, { emitReplyCount, errorMessage, getUser } from "../api";

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });

function Contact() {
  const user = getUser();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  // Replies that were new when this visit began; they stay labelled "New reply"
  // even after being marked as seen on the server.
  const [freshIds, setFreshIds] = useState(() => new Set());

  const loadHistory = () =>
    api
      .get("/contact/mine")
      .then((res) => {
        const msgs = res.data.messages;
        setHistory(msgs);
        const unseen = msgs.filter((m) => m.reply && !m.replySeen).map((m) => m._id);
        if (unseen.length) setFreshIds((prev) => new Set([...prev, ...unseen]));
      })
      .catch(() => {});

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New replies count as seen only once "Your Messages" is actually on screen
  // (this form also appears at the bottom of the Home page).
  const historyRef = useRef(null);
  const hasUnseen = history.some((m) => m.reply && !m.replySeen);
  useEffect(() => {
    const el = historyRef.current;
    if (!el || !hasUnseen) return;
    const markSeen = () =>
      api
        .post("/contact/mine/seen")
        .then(() => {
          emitReplyCount(0);
          setHistory((h) => h.map((m) => (m.reply ? { ...m, replySeen: true } : m)));
        })
        .catch(() => {});
    if (!("IntersectionObserver" in window)) {
      markSeen();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          markSeen();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasUnseen]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill all fields");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await api.post("/contact", { name, email, message });
      setSent(res.data.message);
      setMessage("");
      loadHistory();
    } catch (err) {
      setError(errorMessage(err, "Failed to send message"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="contact-page">
      <div className="contact-container">
        <h1 className="contact-heading">Contact Us</h1>

        <form className="contact-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your Name"
            className="contact-input"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
          />

          <input
            type="email"
            placeholder="Your Email"
            className="contact-input"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
          />

          <textarea
            placeholder="Your Message"
            className="contact-textarea"
            value={message}
            maxLength={5000}
            onChange={(e) => {
              setMessage(e.target.value);
              setSent("");
              setError("");
            }}
          ></textarea>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="contact-btn" disabled={busy}>
            {busy ? "Sending..." : "Send Message"}
          </button>
          {sent && <p className="contact-sent">{sent}</p>}
        </form>
      </div>

      {history.length > 0 && (
        <section ref={historyRef} className="contact-history" aria-labelledby="my-messages-heading">
          <h2 id="my-messages-heading">Your Messages</h2>
          <ul>
            {history.map((m) => (
              <li key={m._id} className="history-item">
                <div className="history-head">
                  <time dateTime={m.createdAt}>{formatDate(m.createdAt)}</time>
                  {m.reply ? (
                    <span className="history-status replied">
                      {freshIds.has(m._id) ? "New reply" : "Replied"}
                    </span>
                  ) : (
                    <span className="history-status">Waiting for reply</span>
                  )}
                </div>
                <p className="history-text">{m.message}</p>
                {m.reply && (
                  <div className="history-reply">
                    <div className="history-reply-head">
                      <span>GreenLife replied</span>
                      <time dateTime={m.repliedAt}>{formatDate(m.repliedAt)}</time>
                    </div>
                    <p>{m.reply}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default Contact;
