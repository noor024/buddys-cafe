
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Menu from "./pages/Menu";
import About from "./pages/About";
import Gallery from "./pages/Gallery";
import Booking from "./pages/Booking";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Assistant from "./pages/Assistant";
import Admin from "./pages/admin";
import Orders from "./pages/Orders";

function NotFound() {
  return (
    <main className="section">
      <div className="container empty-state">
        <h1>404</h1>
        <p>Page not found.</p>
      </div>
    </main>
  );
}

export default function App() {
  const location = useLocation();

  // Admin page par public Navbar aur Footer hide rahenge.
  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <div className="app">
      {!isAdminPage && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/about" element={<About />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin/login"
          element={<Login adminOnly />}
        />
        <Route path="/register" element={<Register />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/orders" element={<Orders />} />

        {/* Admin Dashboard */}
        <Route path="/admin" element={<Admin />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isAdminPage && <Footer />}
    </div>
  );
}
