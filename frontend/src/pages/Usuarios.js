import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ROLES = [
  { value: 'admin', label: 'Admin', color: '#7c3aed', bg: '#ede9fe', desc: 'Acesso total + gerencia usuários' },
  { value: 'comercial', label: 'Comercial', color: '#1e40af', bg: '#eff6ff', desc: 'Cadastra, edita e remove dados' },
  { value: 'atendimento', label: 'Atendimento', color: '#6b7280', bg: '#f3f4f6', desc: 'Somente visualização' },
];
const ROLE_MAP = Object.fromEntries(ROLES.map(r => [r.value, r]));

export default function Usuarios() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'atendimento' });

  const load = () => axios.get('/api/usuarios').then(r => setUsers(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editUser) {
      const payload = { name: form.name, role: form.role, ...(form.password ? { password: form.password } : {}) };
      await axios.put(`/api/usuarios/${editUser.id}`, payload);
    } else {
      await axios.post('/api/usuarios', form);
    }
    setShowForm(false); setEditUser(null);
    setForm({ name: '', username: '', password: '', role: 'atendimento' });
    load();
  };

  const toggleActive = async (u) => {
    await axios.put(`/api/usuarios/${u.id}`, { active: !u.active });
    load();
  };

  const startEdit = (u) => {
    setEditUser(u);
    setForm({ name: u.name, username: u.username, password: '', role: u.role });
    setShowForm(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 2 }}>Usuários</h1>
          <p style={{ color: '#6b7280', fontSize: 13 }}>Gerencie o acesso da equipe ao sistema</p>
        </div>
        <button onClick={() => { setEditUser(null); setForm({ name: '', username: '', password: '', role: 'atendimento' }); setShowForm(true); }}
          style={{ padding: '9px 18px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>
          + Novo Usuário
        </button>
      </div>

      {/* Roles legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {ROLES.map(r => (
          <div key={r.value} style={{ background: r.bg, borderRadius: 10, padding: '12px 16px', flex: 1, border: `1px solid ${r.color}22` }}>
            <div style={{ fontWeight: 700, color: r.color, fontSize: 13 }}>{r.label}</div>
            <div style={{ color: '#6b7280', fontSize: 11, marginTop: 2 }}>{r.desc}</div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 32, width: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>{editUser ? 'Editar Usuário' : 'Novo Usuário'}</h2>
            <form onSubmit={handleSubmit}>
              {[['name', 'Nome Completo *', 'text', true], ['username', 'Username *', 'text', !editUser], ['password', editUser ? 'Nova Senha (deixe em branco para não alterar)' : 'Senha *', 'password', !editUser]].map(([f, l, t, req]) => (
                <div key={f} style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{l}</label>
                  <input type={t} required={req} value={form[f]}
                    disabled={editUser && f === 'username'}
                    onChange={e => setForm(p => ({ ...p, [f]: e.target.value }))}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 7, border: '1.5px solid #d1d5db', fontSize: 14, background: editUser && f === 'username' ? '#f9fafb' : '#fff' }} />
                </div>
              ))}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Perfil de Acesso</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {ROLES.map(r => (
                    <button type="button" key={r.value} onClick={() => setForm(p => ({ ...p, role: r.value }))}
                      style={{ flex: 1, padding: '10px 6px', borderRadius: 8, border: `2px solid ${form.role === r.value ? r.color : '#e5e7eb'}`,
                        background: form.role === r.value ? r.bg : '#fff', cursor: 'pointer',
                        color: form.role === r.value ? r.color : '#6b7280', fontWeight: form.role === r.value ? 700 : 400, fontSize: 13 }}>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)}
                  style={{ padding: '9px 18px', borderRadius: 7, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit"
                  style={{ padding: '9px 18px', borderRadius: 7, border: 'none', background: '#1e40af', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
                  {editUser ? 'Salvar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Nome', 'Username', 'Perfil', 'Status', 'Criado em', 'Ações'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => {
              const ri = ROLE_MAP[u.role];
              return (
                <tr key={u.id} style={{ borderBottom: '1px solid #f9fafb', opacity: u.active ? 1 : 0.5 }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: 14 }}>{u.name}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#6b7280', fontFamily: 'monospace' }}>{u.username}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: ri?.bg, color: ri?.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{ri?.label}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: u.active ? '#dcfce7' : '#f3f4f6', color: u.active ? '#16a34a' : '#6b7280', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                      {u.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#9ca3af' }}>{new Date(u.created_at).toLocaleDateString('pt-BR')}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => startEdit(u)} style={{ padding: '4px 10px', background: '#eff6ff', color: '#1e40af', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>Editar</button>
                      {u.username !== 'admin' && (
                        <button onClick={() => toggleActive(u)} style={{ padding: '4px 10px', background: u.active ? '#fef3c7' : '#dcfce7', color: u.active ? '#d97706' : '#16a34a', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>
                          {u.active ? 'Desativar' : 'Ativar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
