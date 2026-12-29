import PaginaCargando from '@/presentation/components/common/PaginaCargando';
import './App.css';
import { lazy, Suspense, useEffect } from 'react';
const Modelo = lazy(() => import('./presentation/modelo/Contenido'));
const rutasModelo = ["/legal/terms", "/legal/privacy", "/legal/cookies", "/faq", "/sitemap", "/complaints", "/safety", "/legal/partner-terms", "/legal/advertising", "/legal/refunds", "/contact", "/legal/community", "/legal/listings", "/legal/reservations", "/legal/payments"];
import { ROLES } from './shared/roles';
import { tituloDe } from './shared/titulos';
import { useTitulo } from '@/presentation/hooks/useTitulo';
import { useTranslation } from 'react-i18next';
import { panelListo } from '@/i18n/panel';
// las paginas que mas se abren despues de la primera: se adelantan cuando el navegador descansa
const traerPortada = () => import('./presentation/pages/HomePage');
const traerCuartos = () => import('./presentation/pages/RoomPage');
const PartnerPublico = lazy(() => import('./presentation/pages/PartnerPublico'));
const BecomePartner = lazy(() => import('./presentation/pages/BecomePartner'));
const HomePage = lazy(traerPortada);
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
const RoomPage = lazy(traerCuartos);
const FavoritePage = lazy(() => import('./presentation/pages/FavoritePage'));
import Header from './presentation/components/Header';
import Footer from './presentation/components/Footer';
import BackToTop from './presentation/components/BackToTop';
const Error404Page = lazy(() => import('./presentation/pages/Error404Page'));
import { AuthProvider, useAuth } from '@/presentation/contexts/AuthContext';
import { FavoritesProvider } from '@/presentation/contexts/FavoritesContext';
import { ChatProvider } from '@/presentation/contexts/ChatContext';
const ChatWidget = lazy(() => import('./presentation/components/chat/ChatWidget'));
const Asistente = lazy(() => import('./presentation/components/asistente/Asistente'));
// un panel se pinta cuando ya tiene su codigo y su idioma
const delPanel = (traer) => lazy(() => Promise.all([traer(), panelListo()]).then(([modulo]) => modulo));
const IMSPage = delPanel(() => import('./presentation/partner/pages/IMSPage'));
const Error404PageIMS = delPanel(() => import('./presentation/partner/pages/Error404PageIMS'));
const PartnerHeader = delPanel(() => import('./presentation/partner/components/Header'));
const Dashboard = delPanel(() => import('@/presentation/partner/content/DashboardContent'));
const Property = delPanel(() => import('@/presentation/partner/content/PropertyContent'));
const Room = delPanel(() => import('@/presentation/partner/content/RoomContent'));
const Promotion = delPanel(() => import('@/presentation/partner/content/PromotionContent'));
const Support = delPanel(() => import('@/presentation/partner/content/SupportContent'));
const EditProperty = delPanel(() => import('@/presentation/partner/components/property/EditProperty'));
const EditRoom = delPanel(() => import('./presentation/partner/components/room/EditRoom'));
const RoomDetail = delPanel(() => import('./presentation/partner/components/room/RoomDetail'));
const CasaPublica = lazy(() => import('./presentation/pages/CasaPublica'));
const PropertyRoomDetail = delPanel(() => import('./presentation/partner/components/property/PropertyRoomDetail'));
const ProfilePage = lazy(() => import('./presentation/pages/ProfilePage'));
const EncuentraPage = lazy(() => import('./presentation/pages/EncuentraPage'));
const SolicitudPage = lazy(() => import('./presentation/pages/SolicitudPage'));
const Compatibles = delPanel(() => import('@/presentation/partner/content/EncuentraContent'));
const Premium = delPanel(() => import('@/presentation/partner/content/PremiumContent'));
const OfrecerCuarto = delPanel(() => import('@/presentation/partner/components/encuentra/OfrecerCuarto'));

const InformationProfile = lazy(() => import('./presentation/components/profile/InformationProfile'));
const SecurityProfile = lazy(() => import('./presentation/components/profile/SecurityProfile'));
const NotificationsProfile = lazy(() => import('./presentation/components/profile/NotificationsProfile'));
const LanguageProfile = lazy(() => import('./presentation/components/profile/LanguageProfile'));
const RequestPartner = lazy(() => import('./presentation/components/profile/RequestPartner'));
const StaffIMS = delPanel(() => import('./presentation/components/StaffIMS'));
const AvisoTerminos = lazy(() => import('./presentation/components/AvisoTerminos'));
const Nosotros = lazy(() => import('./presentation/pages/Nosotros'));
const HelpCenter = lazy(() => import('./presentation/components/profile/HelpCenter'));


function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const titulo = tituloDe(location.pathname);
  useTitulo(titulo && t(titulo));

  useEffect(() => {
    if (navigator.connection?.saveData) return;
    const reloj = setTimeout(() => { traerCuartos(); traerPortada(); }, 4000);
    return () => clearTimeout(reloj);
  }, []);

  // los paneles y el perfil esperan a que el servidor confirme quien es. Lo publico se ve igual para
  // todos y no espera: tampoco se pierde lo escrito en la solicitud de partner al validar la sesion
  if (loading && /^\/(IMS|profile)(\/|$)/.test(location.pathname)) return <PaginaCargando />;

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
      <Suspense fallback={<PaginaCargando />}>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/partner/:uuid" element={<PartnerPublico />} />
        <Route path="/casa/:id" element={<CasaPublica />} />
        <Route path="/room/*" element={<RoomPage />} />
        <Route path="/help" element={<HelpCenter pagina />} />
        <Route path="/nosotros" element={<Nosotros />} />
        {rutasModelo.map(ruta => <Route key={ruta} path={ruta} element={
          <Suspense fallback={<PaginaCargando />}><Modelo key={ruta} ruta={ruta} /></Suspense>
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
          <Route path="/IMS/admin/*" element={<StaffIMS key={i18n.resolvedLanguage} esAdmin />} />
        </>}
        {rolId === ROLES.INSPECTOR && <>
          <Route path="/IMS" element={<Navigate to="/IMS/inspector" replace />} />
          <Route path="/IMS/inspector/*" element={<StaffIMS key={i18n.resolvedLanguage} esAdmin={false} />} />
        </>}
        {canAccessIMS ? (
          <Route element={<div className="ims-layout" key={i18n.resolvedLanguage}><PartnerHeader /><Outlet /></div>}>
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
            <Route path="/IMS/premium/*" element={<Premium />} />
            <Route path="/IMS/promotion" element={<Promotion />} />
            {/* SecurityContent, la consulta de antecedentes, espera revision legal: no tiene ruta ni menu */}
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
      <Suspense fallback={null}><ChatWidget />{user && <AvisoTerminos />}</Suspense>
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
