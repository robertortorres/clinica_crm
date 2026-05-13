import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const STATUS_OPTIONS = [
  { value: 'ok', label: '✅ Reajustado', color: '#16a34a', bg: '#dcfce7' },
  { value: 'negociando', label: '🔄 Negociando', color: '#d97706', bg: '#fef3c7' },
  { value: 'aguardando', label: '⏳ Ag. Aditivo', color: '#7c3aed', bg: '#ede9fe' },
  { value: 'pendente', label: '⬜ Pendente', color: '#6b7280', bg: '#f3f4f6' },
  { value: 'suspenso', label: '🚫 Suspenso', color: '#dc2626', bg: '#fee2e2' },
  { value: 'sem_reajuste', label: '⛔ Sem Reajuste', color: '#0891b2', bg: '#cffafe' },
];

const STATUS_MAP = Object.fromEntries(STATUS_OPTIONS.map(s => [s.value, s]));

export default function Reajustes() {
  const { user } = useAuth();
  const canEdit = user?.role !== 'atendimento';
  const [data, setData] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [filter, setFilter] = useState('');

  const load = () => axios.get('/api/reajustes').then(r => setData(r.data));
  useEffect(() => { load(); }, []);

  const startEdit = (item) => { setEditing(item.id); setEditForm({ ultimo_reajuste: item.ultimo_reajuste || '', status_reajuste_2026: item.status_reajuste_2026, obs_reajuste: item.obs_reajuste || '' }); };
  const save = async (id) => {
    await axios.put(`/api/convenios/${id}/reajuste`, editForm);
    setEditing(null);
    load();
  };

  const filtered = filter ? data.filter(d => d.status_reajuste_2026 === filter) : data;

  const counts = {};
  STATUS_OPTIONS.forEach(s => { counts[s.value] = data.filter(d => d.status_reajuste_2026 === s.value).length; });

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Reajustes 2026</h1>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>Acompanhamento das negociações de reajuste</p>

      {/* Filtros rápidos */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        <button onClick={() => setFilter('')}
          style={{ padding: '6px 14px', borderRadius: 20, border: '1.5px solid', cursor: 'pointer', fontSize: 13, fontWeight: !filter ? 700 : 400,
            borderColor: !filter ? '#1e40af' : '#d1d5db', background: !filter ? '#eff6ff' : '#fff', color: !filter ? '#1e40af' : '#374151' }}>
          Todos ({data.length})
        </button>
        {STATUS_OPTIONS.map(s => (
          <button key={s.value} onClick={() => setFilter(f => f === s.value ? '' : s.value)}
            style={{ padding: '6px 14px', borderRadius: 20, border: '1.5px solid', cursor: 'pointer', fontSize: 13, fontWeight: filter === s.value ? 700 : 400,
              borderColor: filter === s.value ? s.color : '#d1d5db', background: filter === s.value ? s.bg : '#fff', color: filter === s.value ? s.color : '#374151' }}>
            {s.label} ({counts[s.value] || 0})
          </button>
        ))}
      </div>

      {/* Tabela */}
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Convênio', 'Último Reajuste', 'Status 2026', 'Observação', ...(canEdit ? ['Ações'] : [])].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => {
              const si = STATUS_MAP[item.status_reajuste_2026] || STATUS_MAP.pendente;
              const isEditing = editing === item.id;
              return (
                <tr key={item.id} style={{ borderBottom: '1px solid #f9fafb', background: isEditing ? '#fafbff' : 'transparent' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 14 }}>{item.nome}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151' }}>
                    {isEditing ? (
                      <input value={editForm.ultimo_reajuste} onChange={e => setEditForm(f => ({ ...f, ultimo_reajuste: e.target.value }))}
                        style={{ padding: '5px 10px', border: '1.5px solid #d1d5db', borderRadius: 5, fontSize: 13, width: 160 }} />
                    ) : item.ultimo_reajuste || '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {isEditing ? (
                      <select value={editForm.status_reajuste_2026} onChange={e => setEditForm(f => ({ ...f, status_reajuste_2026: e.target.value }))}
                        style={{ padding: '5px 10px', border: '1.5px solid #d1d5db', borderRadius: 5, fontSize: 13 }}>
                        {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    ) : (
                      <span style={{ background: si.bg, color: si.color, padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{si.label}</span>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280', maxWidth: 280 }}>
                    {isEditing ? (
                      <input value={editForm.obs_reajuste} onChange={e => setEditForm(f => ({ ...f, obs_reajuste: e.target.value }))}
                        style={{ padding: '5px 10px', border: '1.5px solid #d1d5db', borderRadius: 5, fontSize: 13, width: '100%' }} />
                    ) : item.obs_reajuste || '—'}
                  </td>
                  {canEdit && (
                    <td style={{ padding: '12px 16px' }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={() => save(item.id)} style={{ padding: '5px 12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Salvar</button>
                          <button onClick={() => setEditing(null)} style={{ padding: '5px 12px', background: '#f3f4f6', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>Cancelar</button>
                        </div>
                      ) : (
                        <button onClick={() => startEdit(item)} style={{ padding: '5px 12px', background: '#eff6ff', color: '#1e40af', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>✏️ Editar</button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
