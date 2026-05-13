import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Convenios from './pages/Convenios';
import ConvenioDetail from './pages/ConvenioDetail';
import Reajustes from './pages/Reajustes';
import Usuarios from './pages/Usuarios';
import Comparativo from './pages/Comparativo';
import Agenda from './pages/Agenda';
import ConfigEmail from './pages/ConfigEmail';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontSize:18, color:'#6b7280' }}>Carregando...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="convenios" element={<Convenios />} />
            <Route path="convenios/:id" element={<ConvenioDetail />} />
            <Route path="reajustes" element={<Reajustes />} />
            <Route path="comparativo" element={<Comparativo />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="usuarios" element={<AdminRoute><Usuarios /></AdminRoute>} />
            <Route path="config/email" element={<AdminRoute><ConfigEmail /></AdminRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
