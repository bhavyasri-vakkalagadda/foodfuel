import React, { useEffect } from 'react';
import './App.css';
import Header from './component/Header.jsx';
import Footer from './component/Footer.jsx';
import Toast from './component/Toast.jsx';
import BagDrawer from './component/BagDrawer.jsx';
import CornerDrawer from './component/CornerDrawer.jsx';
import DishModal from './component/DishModal.jsx';
import FlyToCartLayer from './component/FlyToCartLayer.jsx';
import { RequireAuth, RequireAdmin, GuestOnly } from './component/RouteGuards.jsx';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './Pages/Home.jsx';
import About from './Pages/About.jsx';
import Contact from './Pages/Contact.jsx';
import Menu from './Pages/Menu.jsx';
import Franchise from './Pages/Franchise.jsx';
import Cart from './Pages/Cart.jsx';
import Wishlist from './Pages/Wishlist.jsx';
import Checkout from './Pages/Checkout.jsx';
import Auth from './Pages/Auth.jsx';
import Orders from './Pages/Orders.jsx';
import Admin from './Pages/Admin.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function App() {
  return (
    <div className="site-shell">
      <ScrollToTop />
      <Header />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/home" element={<Navigate to="/Home" replace />} />
          <Route path="/About" element={<About />} />
          <Route path="/about" element={<Navigate to="/About" replace />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/contact" element={<Navigate to="/Contact" replace />} />
          <Route path="/Menu" element={<Menu />} />
          <Route path="/menu" element={<Navigate to="/Menu" replace />} />
          <Route path="/Franchise" element={<Franchise />} />
          <Route path="/franchise" element={<Navigate to="/Franchise" replace />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/Wishlist" element={<Navigate to="/wishlist" replace />} />
          <Route
            path="/Cart"
            element={
              <RequireAuth>
                <Cart />
              </RequireAuth>
            }
          />
          <Route path="/cart" element={<Navigate to="/Cart" replace />} />
          <Route
            path="/Checkout"
            element={
              <RequireAuth>
                <Checkout />
              </RequireAuth>
            }
          />
          <Route path="/checkout" element={<Navigate to="/Checkout" replace />} />
          <Route
            path="/Orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />
          <Route path="/orders" element={<Navigate to="/Orders" replace />} />
          <Route
            path="/Auth"
            element={
              <GuestOnly>
                <Auth />
              </GuestOnly>
            }
          />
          <Route path="/auth" element={<Navigate to="/Auth" replace />} />
          <Route path="/login" element={<Navigate to="/Auth" replace />} />
          <Route path="/signup" element={<Navigate to="/Auth" replace />} />
          <Route
            path="/Admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
          <Route path="/admin" element={<Navigate to="/Admin" replace />} />
          <Route path="*" element={<Navigate to="/Home" replace />} />
        </Routes>
      </main>

      <Footer />
      <BagDrawer />
      <CornerDrawer />
      <DishModal />
      <FlyToCartLayer />
      <Toast />
    </div>
  );
}

export default App;
