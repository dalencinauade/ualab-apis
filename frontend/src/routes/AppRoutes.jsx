import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts (siempre cargados: envuelven todas las rutas)
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from './ProtectedRoute';

// Páginas públicas (carga diferida: code-splitting)
const Home = lazy(() => import('../pages/public/Home'));
const Catalog = lazy(() => import('../pages/public/Catalog'));
const ProductDetail = lazy(() => import('../pages/public/ProductDetail'));
const Contact = lazy(() => import('../pages/public/Contact'));
const About = lazy(() => import('../pages/public/About'));
const Login = lazy(() => import('../pages/public/Login'));
const ForgotPassword = lazy(() => import('../pages/public/ForgotPassword'));
const ResetPassword = lazy(() => import('../pages/public/ResetPassword'));

// Páginas de administración (carga diferida)
const Dashboard = lazy(() => import('../pages/admin/Dashboard'));
const ProductsAdmin = lazy(() => import('../pages/admin/ProductsAdmin'));
const CategoriesAdmin = lazy(() => import('../pages/admin/CategoriesAdmin'));
const DiscountsAdmin = lazy(() => import('../pages/admin/DiscountsAdmin'));
const InquiriesAdmin = lazy(() => import('../pages/admin/InquiriesAdmin'));
const StoreInfoAdmin = lazy(() => import('../pages/admin/StoreInfoAdmin'));
const UsersAdmin = lazy(() => import('../pages/admin/UsersAdmin'));

// Fallback mientras se resuelve el chunk de la página
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Rutas Públicas para Visitantes */}
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="catalogo" element={<Catalog />} />
          <Route path="productos/:id" element={<ProductDetail />} />
          <Route path="contacto" element={<Contact />} />
          <Route path="nosotros" element={<About />} />
          <Route path="login" element={<Login />} />
          <Route path="olvide-clave" element={<ForgotPassword />} />
          <Route path="restablecer-clave" element={<ResetPassword />} />
          {/* Alias para enlaces de recuperación generados por versiones anteriores */}
          <Route path="reset-password" element={<ResetPassword />} />
        </Route>

        {/* Rutas Privadas del Panel de Administración */}
        <Route
          path="admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="productos" element={<ProductsAdmin />} />
          <Route path="categorias" element={<CategoriesAdmin />} />
          <Route path="descuentos" element={<DiscountsAdmin />} />
          <Route path="consultas" element={<InquiriesAdmin />} />
          <Route path="tienda" element={<StoreInfoAdmin />} />
          <Route path="usuarios" element={<UsersAdmin />} />
        </Route>

        {/* Redirección 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
