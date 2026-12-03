import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import About from './pages/About';
import NotFound from './pages/NotFound';
import AdminShell from './components/admin/AdminShell';
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Orders from './pages/admin/Orders';
import OrderDetail from './pages/admin/OrderDetail';
import Customers from './pages/admin/Customers';
import CustomerDetail from './pages/admin/CustomerDetail';
import Products from './pages/admin/Products';
import ProductEdit from './pages/admin/ProductEdit';
import Categories from './pages/admin/Categories';
import Messages from './pages/admin/Messages';
import Settings from './pages/admin/Settings';
import SiteEditor from './pages/admin/SiteEditor';
import Coupons from './pages/admin/Coupons';
import Promotions from './pages/admin/Promotions';
import Banners from './pages/admin/Banners';
import Campaigns from './pages/admin/Campaigns';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/boutique" element={<Shop />} />
        <Route path="/produit/:slug" element={<ProductPage />} />
        <Route path="/panier" element={<Cart />} />
        <Route path="/commande" element={<Checkout />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/a-propos" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<AdminShell />}>
        <Route index element={<Dashboard />} />
        <Route path="commandes" element={<Orders />} />
        <Route path="commandes/:id" element={<OrderDetail />} />
        <Route path="clients" element={<Customers />} />
        <Route path="clients/:id" element={<CustomerDetail />} />
        <Route path="produits" element={<Products />} />
        <Route path="produits/nouveau" element={<ProductEdit key="new" />} />
        <Route path="produits/:id" element={<ProductEdit />} />
        <Route path="categories" element={<Categories />} />
        <Route path="messages" element={<Messages />} />
        <Route path="parametres" element={<Settings />} />
        <Route path="site" element={<SiteEditor />} />
        <Route path="marketing" element={<Navigate to="/admin/marketing/codes" replace />} />
        <Route path="marketing/codes" element={<Coupons />} />
        <Route path="marketing/promotions" element={<Promotions />} />
        <Route path="marketing/bannieres" element={<Banners />} />
        <Route path="marketing/campagnes" element={<Campaigns />} />
      </Route>
    </Routes>
  );
}
