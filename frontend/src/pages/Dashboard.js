import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const STATUS_INFO = {
  ok: { label: 'Reajustado ✓', color: '#16a34a', bg: '#f0fdf4' },
  negociando: { label: 'Negociando', color: '#d97706', bg: '#fffbeb' },
  aguardando: { label: 'Ag. Aditivo', color: '#7c3aed', bg: '#f5f3ff' },
  pendente: { label: 'Pendente', color: '#6b7280', bg: '#f9fafb' },
  suspenso: { label: 'Suspenso', color: '#dc2626', bg: '#fef2f2' },
  sem_reajuste: { label: 'Sem Reajuste', color: '#0891b2', bg: '#ecfeff' },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [convenios, setConvenios] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([axios.get('/api/dashboard'), axios.get('/api/convenios'), axios.get('/api/alertas/pendentes')])
      .then(([s, c, a]) => { setStats(s.data); setConvenios(c.data); setAlertas(a.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: '#6b7280', padding: 40, textAlign: 'center' }}>Carregando...</div>;

  const urgentes = convenios.filter(c => c.status_reajuste_2026 === 'negociando' || c.status_reajuste_2026 === 'aguardando');
  const hoje = new Date();
  const vencendoBreve = convenios.filter(c => {
    if (!c.data_vencimento_contrato) return false;
    const d = new Date(c.data_vencimento_contrato + 'T00:00:00');
    const dias = Math.ceil((d - hoje) / 86400000);
    return dias >= 0 && dias <= 30;
  });

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: '#6b7280', marginBottom: 28 }}>Visão geral dos convênios — 2026</p>

      {/* Cards de status */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderTop: '4px solid #1e40af' }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#1e40af' }}>{stats?.total_convenios}</div>
          <div style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>Total Convênios</div>
        </div>
        {Object.entries(STATUS_INFO).map(([key, info]) => (
          <div key={key} style={{ background: info.bg, borderRadius: 12, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', borderTop: `4px solid ${info.color}` }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: info.color }}>{stats?.reajuste_2026?.[key] ?? 0}</div>
            <div style={{ color: info.color, fontSize: 12, marginTop: 2, fontWeight: 600 }}>{info.label}</div>
          </div>
        ))}
      </div>

      {/* Alertas urgentes */}
      {(urgentes.length > 0 || vencendoBreve.length > 0 || alertas.length > 0) && (
        <div style={{ display: 'grid', gridTemplateColumns: urgentes.length > 0 ? '1fr 1fr' : '1fr', gap: 16, marginBottom: 24 }}>
          {urgentes.length > 0 && (
            <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 12, padding: 20 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: '#92400e', marginBottom: 12 }}>⚠️ Reajustes que precisam de atenção ({urgentes.length})</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {urgentes.map(c => (
                  <Link key={c.id} to={`/convenios/${c.id}`} style={{ display: 'inline-flex', flexDirection: 'column', padding: '7px 12px', background: '#fff', borderRadius: 8, border: '1px solid #fcd34d', textDecoration: 'none' }}>
                    <span style={{ fontWeight: 700, fontSize: 12, color: '#374151' }}>{c.nome}</span>
                    <span style={{ fontSize: 10, color: STATUS_INFO[c.status_reajuste_2026]?.color, marginTop: 1 }}>{STATUS_INFO[c.status_reajuste_2026]?.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {vencendoBreve.length > 0 && (
            <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 12, padding: 20 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: '#991b1b', marginBottom: 12 }}>📅 Contratos vencendo em 30 dias ({vencendoBreve.length})</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {vencendoBreve.map(c => {
                  const dias = Math.ceil((new Date(c.data_vencimento_contrato + 'T00:00:00') - hoje) / 86400000);
                  return (
                    <Link key={c.id} to={`/convenios/${c.id}`} style={{ display: 'inline-flex', flexDirection: 'column', padding: '7px 12px', background: '#fff', borderRadius: 8, border: '1px solid #fca5a5', textDecoration: 'none' }}>
                      <span style={{ fontWeight: 700, fontSize: 12, color: '#374151' }}>{c.nome}</span>
                      <span style={{ fontSize: 10, color: '#dc2626', marginTop: 1 }}>{dias === 0 ? 'Vence hoje!' : `${dias} dias`}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tabela de convênios */}
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700 }}>Todos os Convênios</h2>
          <Link to="/convenios" style={{ fontSize: 13, color: '#1e40af', fontWeight: 600 }}>Ver todos →</Link>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Convênio', 'Último Reajuste', 'Consulta Padrão', 'Status 2026', 'Obs'].map(h => (
                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {convenios.map(c => {
              const si = STATUS_INFO[c.status_reajuste_2026] || STATUS_INFO.pendente;
              return (
                <tr key={c.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                  <td style={{ padding: '10px 16px' }}>
                    <Link to={`/convenios/${c.id}`} style={{ fontWeight: 600, color: '#1e40af', fontSize: 13 }}>{c.nome}</Link>
                  </td>
                  <td style={{ padding: '10px 16px', fontSize: 13, color: '#374151' }}>{c.ultimo_reajuste || '—'}</td>
                  <td style={{ padding: '10px 16px', fontSize: 13, color: '#374151' }}>
                    {c.valor_consulta_padrao ? `R$ ${c.valor_consulta_padrao.toFixed(2).replace('.', ',')}` : '—'}
                  </td>
                  <td style={{ padding: '10px 16px' }}>
                    <span style={{ background: si.bg, color: si.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{si.label}</span>
                  </td>
                  <td style={{ padding: '10px 16px', fontSize: 12, color: '#6b7280', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.obs_reajuste || '—'}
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
