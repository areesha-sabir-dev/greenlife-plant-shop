import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-text">
          © {new Date().getFullYear()} GreenLife 🌱 | All Rights Reserved
        </p>

        <div className="footer-links">
          <Link to="/home">Home</Link>
          <Link to="/plant">Plants</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
