import './App.css';
import { lazy, Suspense } from 'react';
const Modelo = lazy(() => import('./presentation/modelo/Contenido'));
const rutasModelo = ["/legal/terms", "/legal/privacy", "/legal/cookies", "/faq", "/sitemap", "/complaints", "/safety", "/legal/partner-terms", "/legal/advertising", "/legal/refunds", "/contact", "/legal/community", "/legal/listings", "/legal/reservations", "/legal/payments"];
import { ROLES } from './shared/roles';
import PartnerPublico from './presentation/pages/PartnerPublico';
const BecomePartner = lazy(() => import('./presentation/pages/BecomePartner'));
import HomePage from './presentation/pages/HomePage';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import RoomPage from './presentation/pages/RoomPage';
import ContactPage from './presentation/pages/ContacPage';
import FavoritePage from './presentation/pages/FavoritePage';
import Header from './presentation/components/Header';
import Footer from './presentation/components/Footer';
import BackToTop from './presentation/components/BackToTop';
import Error404Page from './presentation/pages/Error404Page';
import { AuthProvider, useAuth } from '@/presentation/contexts/AuthContext';
import { FavoritesProvider } from '@/presentation/contexts/FavoritesContext';
import { ChatProvider } from '@/presentation/contexts/ChatContext';
const ChatWidget = lazy(() => import('./presentation/components/chat/ChatWidget'));
const Asistente = lazy(() => import('./presentation/components/asistente/Asistente'));
const IMSPage = lazy(() => import('./presentation/partner/pages/IMSPage'));
const Error404PageIMS = lazy(() => import('./presentation/partner/pages/Error404PageIMS'));
const PartnerHeader = lazy(() => import('./presentation/partner/components/Header'));
const Dashboard = lazy(() => import('@/presentation/partner/content/DashboardContent'));
const Property = lazy(() => import('@/presentation/partner/content/PropertyContent'));
import Room from '@/presentation/partner/content/RoomContent';
const Promotion = lazy(() => import('@/presentation/partner/content/PromotionContent'));
const Security = lazy(() => import('@/presentation/partner/content/SecurityContent'));
const Support = lazy(() => import('@/presentation/partner/content/SupportContent'));
const EditProperty = lazy(() => import('@/presentation/partner/components/property/EditProperty'));
const EditRoom = lazy(() => import('./presentation/partner/components/room/EditRoom'));
const RoomDetail = lazy(() => import('./presentation/partner/components/room/RoomDetail'));
const CasaPublica = lazy(() => import('./presentation/pages/CasaPublica'));
const PropertyRoomDetail = lazy(() => import('./presentation/partner/components/property/PropertyRoomDetail'));
const ProfilePage = lazy(() => import('./presentation/pages/ProfilePage'));
const EncuentraPage = lazy(() => import('./presentation/pages/EncuentraPage'));
const SolicitudPage = lazy(() => import('./presentation/pages/SolicitudPage'));
const Compatibles = lazy(() => import('@/presentation/partner/content/EncuentraContent'));
const OfrecerCuarto = lazy(() => import('@/presentation/partner/components/encuentra/OfrecerCuarto'));

const InformationProfile = lazy(() => import('./presentation/components/profile/InformationProfile'));
const SecurityProfile = lazy(() => import('./presentation/components/profile/SecurityProfile'));
const NotificationsProfile = lazy(() => import('./presentation/components/profile/NotificationsProfile'));
const LanguageProfile = lazy(() => import('./presentation/components/profile/LanguageProfile'));
const RequestPartner = lazy(() => import('./presentation/components/profile/RequestPartner'));
const StaffIMS = lazy(() => import('./presentation/components/StaffIMS'));
const AvisoTerminos = lazy(() => import('./presentation/components/AvisoTerminos'));
const HelpCenter = lazy(() => import('./presentation/components/profile/HelpCenter'));


function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Mantener el borrador y los archivos locales mientras se valida la nueva sesión.
  if (loading && !/^\/ascendPartner\/?$/.test(location.pathname)) return null;

  const rolId = user?.rol_id;
  const path = location.pathname;

  // el header se oculta solo dentro del panel IMS del partner
  const showHeaderFooter = !user || (rolId && [1, 2, 3, ROLES.INSPECTOR].includes(rolId));

  const hideHeaderFooterInIMS = [ROLES.PARTNER, ROLES.ADMINISTRADOR, ROLES.INSPECTOR].includes(rolId) && path.startsWith('/IMS');

  const displayHeaderFooter = showHeaderFooter && !hideHeaderFooterInIMS;

  // al panel IMS solo entra el partner
  const canAccessIMS = rolId === ROLES.PARTNER;

  return (
    <>
      {displayHeaderFooter && <Header />}
      {/* el panel y el perfil se bajan al entrar, no en la portada */}
      <Suspense fallback={<p role="status" className="p-8 text-center">Cargando página…</p>}>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/partner/:uuid" element={<PartnerPublico />} />
        <Route path="/casa/:id" element={<CasaPublica />} />
        <Route path="/room/*" element={<RoomPage />} />
        <Route path="/help" element={<main className="mx-auto max-w-3xl p-6"><HelpCenter /></main>} />
        <Route path="/nosotros" element={<ContactPage />} />
        {rutasModelo.map(ruta => <Route key={ruta} path={ruta} element={
          <Suspense fallback={<p role="status">Cargando…</p>}><Modelo key={ruta} ruta={ruta} /></Suspense>
        } />)}
        <Route path="/favorite" element={<FavoritePage />} />
        <Route path="/encuentra-por-mi" element={<EncuentraPage />} />
        <Route path="/encuentra-por-mi/:id" element={<SolicitudPage />} />

        <Route path="/profile" element={<ProfilePage />}>
          <Route index element={<Navigate to="information" replace />} />
          <Route path="information" element={<InformationProfile />} />
          <Route path="security" element={<SecurityProfile />} />
          <Route path="notifications" element={<NotificationsProfile />} />
          <Route path="language" element={<LanguageProfile />} />
          <Route path="request-partner" element={user ? <RequestPartner /> : <Navigate to="/ascendPartner" replace />} />
          <Route path="help-center" element={<HelpCenter />} />
          {rolId === ROLES.INSPECTOR && <Route path="inspecciones" element={<Navigate to="/IMS/inspector/pendientes" replace />} />}
          {rolId === ROLES.ADMINISTRADOR && <Route path="partner-requests" element={<Navigate to="/IMS/admin/solicitudes" replace />} />}
        </Route>

        <Route
          path="/ascendPartner"
          element={<BecomePartner />}
        />


        {rolId === ROLES.ADMINISTRADOR && <>
          <Route path="/IMS" element={<Navigate to="/IMS/admin" replace />} />
          <Route path="/IMS/admin/*" element={<StaffIMS esAdmin />} />
        </>}
        {rolId === ROLES.INSPECTOR && <>
          <Route path="/IMS" element={<Navigate to="/IMS/inspector" replace />} />
          <Route path="/IMS/inspector/*" element={<StaffIMS esAdmin={false} />} />
        </>}
        {canAccessIMS ? (
          <Route element={<div className="ims-layout"><PartnerHeader /><Outlet /></div>}>
            <Route path="/IMS" element={<IMSPage />} />
            <Route path="/IMS/dashboard" element={<Dashboard />} />
            <Route path="/IMS/property" element={<Property />} />
            <Route path="/IMS/property/editar-propiedad/:id" element={<EditProperty />} />
            <Route path="/IMS/room/editar-cuarto/:id" element={<EditRoom />} />
            <Route path='/IMS/room/:id' element={<RoomDetail />} ></Route>
            <Route path='/IMS/property/:id' element={<PropertyRoomDetail />} ></Route>
            <Route path='/IMS/property/uuid/:uuid' element={<PropertyRoomDetail />} />
            <Route path="/IMS/room" element={<Room />} />
            <Route path="/IMS/encuentra" element={<Compatibles />} />
            <Route path="/IMS/encuentra/:id" element={<OfrecerCuarto />} />
            <Route path="/IMS/promotion" element={<Promotion />} />
            <Route path="/IMS/security" element={<Security />} />
            <Route path="/IMS/support" element={<Support />} />
            <Route path="/IMS/*" element={<Error404PageIMS />} />
          </Route>
        ) : (
          <Route path="/IMS/*" element={<Navigate to="/home" replace />} />
        )}

        {/* Ruta catch-all general para otras rutas */}
        <Route path="*" element={<Error404Page />} />
      </Routes>
      </Suspense>
      {displayHeaderFooter && <Footer className="mt-auto" />}
      {displayHeaderFooter && <BackToTop key={path} />}
      <Suspense fallback={null}><ChatWidget ocultarBoton={hideHeaderFooterInIMS} />{user && <AvisoTerminos />}</Suspense>
      <Suspense fallback={null}><Asistente enPanel={hideHeaderFooterInIMS} /></Suspense>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <ChatProvider>
          <AppContent />
        </ChatProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
