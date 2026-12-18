import { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AssessmentProvider } from './context/AssessmentContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import lazyPage from './lazyPage';
import SeoManager from './seo/SeoManager';
import ScrollManager from './site/ScrollManager';
import { SitePages } from './site/routes';
import LandingPage from './landing/LandingPage';
import { V4_ENABLED } from './v4/config';
import { PLATFORM_ENABLED } from './platform/config';
import { PAY_ENABLED } from './pay/payApi';
import { homeRouteFor } from './utils/homeRoute';

// Every page except the home page is its own chunk, so a visitor to the home page downloads only the home page.
// The public pages are preloaded before the first render (main.jsx), so they never flash blank.
const { CareerXray } = SitePages;
const Landing         = lazyPage(() => import('./pages/Landing'));
const LandingV2       = lazyPage(() => import('./landing/LandingV2'));
const Register        = lazyPage(() => import('./pages/Register'));
const Login           = lazyPage(() => import('./pages/Login'));
const ForgotPassword  = lazyPage(() => import('./pages/ForgotPassword'));
const ResetPassword   = lazyPage(() => import('./pages/ResetPassword'));
const Assessment      = lazyPage(() => import('./pages/Assessment'));
const Results         = lazyPage(() => import('./pages/Results'));
const UserDashboard   = lazyPage(() => import('./pages/UserDashboard'));
const AdminSignIn     = lazyPage(() => import('./admin/AdminSignIn'));
const AdminShell      = lazyPage(() => import('./admin/AdminShell'));
const AdminOverview   = lazyPage(() => import('./admin/Overview'));
const AdminAi         = lazyPage(() => import('./admin/AiUsage'));
const AdminPictures   = lazyPage(() => import('./admin/Doodles'));
const AdminUsers      = lazyPage(() => import('./admin/Users'));
const AdminUserPage   = lazyPage(() => import('./admin/UserDetail'));
const AdminLoop       = lazyPage(() => import('./admin/Loop'));
const AdminPayments   = lazyPage(() => import('./admin/Payments'));
const AdminMentors    = lazyPage(() => import('./admin/Mentors'));
const AdminAdmins     = lazyPage(() => import('./admin/Admins'));
const AdminAudit      = lazyPage(() => import('./admin/Audit'));
const AdminSettings   = lazyPage(() => import('./admin/Settings'));
const PlatformApp     = lazyPage(() => import('./platform/PlatformApp'));
const V4Register      = lazyPage(() => import('./v4/pages/V4Register'));
const V4Dashboard     = lazyPage(() => import('./v4/pages/V4Dashboard'));
const V4Assessment    = lazyPage(() => import('./v4/pages/V4Assessment'));
const V4Results       = lazyPage(() => import('./v4/pages/V4Results'));
const GuardianConsent = lazyPage(() => import('./v4/pages/GuardianConsent'));
const VerifyEmail     = lazyPage(() => import('./v4/pages/VerifyEmail'));
const Unsubscribe     = lazyPage(() => import('./pages/Unsubscribe'));
const PublicPortfolio = lazyPage(() => import('./pages/PublicPortfolio'));
const SchoolHome      = lazyPage(() => import('./v4/pages/SchoolHome'));
const SchoolClass     = lazyPage(() => import('./v4/pages/SchoolClass'));
const SchoolStudent   = lazyPage(() => import('./v4/pages/SchoolStudent'));
const AdminOrgs       = lazyPage(() => import('./v4/pages/AdminOrgs'));

// ── User must be logged in
function RequireUser({ children }) {
  const { isLoggedIn, loading } = useAuth();
  if (loading) return null;
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

// ── Old links to an account page go to the console's
function LegacyAdminUser() { const { id } = useParams(); return <Navigate to={`/admin/users/${id}`} replace />; }

// ── Admin JWT guard
function RequireAdmin({ children }) {
  return localStorage.getItem('im_admin_token')
    ? children
    : <Navigate to="/admin/login" replace />;
}

// ── Redirect already-logged-in users away from auth pages, to their own dashboard (same place a fresh
// login sends them) rather than a hardcoded page that only fits one kind of account.
function GuestOnly({ children }) {
  const { user, isLoggedIn, loading } = useAuth();
  if (loading) return null;
  return isLoggedIn ? <Navigate to={homeRouteFor(user)} replace /> : children;
}

// ── Allow onboarding for logged-in users until profile setup is complete
function RegisterOnly({ children }) {
  const { user, isLoggedIn, loading } = useAuth();
  if (loading) return null;

  if (!isLoggedIn) return children;
  return user?.onboardingCompleted ? <Navigate to={homeRouteFor(user)} replace /> : children;
}

// v4 sign-up: a signed-in user goes to their own dashboard instead
function GuestOnlyV4({ children }) {
  const { user, isLoggedIn, loading } = useAuth();
  if (loading) return null;
  return isLoggedIn ? <Navigate to={homeRouteFor(user)} replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"         element={<LandingPage />} />
      <Route path="/landing-v2" element={<LandingV2 />} />
      <Route path="/classic"  element={<Landing />} />
      <Route path="/career-xray" element={<CareerXray />} />
      <Route path="/faq"         element={<SitePages.Faq />} />
      <Route path="/for-parents" element={<SitePages.Parents />} />
      <Route path="/for-schools" element={<SitePages.Schools />} />
      <Route path="/about"       element={<SitePages.About />} />
      <Route path="/contact"     element={<SitePages.Contact />} />
      <Route path="/privacy"     element={<SitePages.Privacy />} />
      <Route path="/terms"       element={<SitePages.Terms />} />
      <Route path="/guides"      element={<SitePages.Guides />} />
      <Route path="/guides/:slug" element={<SitePages.Guide />} />
      <Route path="/mission-control" element={<Navigate to="/career-xray" replace />} />

      {/* Registration / onboarding */}
      <Route path="/register" element={<RegisterOnly><Register /></RegisterOnly>} />

      {/* Guest-only */}
      <Route path="/login"    element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* User-protected */}
      <Route path="/dashboard"      element={<RequireUser><UserDashboard /></RequireUser>} />
      <Route path="/assessment"     element={<RequireUser><Assessment /></RequireUser>} />
      <Route path="/results"        element={<RequireUser><Results /></RequireUser>} />
      <Route path="/results/:assessmentId" element={<RequireUser><Results /></RequireUser>} />

      {/* v4 assessment: only present when the build sets VITE_V4=on */}
      {PLATFORM_ENABLED && <Route path="/platform/*" element={<PlatformApp />} />}

      {V4_ENABLED && (
        <>
          <Route path="/v4/register"           element={<GuestOnlyV4><V4Register /></GuestOnlyV4>} />
          <Route path="/guardian-consent/:token" element={<GuardianConsent />} />
          <Route path="/verify-email/:token"   element={<VerifyEmail />} />
          <Route path="/v4"                    element={<RequireUser><V4Dashboard /></RequireUser>} />
          <Route path="/v4/test"               element={<RequireUser><V4Assessment /></RequireUser>} />
          <Route path="/v4/results/:id"        element={<RequireUser><V4Results /></RequireUser>} />
          <Route path="/v4/school"                          element={<RequireUser><SchoolHome /></RequireUser>} />
          <Route path="/v4/school/:cohortId"                element={<RequireUser><SchoolClass /></RequireUser>} />
          <Route path="/v4/school/:cohortId/student/:studentId" element={<RequireUser><SchoolStudent /></RequireUser>} />
          <Route path="/admin/orgs"                         element={<RequireAdmin><AdminOrgs /></RequireAdmin>} />
        </>
      )}

      {/* Admin */}
      <Route path="/unsubscribe"    element={<Unsubscribe />} />
      <Route path="/p/:token"       element={<PublicPortfolio />} />
      {PAY_ENABLED && <Route path="/pricing" element={<SitePages.Pricing />} />}
      <Route path="/admin/login"    element={<AdminSignIn />} />
      <Route path="/admin/user/:id" element={<LegacyAdminUser />} />
      <Route path="/admin"          element={<RequireAdmin><AdminShell /></RequireAdmin>}>
        <Route index                element={<AdminOverview />} />
        <Route path="ai"            element={<AdminAi />} />
        <Route path="pictures"      element={<AdminPictures />} />
        <Route path="users"         element={<AdminUsers />} />
        <Route path="users/:id"     element={<AdminUserPage />} />
        <Route path="loop"          element={<AdminLoop />} />
        <Route path="payments"      element={<AdminPayments />} />
        <Route path="mentors"       element={<AdminMentors />} />
        <Route path="admins"        element={<AdminAdmins />} />
        <Route path="audit"         element={<AdminAudit />} />
        <Route path="settings"      element={<AdminSettings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AssessmentProvider>
        <BrowserRouter>
          <SeoManager />
          <ScrollManager />
          <Suspense fallback={null}>
            <AppRoutes />
          </Suspense>
        </BrowserRouter>
      </AssessmentProvider>
    </AuthProvider>
  );
}
