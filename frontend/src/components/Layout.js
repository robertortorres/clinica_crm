import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ROLE_LABELS = { admin: 'Administrador', comercial: 'Comercial', atendimento: 'Atendimento' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: '📊', exact: true },
    { to: '/convenios', label: 'Convênios', icon: '🏥' },
    { to: '/reajustes', label: 'Reajustes 2026', icon: '📋' },
    { to: '/comparativo', label: 'Comparativo', icon: '⚖️' },
    { to: '/agenda', label: 'Agenda / Alertas', icon: '🔔' },
    ...(user?.role === 'admin' ? [
      { to: '/usuarios', label: 'Usuários', icon: '👥' },
      { to: '/config/email', label: 'Config E-mail', icon: '✉️' },
    ] : []),
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: collapsed ? 64 : 240,
        background: 'linear-gradient(180deg, #1e3a8a 0%, #1e40af 100%)',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.2s', flexShrink: 0, position: 'fixed', height: '100vh', zIndex: 100
      }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize: 22, flexShrink: 0 }}>🏥</span>
          {!collapsed && <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Medsel CRM</span>}
        </div>

        <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.exact}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 16px', color: isActive ? '#fff' : 'rgba(255,255,255,0.65)',
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                borderLeft: isActive ? '3px solid #93c5fd' : '3px solid transparent',
                textDecoration: 'none', transition: 'all 0.15s', fontSize: 13.5,
              })}
            >
              <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {!collapsed && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>{user?.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>{ROLE_LABELS[user?.role]}</div>
            </div>
          )}
          <button onClick={handleLogout} style={{
            width: '100%', padding: '7px 10px', borderRadius: 6, border: 'none',
            background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: 12,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
            justifyContent: collapsed ? 'center' : 'flex-start'
          }}>
            <span>🚪</span>{!collapsed && 'Sair'}
          </button>
        </div>

        <button onClick={() => setCollapsed(c => !c)} style={{
          position: 'absolute', top: 18, right: -12, width: 24, height: 24,
          borderRadius: '50%', border: '2px solid #3b82f6', background: '#1e40af',
          color: '#fff', fontSize: 10, cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 101
        }}>
          {collapsed ? '▶' : '◀'}
        </button>
      </aside>

      <main style={{ flex: 1, marginLeft: collapsed ? 64 : 240, transition: 'margin-left 0.2s', minHeight: '100vh' }}>
        <div style={{ padding: '28px 32px', maxWidth: 1400, margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
