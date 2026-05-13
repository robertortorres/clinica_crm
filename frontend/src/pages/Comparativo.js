import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BAR_COLORS = ['#1e40af','#3b82f6','#60a5fa','#93c5fd','#bfdbfe','#dbeafe','#eff6ff'];

export default function Comparativo() {
  const [especialidade, setEspecialidade] = useState('');
  const [sugestoes, setSugestoes] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showSugest, setShowSugest] = useState(false);

  useEffect(() => {
    axios.get('/api/especialidades/todas').then(r => setSugestoes(r.data));
  }, []);

  const search = async (q = especialidade) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const { data } = await axios.get('/api/comparativo', { params: { especialidade: q } });
      setResult(data);
    } finally { setLoading(false); setShowSugest(false); }
  };

  const filteredSugest = especialidade ? sugestoes.filter(s => s.toLowerCase().includes(especialidade.toLowerCase())) : sugestoes.slice(0, 15);
  const maxVal = result ? Math.max(...result.items.map(i => i.valor_consulta || 0), 1) : 1;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Comparativo de Valores</h1>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>Compare os valores de consulta por especialidade entre todos os convênios</p>

      <div style={{ position: 'relative', maxWidth: 600, marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              value={especialidade}
              onChange={e => { setEspecialidade(e.target.value); setShowSugest(true); }}
              onFocus={() => setShowSugest(true)}
              onKeyDown={e => { if (e.key === 'Enter') search(); if (e.key === 'Escape') setShowSugest(false); }}
              placeholder="Ex: Cardiologia, Nutrição, Psicologia..."
              style={{ width: '100%', padding: '11px 16px', border: '2px solid #d1d5db', borderRadius: 8, fontSize: 15, outline: 'none' }}
            />
            {showSugest && filteredSugest.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 100, maxHeight: 280, overflowY: 'auto', marginTop: 4 }}>
                {filteredSugest.map(s => (
                  <button key={s} onClick={() => { setEspecialidade(s); search(s); setShowSugest(false); }}
                    style={{ display: 'block', width: '100%', padding: '9px 16px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', fontSize: 14, color: '#374151' }}
                    onMouseEnter={e => e.target.style.background = '#f0f9ff'}
                    onMouseLeave={e => e.target.style.background = 'none'}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => search()} disabled={loading}
            style={{ padding: '11px 24px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 8, cursor: loading ? 'default' : 'pointer', fontWeight: 700, fontSize: 15, opacity: loading ? 0.7 : 1 }}>
            {loading ? '⏳' : '🔍 Buscar'}
          </button>
        </div>
      </div>

      {result && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 2 }}>
                "{result.especialidade}" — {result.total} convênios encontrados
              </h2>
            </div>
            {result.total > 0 && (
              <a href={`/api/comparativo/exportar/excel?especialidade=${encodeURIComponent(result.especialidade)}`}
                target="_blank" rel="noreferrer"
                style={{ padding: '8px 16px', background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 7, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
                ⬇ Exportar Excel
              </a>
            )}
          </div>

          {result.total === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: '#9ca3af' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <p style={{ fontSize: 16 }}>Nenhum convênio encontrado com essa especialidade.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              {/* Gráfico de barras */}
              <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: '#374151' }}>Valores por Convênio (R$)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.items.map((item, i) => {
                    const pct = item.valor_consulta ? (item.valor_consulta / maxVal) * 100 : 5;
                    return (
                      <div key={item.convenio_id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{item.convenio_nome}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: item.valor_consulta ? BAR_COLORS[i % BAR_COLORS.length] : '#9ca3af' }}>
                            {item.valor_consulta ? `R$ ${item.valor_consulta.toFixed(2).replace('.', ',')}` : '—'}
                          </span>
                        </div>
                        <div style={{ background: '#f3f4f6', borderRadius: 4, height: 10, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, background: BAR_COLORS[i % BAR_COLORS.length], height: '100%', borderRadius: 4, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tabela */}
              <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Convênio</th>
                      <th style={{ padding: '10px 16px', textAlign: 'right', fontSize: 12, fontWeight: 700, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Valor (R$)</th>
                      <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>Fonte</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.items.map((item, i) => (
                      <tr key={item.convenio_id} style={{ borderBottom: '1px solid #f9fafb', background: i === 0 ? '#f0fdf4' : 'transparent' }}>
                        <td style={{ padding: '9px 16px', fontSize: 13, fontWeight: 600 }}>
                          {i === 0 && <span style={{ marginRight: 4 }}>🥇</span>}
                          {i === 1 && <span style={{ marginRight: 4 }}>🥈</span>}
                          {i === 2 && <span style={{ marginRight: 4 }}>🥉</span>}
                          {item.convenio_nome}
                        </td>
                        <td style={{ padding: '9px 16px', textAlign: 'right', fontWeight: 700, color: item.valor_consulta ? '#16a34a' : '#9ca3af', fontSize: 13 }}>
                          {item.valor_consulta ? `R$ ${item.valor_consulta.toFixed(2).replace('.', ',')}` : '—'}
                        </td>
                        <td style={{ padding: '9px 16px', fontSize: 11, color: '#9ca3af' }}>{item.fonte}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Stats */}
                {result.items.some(i => i.valor_consulta) && (() => {
                  const vals = result.items.filter(i => i.valor_consulta).map(i => i.valor_consulta);
                  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
                  const min = Math.min(...vals); const max = Math.max(...vals);
                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderTop: '1px solid #f3f4f6' }}>
                      {[['Maior', max, '#16a34a'], ['Média', avg, '#1e40af'], ['Menor', min, '#dc2626']].map(([l, v, c]) => (
                        <div key={l} style={{ padding: '14px', textAlign: 'center', borderRight: '1px solid #f3f4f6' }}>
                          <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, marginBottom: 3 }}>{l}</div>
                          <div style={{ fontSize: 16, fontWeight: 800, color: c }}>R$ {v.toFixed(2).replace('.', ',')}</div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div style={{ textAlign: 'center', padding: '60px 40px', color: '#9ca3af' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>⚖️</div>
          <h2 style={{ fontSize: 18, color: '#374151', marginBottom: 8 }}>Compare valores entre convênios</h2>
          <p style={{ fontSize: 14 }}>Busque por uma especialidade ou terapia para ver os valores de todos os convênios lado a lado.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 20 }}>
            {['Cardiologia', 'Neurologia', 'Psicologia', 'Nutrição', 'Dermatologia', 'Geriatria'].map(s => (
              <button key={s} onClick={() => { setEspecialidade(s); search(s); }}
                style={{ padding: '6px 14px', background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe', borderRadius: 20, cursor: 'pointer', fontSize: 13 }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
