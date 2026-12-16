import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api, { emitUnreadCount, errorMessage, getUser, refreshUser } from "../api";
import { toast } from "../toast";

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });

// Admin-only list of messages sent from the Contact page.
function AdminMessages() {
  // The saved user may be out of date (e.g. made admin after logging in),
  // so ask the server before deciding. null = still checking.
  const [isAdmin, setIsAdmin] = useState(getUser()?.isAdmin ? true : null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "unread"
  const [busyId, setBusyId] = useState(null);
  const [drafts, setDrafts] = useState({}); // message id -> reply being typed
  const [editing, setEditing] = useState({}); // message id -> editing an existing reply

  useEffect(() => {
    if (isAdmin !== null) return;
    refreshUser()
      .then((u) => setIsAdmin(Boolean(u?.isAdmin)))
      .catch(() => setIsAdmin(false));
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    api
      .get("/admin/messages")
      .then((res) => {
        setMessages(res.data.messages);
        emitUnreadCount(res.data.unread);
      })
      .catch((err) => setError(errorMessage(err, "Failed to load messages")))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  // The server also refuses non-admins; this just keeps them off the page.
  if (isAdmin === null) return <p className="status-text">Loading...</p>;
  if (!isAdmin) return <Navigate to="/home" replace />;

  const update = (next) => {
    setMessages(next);
    emitUnreadCount(next.filter((m) => !m.read).length);
  };

  const toggleRead = async (msg) => {
    setBusyId(msg._id);
    try {
      await api.patch(`/admin/messages/${msg._id}`, { read: !msg.read });
      update(messages.map((m) => (m._id === msg._id ? { ...m, read: !msg.read } : m)));
    } catch (err) {
      toast.error(errorMessage(err, "Failed to update message"));
    } finally {
      setBusyId(null);
    }
  };

  const sendReply = async (msg) => {
    const text = (drafts[msg._id] || "").trim();
    if (!text) return toast.error("Please write a reply");
    setBusyId(msg._id);
    try {
      const res = await api.post(`/admin/messages/${msg._id}/reply`, { text });
      update(messages.map((m) => (m._id === msg._id ? { ...m, ...res.data } : m)));
      setDrafts((d) => ({ ...d, [msg._id]: "" }));
      setEditing((e) => ({ ...e, [msg._id]: false }));
      toast.success(`Reply sent to ${msg.name}`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to send reply"));
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (msg) => {
    setDrafts((d) => ({ ...d, [msg._id]: msg.reply }));
    setEditing((e) => ({ ...e, [msg._id]: true }));
  };

  const cancelEdit = (msg) => setEditing((e) => ({ ...e, [msg._id]: false }));

  const remove = async (msg) => {
    if (!window.confirm(`Delete the message from ${msg.name}? This can't be undone.`)) return;
    setBusyId(msg._id);
    try {
      await api.delete(`/admin/messages/${msg._id}`);
      update(messages.filter((m) => m._id !== msg._id));
      toast.success("Message deleted");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete message"));
    } finally {
      setBusyId(null);
    }
  };

  const unread = messages.filter((m) => !m.read).length;
  const shown = filter === "unread" ? messages.filter((m) => !m.read) : messages;

  return (
    <div className="messages-page">
      <h1 className="messages-title">Messages</h1>

      <div className="messages-toolbar">
        <div className="messages-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={filter === "all"}
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All ({messages.length})
          </button>
          <button
            role="tab"
            aria-selected={filter === "unread"}
            className={filter === "unread" ? "active" : ""}
            onClick={() => setFilter("unread")}
          >
            Unread ({unread})
          </button>
        </div>
      </div>

      {loading ? (
        <p className="status-text">Loading messages...</p>
      ) : error ? (
        <p className="status-text">{error}</p>
      ) : shown.length === 0 ? (
        <p className="status-text">
          {filter === "unread" ? "No unread messages." : "No messages yet."}
        </p>
      ) : (
        <ul className="messages-list">
          {shown.map((msg) => (
            <li key={msg._id} className={`message-card${msg.read ? "" : " unread"}`}>
              <div className="message-head">
                <div>
                  <span className="message-name">{msg.name}</span>
                  {!msg.read && <span className="message-new">New</span>}
                  {msg.reply && <span className="message-replied">Replied</span>}
                  <a className="message-email" href={`mailto:${msg.email}`}>
                    {msg.email}
                  </a>
                </div>
                <time className="message-date" dateTime={msg.createdAt}>
                  {formatDate(msg.createdAt)}
                </time>
              </div>

              <p className="message-text">{msg.message}</p>

              {msg.reply && !editing[msg._id] ? (
                <div className="message-reply">
                  <div className="message-reply-head">
                    <span>Your reply</span>
                    <time dateTime={msg.repliedAt}>{formatDate(msg.repliedAt)}</time>
                  </div>
                  <p>{msg.reply}</p>
                </div>
              ) : (
                <form
                  className="reply-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendReply(msg);
                  }}
                >
                  <textarea
                    className="reply-input"
                    placeholder={`Write a reply to ${msg.name}...`}
                    aria-label={`Reply to ${msg.name}`}
                    maxLength={5000}
                    value={drafts[msg._id] || ""}
                    onChange={(e) => setDrafts((d) => ({ ...d, [msg._id]: e.target.value }))}
                  />
                  <div className="reply-form-actions">
                    {editing[msg._id] && (
                      <button type="button" className="message-btn" onClick={() => cancelEdit(msg)}>
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="message-btn primary"
                      disabled={busyId === msg._id || !(drafts[msg._id] || "").trim()}
                    >
                      {busyId === msg._id ? "Sending..." : editing[msg._id] ? "Save reply" : "Send reply"}
                    </button>
                  </div>
                </form>
              )}

              <div className="message-actions">
                {msg.reply && !editing[msg._id] && (
                  <button className="message-btn" onClick={() => startEdit(msg)}>
                    Edit reply
                  </button>
                )}
                <button className="message-btn" disabled={busyId === msg._id} onClick={() => toggleRead(msg)}>
                  {msg.read ? "Mark as unread" : "Mark as read"}
                </button>
                <a className="message-btn" href={`mailto:${msg.email}?subject=${encodeURIComponent("Re: your message to GreenLife")}`}>
                  Reply by email
                </a>
                <button className="message-btn danger" disabled={busyId === msg._id} onClick={() => remove(msg)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AdminMessages;
