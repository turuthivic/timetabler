import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ClassesPage } from './pages/ClassesPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { TeachersPage } from './pages/TeachersPage';
import { VenuesPage } from './pages/VenuesPage';
import { AllocationsPage } from './pages/AllocationsPage';
import { GeneratePage } from './pages/GeneratePage';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/teachers" element={<TeachersPage />} />
          <Route path="/venues" element={<VenuesPage />} />
          <Route path="/allocations" element={<AllocationsPage />} />
          <Route path="/generate" element={<GeneratePage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
