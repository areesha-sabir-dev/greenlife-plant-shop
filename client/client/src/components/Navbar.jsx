import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import api, {
  clearSession,
  getUser,
  onCartCount,
  onUnreadCount,
  onReplyCount,
  refreshUser,
  LAST_PLANT_KEY
} from "../api";

function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [user, setUser] = useState(getUser);
  const [cartCount, setCartCount] = useState(0);
  const [unread, setUnread] = useState(0);
  const [newReplies, setNewReplies] = useState(0);

  // Load the count once, then keep it updated as the cart changes on any page.
  useEffect(() => {
    const stop = onCartCount(setCartCount);
    api.get("/cart").catch(() => {});
    return stop;
  }, []);

  // Refresh the user (picks up admin rights granted after login).
  useEffect(() => {
    refreshUser().then(setUser).catch(() => {});
  }, []);

  // New replies to this user's Contact messages (cleared on the Contact page).
  useEffect(() => {
    const stop = onReplyCount(setNewReplies);
    api
      .get("/contact/mine")
      .then((res) => setNewReplies(res.data.newReplies))
      .catch(() => {});
    return stop;
  }, []);

  // Admins: unread Contact messages, kept updated by the Messages page.
  const isAdmin = Boolean(user?.isAdmin);
  useEffect(() => {
    if (!isAdmin) return;
    const stop = onUnreadCount(setUnread);
    api
      .get("/admin/messages")
      .then((res) => setUnread(res.data.unread))
      .catch(() => {});
    return stop;
  }, [isAdmin]);

  // Remember the plant being viewed, so "Plant Details" can reopen it later.
  const viewingId = pathname.match(/^\/plant\/([^/]+)$/)?.[1];
  useEffect(() => {
    if (viewingId) localStorage.setItem(LAST_PLANT_KEY, viewingId);
  }, [viewingId]);
  const lastPlantId = viewingId || localStorage.getItem(LAST_PLANT_KEY);
  // No plant viewed yet: /details opens the first plant.
  const detailsTo = lastPlantId ? `/plant/${lastPlantId}` : "/details";

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <h2 className="logo">🌿 GreenLife</h2>

      <ul className="nav-links">
        <li><NavLink to="/home">Home</NavLink></li>
        <li><NavLink to="/about">About</NavLink></li>
        <li><NavLink to="/plant" end>Plants</NavLink></li>
        <li>
          <NavLink to={detailsTo} className={() => (viewingId ? "active" : "")}>
            Plant Details
          </NavLink>
        </li>
        <li>
          <NavLink to="/cart" aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
            Cart
            {cartCount > 0 && <span className="nav-badge">{cartCount > 99 ? "99+" : cartCount}</span>}
          </NavLink>
        </li>
        <li><NavLink to="/checkout">Checkout</NavLink></li>
        <li>
          <NavLink
            to="/contact"
            aria-label={newReplies ? `Contact, ${newReplies} new ${newReplies === 1 ? "reply" : "replies"}` : undefined}
          >
            Contact
            {newReplies > 0 && <span className="nav-badge">{newReplies}</span>}
          </NavLink>
        </li>
        {isAdmin && (
          <li>
            <NavLink to="/admin/messages" aria-label={`Messages, ${unread} unread`}>
              Messages
              {unread > 0 && <span className="nav-badge">{unread > 99 ? "99+" : unread}</span>}
            </NavLink>
          </li>
        )}
      </ul>

      <div className="auth-links">
        {user && <span className="nav-user">Hi, {user.name}</span>}
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
