import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Agenda() {
  const { user } = useAuth();
  const [alertas, setAlertas] = useState([]);
  const [convenios, setConvenios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [disparando, setDisparando] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => Promise.all([
    axios.get('/api/alertas/pendentes'),
    axios.get('/api/convenios')
  ]).then(([a, c]) => { setAlertas(a.data); setConvenios(c.data); }).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const disparar = async () => {
    setDisparando(true); setMsg('');
    try {
      const { data } = await axios.post('/api/alertas/disparar-agora');
      setMsg(`✅ ${data.emails_enviados} e-mail(s) enviado(s), ${data.alertas_criados} alerta(s) criado(s).`);
      load();
    } catch (e) {
      setMsg('❌ Erro: ' + (e.response?.data?.detail || e.message));
    } finally { setDisparando(false); }
  };

  // Convênios com contrato vencendo
  const hoje = new Date();
  const vencendoBreve = convenios.filter(c => {
    if (!c.data_vencimento_contrato) return false;
    const d = new Date(c.data_vencimento_contrato + 'T00:00:00');
    const dias = Math.ceil((d - hoje) / 86400000);
    return dias >= 0 && dias <= 90;
  }).sort((a, b) => new Date(a.data_vencimento_contrato) - new Date(b.data_vencimento_contrato));

  // Próximos contatos do histórico (follow-ups)
  const TIPO_ICONS = { vencimento: '📅', reajuste: '💰', followup: '📋' };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Carregando...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 2 }}>Agenda e Alertas</h1>
          <p style={{ color: '#6b7280', fontSize: 13 }}>Controle de vencimentos, follow-ups e alertas automáticos</p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={disparar} disabled={disparando}
            style={{ padding: '9px 18px', background: disparando ? '#93c5fd' : '#1e40af', color: '#fff', border: 'none', borderRadius: 8, cursor: disparando ? 'default' : 'pointer', fontWeight: 700 }}>
            {disparando ? '⏳ Enviando...' : '📧 Disparar Alertas Agora'}
          </button>
        )}
      </div>

      {msg && (
        <div style={{ background: msg.startsWith('✅') ? '#f0fdf4' : '#fef2f2', border: '1px solid', borderColor: msg.startsWith('✅') ? '#bbf7d0' : '#fca5a5', borderRadius: 8, padding: '12px 16px', marginBottom: 20, color: msg.startsWith('✅') ? '#16a34a' : '#dc2626', fontSize: 14 }}>
          {msg}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Contratos vencendo */}
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>📅</span>
            <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Contratos Vencendo (90 dias)</h2>
            <span style={{ background: vencendoBreve.length > 0 ? '#fee2e2' : '#dcfce7', color: vencendoBreve.length > 0 ? '#dc2626' : '#16a34a', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, marginLeft: 'auto' }}>
              {vencendoBreve.length}
            </span>
          </div>
          {vencendoBreve.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              Nenhum contrato vencendo nos próximos 90 dias
            </div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {vencendoBreve.map(c => {
                const d = new Date(c.data_vencimento_contrato + 'T00:00:00');
                const dias = Math.ceil((d - hoje) / 86400000);
                const urgente = dias <= 30;
                return (
                  <div key={c.id} style={{ padding: '12px 20px', borderBottom: '1px solid #f9fafb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: urgente ? '#fffbeb' : 'transparent' }}>
                    <div>
                      <Link to={`/convenios/${c.id}`} style={{ fontWeight: 700, color: '#1e40af', fontSize: 14 }}>{c.nome}</Link>
                      <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 1 }}>
                        Vence em {d.toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: urgente ? '#fee2e2' : '#fef3c7', color: urgente ? '#dc2626' : '#d97706' }}>
                      {dias === 0 ? 'Hoje!' : `${dias} dia${dias > 1 ? 's' : ''}`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ padding: '10px 20px', borderTop: '1px solid #f3f4f6', fontSize: 11, color: '#9ca3af' }}>
            Configure a data de vencimento em cada convênio para ativar os alertas automáticos.
          </div>
        </div>

        {/* Alertas pendentes */}
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>🔔</span>
            <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>Alertas Agendados</h2>
            <span style={{ background: alertas.length > 0 ? '#fef3c7' : '#f3f4f6', color: alertas.length > 0 ? '#d97706' : '#6b7280', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, marginLeft: 'auto' }}>
              {alertas.length}
            </span>
          </div>
          {alertas.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
              Nenhum alerta pendente
            </div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {alertas.map(a => (
                <div key={a.id} style={{ padding: '12px 20px', borderBottom: '1px solid #f9fafb', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 20 }}>{TIPO_ICONS[a.tipo] || '🔔'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{a.titulo}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 1 }}>
                      <Link to={`/convenios/${a.convenio_id || '#'}`} style={{ color: '#1e40af', fontWeight: 600 }}>{a.convenio_nome}</Link>
                      {' · '}📅 {new Date(a.data_alerta + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: '#fef3c7', color: '#d97706', fontWeight: 700, whiteSpace: 'nowrap' }}>Pendente</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Convenios sem data de vencimento */}
      {(() => {
        const semData = convenios.filter(c => !c.data_vencimento_contrato);
        if (semData.length === 0) return null;
        return (
          <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginTop: 24, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>⚠️</span>
              <h2 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>{semData.length} convênios sem data de vencimento cadastrada</h2>
              <span style={{ fontSize: 12, color: '#9ca3af', marginLeft: 8 }}>— alertas automáticos não funcionam sem esta data</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 16 }}>
              {semData.map(c => (
                <Link key={c.id} to={`/convenios/${c.id}`}
                  style={{ padding: '5px 12px', background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a', borderRadius: 20, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                  {c.nome}
                </Link>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
