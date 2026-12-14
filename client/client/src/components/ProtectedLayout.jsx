import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

function ProtectedLayout() {
  return (
    <>
      <Navbar />        
      <Outlet />        
      <Footer />
    </>
  );
}

export default ProtectedLayout;
