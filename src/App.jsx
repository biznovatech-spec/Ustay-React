import './App.css';
import { lazy, Suspense } from 'react';
const Modelo = import.meta.env.DEV ? lazy(() => import('./presentation/modelo/Contenido')) : null;
const rutasModelo = ["/legal/terms", "/legal/privacy", "/legal/cookies", "/faq", "/sitemap", "/complaints", "/safety", "/legal/partner-terms", "/legal/advertising", "/legal/refunds", "/contact", "/legal/community", "/legal/listings", "/legal/reservations", "/legal/payments"];
import { ROLES } from './shared/roles';
import HomePage from './presentation/pages/HomePage';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import RoomPage from './presentation/pages/RoomPage';
import ContactPage from './presentation/pages/ContacPage';
import FavoritePage from './presentation/pages/FavoritePage';
import Header from './presentation/components/Header';
import Footer from './presentation/components/Footer';
import Error404Page from './presentation/pages/Error404Page';
import { AuthProvider, useAuth } from '@/presentation/contexts/AuthContext';
import { FavoritesProvider } from '@/presentation/contexts/FavoritesContext';
import IMSPage from './presentation/partner/pages/IMSPage';
import Error404PageIMS from './presentation/partner/pages/Error404PageIMS';
import PartnerHeader from './presentation/partner/components/Header';
import PartnerNavbar from './presentation/partner/components/Navbar';
import Dashboard from '@/presentation/partner/content/DashboardContent'
import Property from '@/presentation/partner/content/PropertyContent'
import Room from '@/presentation/partner/content/RoomContent'
import Promotion from '@/presentation/partner/content/PromotionContent'
import Security from '@/presentation/partner/content/SecurityContent'
import Support from '@/presentation/partner/content/SupportContent'
import EditProperty from '@/presentation/partner/components/property/EditProperty';
import EditRoom from './presentation/partner/components/room/EditRoom';
import RoomDetail from './presentation/partner/components/room/RoomDetail';
import PropertyRoomDetail from './presentation/partner/components/property/PropertyRoomDetail';
import ProfilePage from './presentation/pages/ProfilePage';

import InformationProfile from './presentation/components/profile/InformationProfile';
import SecurityProfile from './presentation/components/profile/SecurityProfile';
import NotificationsProfile from './presentation/components/profile/NotificationsProfile';
import LanguageProfile from './presentation/components/profile/LanguageProfile';
import RequestPartner from './presentation/components/profile/RequestPartner';
import Inspecciones from './presentation/components/profile/Inspecciones';
import PartnerRequests from './presentation/components/profile/PartnerRequests';
import HelpCenter from './presentation/components/profile/HelpCenter';


function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null; // o spinner de carga

  const rolId = user?.rol_id;
  const path = location.pathname;

  // el header se oculta solo dentro del panel IMS del partner
  const showHeaderFooter = !user || (rolId && [1, 2, 3, ROLES.INSPECTOR].includes(rolId));

  const hideHeaderFooterInIMS = rolId === ROLES.PARTNER && path.startsWith('/IMS');

  const displayHeaderFooter = showHeaderFooter && !hideHeaderFooterInIMS;

  // al panel IMS solo entra el partner
  const canAccessIMS = rolId === ROLES.PARTNER;

  return (
    <>
      {displayHeaderFooter && <Header />}
      {rolId === ROLES.PARTNER && path.startsWith('/IMS') && <PartnerHeader />}
      {rolId === ROLES.PARTNER && path.startsWith('/IMS') && <PartnerNavbar />}
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/room/*" element={<RoomPage />} />
        <Route path="/help" element={<main className="mx-auto max-w-3xl p-6"><HelpCenter /></main>} />
        <Route path={import.meta.env.DEV ? "/nosotros" : "/contact"} element={<ContactPage />} />
        {import.meta.env.DEV && rutasModelo.map(ruta => <Route key={ruta} path={ruta} element={
          <Suspense fallback={<p role="status">Cargando…</p>}><Modelo key={ruta} ruta={ruta} /></Suspense>
        } />)}
        <Route path="/favorite" element={<FavoritePage />} />

        <Route path="/profile" element={<ProfilePage />}>
          <Route index element={<Navigate to="information" replace />} />
          <Route path="information" element={<InformationProfile />} />
          <Route path="security" element={<SecurityProfile />} />
          <Route path="notifications" element={<NotificationsProfile />} />
          <Route path="language" element={<LanguageProfile />} />
          <Route path="request-partner" element={<RequestPartner />} />
          <Route path="help-center" element={<HelpCenter />} />
          {rolId === ROLES.INSPECTOR && <Route path="inspecciones" element={<Inspecciones />} />}
          {rolId === ROLES.ADMINISTRADOR && (
            <Route path="partner-requests" element={<PartnerRequests />} />
          )}
        </Route>

        <Route
          path="/ascendPartner"
          element={<Navigate to="/profile/request-partner" replace />}
        />


        {canAccessIMS ? (
          <>
            <Route path="/IMS" element={<IMSPage />} />
            <Route path="/IMS/dashboard" element={<Dashboard />} />
            <Route path="/IMS/property" element={<Property />} />
            <Route path="/IMS/property/editar-propiedad/:id" element={<EditProperty />} />
            <Route path="/IMS/room/editar-cuarto/:id" element={<EditRoom />} />
            <Route path='/IMS/room/:id' element={<RoomDetail />} ></Route>
            <Route path='/IMS/property/:id' element={<PropertyRoomDetail />} ></Route>
            <Route path='/IMS/property/uuid/:uuid' element={<PropertyRoomDetail />} />
            <Route path="/IMS/room" element={<Room />} />
            <Route path="/IMS/promotion" element={<Promotion />} />
            <Route path="/IMS/security" element={<Security />} />
            <Route path="/IMS/support" element={<Support />} />
            <Route path="/IMS/*" element={<Error404PageIMS />} />
          </>
        ) : (
          <Route path="/IMS/*" element={<Navigate to="/home" replace />} />
        )}

        {/* Ruta catch-all general para otras rutas */}
        <Route path="*" element={<Error404Page />} />
      </Routes>
      {displayHeaderFooter && <Footer className="mt-auto" />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <AppContent />
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
