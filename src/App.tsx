import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExerciseSelectorPage } from '@/pages/ExerciseSelectorPage';

const ClientsPage = lazy(() => import('@/pages/ClientsPage').then((m) => ({ default: m.ClientsPage })));
const LibraryPage = lazy(() => import('@/pages/LibraryPage').then((m) => ({ default: m.LibraryPage })));
const DosingPage = lazy(() => import('@/pages/DosingPage').then((m) => ({ default: m.DosingPage })));
const SharePage = lazy(() => import('@/pages/SharePage').then((m) => ({ default: m.SharePage })));
const PatientPortalPage = lazy(() =>
  import('@/pages/PatientPortalPage').then((m) => ({ default: m.PatientPortalPage })),
);
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-sm font-medium text-on-surface-variant">
      Loading Kinera Physio…
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<ExerciseSelectorPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/clients/:id/library" element={<LibraryPage />} />
          <Route path="/clients/:id/dosing" element={<DosingPage />} />
          <Route path="/clients/:id/share" element={<SharePage />} />
          <Route path="/p/:code" element={<PatientPortalPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
