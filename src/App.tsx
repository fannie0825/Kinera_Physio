import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ClientsPage } from '@/pages/ClientsPage';
import { DosingPage } from '@/pages/DosingPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { LoginPage } from '@/pages/LoginPage';
import { PatientPortalPage } from '@/pages/PatientPortalPage';
import { SharePage } from '@/pages/SharePage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/clients" replace />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/:id/library" element={<LibraryPage />} />
        <Route path="/clients/:id/dosing" element={<DosingPage />} />
        <Route path="/clients/:id/share" element={<SharePage />} />
        <Route path="/p/:code" element={<PatientPortalPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/clients" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
