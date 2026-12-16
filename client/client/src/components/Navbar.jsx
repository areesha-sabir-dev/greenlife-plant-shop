import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import api, {
  clearSession,
  getUser,
  onCartCount,
  onUnreadCount,
  onReplyCount,
  refreshUser
} from "../api";

function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [user, setUser] = useState(getUser);
  const [cartCount, setCartCount] = useState(0);
  const [unread, setUnread] = useState(0);
  const [newReplies, setNewReplies] = useState(0);
  // Phones: the links sit behind the ☰ button.
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the menu when a link opens another page.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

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

  // "Plant Details" lists every plant (/details); it also stays highlighted
  // while one plant's own page (/plant/:id) is open.
  const viewingId = pathname.match(/^\/plant\/([^/]+)$/)?.[1];

  // Something waiting (cart items, new replies, unread messages): a dot on the ☰ button.
  const hasNews = cartCount + newReplies + (isAdmin ? unread : 0) > 0;

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <h2 className="logo">🌿 GreenLife</h2>

      <button
        type="button"
        className={`menu-toggle${menuOpen ? " open" : ""}`}
        aria-expanded={menuOpen}
        aria-controls="nav-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className="menu-bar" />
        <span className="menu-bar" />
        <span className="menu-bar" />
        {hasNews && !menuOpen && <span className="menu-dot" />}
      </button>

      <div id="nav-menu" className={`nav-menu${menuOpen ? " open" : ""}`}>
        <ul className="nav-links">
          <li><NavLink to="/home">Home</NavLink></li>
          <li><NavLink to="/about">About</NavLink></li>
          <li><NavLink to="/plant" end>Plants</NavLink></li>
          <li>
            <NavLink to="/details" className={({ isActive }) => (isActive || viewingId ? "active" : "")}>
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
      </div>
    </nav>
  );
}

export default Navbar;
