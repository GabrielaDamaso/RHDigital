import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { useAuth } from './hooks/useAuth';
import { Aprovacoes } from './pages/Aprovacoes';
import { Assistente } from './pages/Assistente';
import { Dashboard } from './pages/Dashboard';
import { Demo } from './pages/Demo';
import { Ferias } from './pages/Ferias';
import { Login } from './pages/Login';
import { Mensagens } from './pages/Mensagens';
import { Landing } from './pages/landingpage/Landing';

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 30 }}>Carregando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Layout />;
}

export function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route element={<ProtectedRoutes />}>
      <Route path="/portal" element={<Dashboard />} />
      <Route path="/ferias" element={<Ferias />} />
      <Route path="/aprovacoes" element={<Aprovacoes />} />
      <Route path="/mensagens" element={<Mensagens />} />
      <Route path="/assistente" element={<Assistente />} />
      <Route path="/demo/:section" element={<Demo />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
