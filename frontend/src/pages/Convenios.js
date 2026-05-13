import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const STATUS_INFO = {
  ok: { label: 'Reajustado', color: '#16a34a', bg: '#dcfce7' },
  negociando: { label: 'Negociando', color: '#d97706', bg: '#fef3c7' },
  aguardando: { label: 'Ag. Aditivo', color: '#7c3aed', bg: '#ede9fe' },
  pendente: { label: 'Pendente', color: '#6b7280', bg: '#f3f4f6' },
  suspenso: { label: 'Suspenso', color: '#dc2626', bg: '#fee2e2' },
  sem_reajuste: { label: 'Sem Reajuste', color: '#0891b2', bg: '#cffafe' },
};

const Btn = ({ onClick, children, color = '#1e40af', danger }) => (
  <button onClick={onClick} style={{
    padding: '7px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
    background: danger ? '#fee2e2' : '#eff6ff', color: danger ? '#dc2626' : color
  }}>{children}</button>
);

export default function Convenios() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canEdit = user?.role !== 'atendimento';
  const [convenios, setConvenios] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: '', cnpj: '', razao_social: '', telefone: '', email: '', vigencia_contrato: '', valor_consulta_padrao: '' });
  const [loading, setLoading] = useState(true);

  const load = () => axios.get('/api/convenios').then(r => setConvenios(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const filtered = convenios.filter(c => {
    const matchSearch = !search || c.nome.toLowerCase().includes(search.toLowerCase()) || (c.razao_social || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || c.status_reajuste_2026 === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    const payload = { ...form, valor_consulta_padrao: form.valor_consulta_padrao ? parseFloat(form.valor_consulta_padrao) : null };
    await axios.post('/api/convenios', payload);
    setShowForm(false);
    setForm({ nome: '', cnpj: '', razao_social: '', telefone: '', email: '', vigencia_contrato: '', valor_consulta_padrao: '' });
    load();
  };

  const handleDelete = async (id, nome) => {
    if (!window.confirm(`Excluir o convênio "${nome}"?`)) return;
    await axios.delete(`/api/convenios/${id}`);
    load();
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Carregando...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 2 }}>Convênios</h1>
          <p style={{ color: '#6b7280', fontSize: 13 }}>{filtered.length} de {convenios.length} convênios</p>
        </div>
        {canEdit && <Btn onClick={() => setShowForm(true)}>+ Novo Convênio</Btn>}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍  Buscar convênio..."
          style={{ flex: 1, padding: '9px 14px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 14, outline: 'none' }}
        />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 13, background: '#fff' }}>
          <option value="">Todos os status</option>
          {Object.entries(STATUS_INFO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 32, width: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Novo Convênio</h2>
            <form onSubmit={handleCreate}>
              {[
                ['nome', 'Nome do Convênio *', 'text', true],
                ['razao_social', 'Razão Social', 'text', false],
                ['cnpj', 'CNPJ', 'text', false],
                ['telefone', 'Telefone', 'text', false],
                ['email', 'E-mail', 'text', false],
                ['vigencia_contrato', 'Vigência do Contrato', 'text', false],
                ['valor_consulta_padrao', 'Valor Consulta Padrão (R$)', 'number', false],
              ].map(([field, label, type, required]) => (
                <div key={field} style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>{label}</label>
                  <input type={type} required={required} value={form[field]}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 6, border: '1.5px solid #d1d5db', fontSize: 13 }}
                    step={type === 'number' ? '0.01' : undefined}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowForm(false)}
                  style={{ padding: '8px 18px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit"
                  style={{ padding: '8px 18px', borderRadius: 6, border: 'none', background: '#1e40af', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid de convênios */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {filtered.map(c => {
          const si = STATUS_INFO[c.status_reajuste_2026] || STATUS_INFO.pendente;
          return (
            <div key={c.id} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 2 }}>{c.nome}</h3>
                  {c.razao_social && <p style={{ fontSize: 11, color: '#9ca3af' }}>{c.razao_social.slice(0, 40)}</p>}
                </div>
                <span style={{ background: si.bg, color: si.color, padding: '3px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap', marginLeft: 8 }}>
                  {si.label}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>
                {c.telefone && <div>📞 {c.telefone}</div>}
                {c.valor_consulta_padrao && <div style={{ marginTop: 4 }}>💰 Consulta: <strong style={{ color: '#374151' }}>R$ {c.valor_consulta_padrao.toFixed(2).replace('.', ',')}</strong></div>}
                {c.ultimo_reajuste && <div style={{ marginTop: 4 }}>🗓 Último reajuste: {c.ultimo_reajuste}</div>}
              </div>
              {c.obs_reajuste && (
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 6, padding: '6px 10px', fontSize: 11, color: '#92400e', marginBottom: 12 }}>
                  {c.obs_reajuste}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => navigate(`/convenios/${c.id}`)}
                  style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer', fontSize: 12 }}>
                  Ver detalhes
                </button>
                {canEdit && (
                  <button onClick={() => handleDelete(c.id, c.nome)}
                    style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #fca5a5', background: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontSize: 12 }}>
                    Excluir
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>Nenhum convênio encontrado.</div>
      )}
    </div>
  );
}
