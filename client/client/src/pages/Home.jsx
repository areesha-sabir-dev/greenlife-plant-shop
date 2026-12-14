import React from "react";
import About from "./About";
import Contact from "./Contact";

function Home() {
  return (
    <div>
      <div>
      <div className="home-page">
        <h1 className="home-heading">Welcome to Our Website!</h1>
        <p className="home-text">
          This is the Home page. Explore our products, learn more About us, or Contact us for more information.
        </p>
        <p className="home-text">
          Enjoy browsing and happy shopping! 
        </p>
      </div>
      <About />
    </div>
      <Contact/>
    </div>
  );
}

export default Home;
