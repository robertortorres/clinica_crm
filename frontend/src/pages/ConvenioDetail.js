import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const STATUS_OPTIONS = [
  { value: 'ok', label: '✅ Reajustado' }, { value: 'negociando', label: '🔄 Negociando' },
  { value: 'aguardando', label: '⏳ Aguardando Aditivo' }, { value: 'pendente', label: '⬜ Pendente' },
  { value: 'suspenso', label: '🚫 Suspenso' }, { value: 'sem_reajuste', label: '⛔ Sem Reajuste' },
];
const STATUS_INFO = {
  ok: { label: 'Reajustado ✓', color: '#16a34a', bg: '#dcfce7' },
  negociando: { label: 'Negociando', color: '#d97706', bg: '#fef3c7' },
  aguardando: { label: 'Ag. Aditivo', color: '#7c3aed', bg: '#ede9fe' },
  pendente: { label: 'Pendente', color: '#6b7280', bg: '#f3f4f6' },
  suspenso: { label: 'Suspenso', color: '#dc2626', bg: '#fee2e2' },
  sem_reajuste: { label: 'Sem Reajuste', color: '#0891b2', bg: '#cffafe' },
};
const CONTATO_ICONS = { ligacao: '📞', email: '📧', reuniao: '🤝', whatsapp: '💬', outro: '📝' };
const ADITIVO_STATUS = {
  pendente: { label: 'Pendente', color: '#d97706', bg: '#fef3c7' },
  em_analise: { label: 'Em Análise', color: '#7c3aed', bg: '#ede9fe' },
  assinado: { label: 'Assinado ✓', color: '#16a34a', bg: '#dcfce7' },
  vencido: { label: 'Vencido', color: '#dc2626', bg: '#fee2e2' },
};

const Field = ({ label, value }) => (
  <div style={{ marginBottom: 12 }}>
    <div style={{ fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>{label}</div>
    <div style={{ fontSize: 14, color: value ? '#111827' : '#d1d5db' }}>{value || '—'}</div>
  </div>
);

const Input = ({ label, value, onChange, type = 'text', placeholder }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{label}</label>
    <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14 }}
      step={type === 'number' ? '0.01' : undefined} />
  </div>
);

const Textarea = ({ label, value, onChange, rows = 3 }) => (
  <div style={{ marginBottom: 12 }}>
    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{label}</label>
    <textarea value={value || ''} onChange={e => onChange(e.target.value)} rows={rows}
      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14, resize: 'vertical' }} />
  </div>
);

function HistoricoTab({ convenioId, canEdit, currentUser }) {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ data_contato: new Date().toISOString().slice(0,16), tipo_contato: 'ligacao', responsavel: currentUser?.name || '', contato_convenio: '', assunto: '', descricao: '', proximo_passo: '', data_proximo_contato: '' });

  const load = useCallback(() => axios.get(`/api/convenios/${convenioId}/historico`).then(r => setItems(r.data)), [convenioId]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const payload = { ...form, data_proximo_contato: form.data_proximo_contato || null };
    await axios.post(`/api/convenios/${convenioId}/historico`, payload);
    setShowForm(false);
    setForm(f => ({ ...f, assunto: '', descricao: '', proximo_passo: '', data_proximo_contato: '' }));
    load();
  };

  const del = async (id) => {
    if (!window.confirm('Excluir este registro?')) return;
    await axios.delete(`/api/historico/${id}`);
    load();
  };

  return (
    <div>
      {canEdit && (
        <div style={{ marginBottom: 20 }}>
          {!showForm ? (
            <button onClick={() => setShowForm(true)} style={{ padding: '8px 18px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 700 }}>
              + Registrar Contato
            </button>
          ) : (
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, marginBottom: 16 }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700 }}>Novo Registro de Contato</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
                <Input label="Data e Hora" type="datetime-local" value={form.data_contato} onChange={v => setForm(f => ({ ...f, data_contato: v }))} />
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Tipo de Contato</label>
                  <select value={form.tipo_contato} onChange={e => setForm(f => ({ ...f, tipo_contato: e.target.value }))}
                    style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14, background: '#fff' }}>
                    <option value="ligacao">📞 Ligação</option>
                    <option value="email">📧 E-mail</option>
                    <option value="reuniao">🤝 Reunião</option>
                    <option value="whatsapp">💬 WhatsApp</option>
                    <option value="outro">📝 Outro</option>
                  </select>
                </div>
                <Input label="Responsável (Medsel)" value={form.responsavel} onChange={v => setForm(f => ({ ...f, responsavel: v }))} />
                <Input label="Contato do Convênio" value={form.contato_convenio} onChange={v => setForm(f => ({ ...f, contato_convenio: v }))} />
                <div style={{ gridColumn: '2/4' }}>
                  <Input label="Assunto" value={form.assunto} onChange={v => setForm(f => ({ ...f, assunto: v }))} />
                </div>
              </div>
              <Textarea label="Descrição / O que foi discutido" value={form.descricao} onChange={v => setForm(f => ({ ...f, descricao: v }))} rows={3} />
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0 16px' }}>
                <Textarea label="Próximo Passo" value={form.proximo_passo} onChange={v => setForm(f => ({ ...f, proximo_passo: v }))} rows={2} />
                <Input label="Data Próximo Contato" type="date" value={form.data_proximo_contato} onChange={v => setForm(f => ({ ...f, data_proximo_contato: v }))} />
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => setShowForm(false)} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Cancelar</button>
                <button onClick={save} style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: '#1e40af', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Salvar</button>
              </div>
            </div>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#9ca3af' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>📋</div>
          <p>Nenhum contato registrado ainda.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map(h => (
            <div key={h.id} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 10, padding: 16, borderLeft: '4px solid #3b82f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{CONTATO_ICONS[h.tipo_contato]}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{h.assunto || `Contato — ${h.tipo_contato}`}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 1 }}>
                      {new Date(h.data_contato).toLocaleString('pt-BR')}
                      {h.responsavel && ` · ${h.responsavel}`}
                      {h.contato_convenio && ` → ${h.contato_convenio}`}
                      {h.autor_nome && <span style={{ color: '#cbd5e1', marginLeft: 6 }}>por {h.autor_nome}</span>}
                    </div>
                  </div>
                </div>
                {canEdit && (
                  <button onClick={() => del(h.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 5, padding: '3px 10px', cursor: 'pointer', fontSize: 12 }}>Remover</button>
                )}
              </div>
              {h.descricao && <p style={{ fontSize: 13, color: '#374151', margin: '8px 0', lineHeight: 1.6 }}>{h.descricao}</p>}
              {h.proximo_passo && (
                <div style={{ background: '#fffbeb', borderRadius: 6, padding: '8px 12px', fontSize: 12, color: '#92400e', marginTop: 8 }}>
                  <strong>▶ Próximo passo:</strong> {h.proximo_passo}
                  {h.data_proximo_contato && <span style={{ marginLeft: 8, fontWeight: 600 }}>📅 {new Date(h.data_proximo_contato + 'T00:00:00').toLocaleDateString('pt-BR')}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AditivosTab({ convenioId, canEdit }) {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titulo: '', descricao: '', status: 'pendente', data_inicio: '', data_vencimento: '', observacoes: '' });
  const [uploading, setUploading] = useState({});

  const load = useCallback(() => axios.get(`/api/convenios/${convenioId}/aditivos`).then(r => setItems(r.data)), [convenioId]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const payload = { ...form, data_inicio: form.data_inicio || null, data_vencimento: form.data_vencimento || null };
    await axios.post(`/api/convenios/${convenioId}/aditivos`, payload);
    setShowForm(false);
    setForm({ titulo: '', descricao: '', status: 'pendente', data_inicio: '', data_vencimento: '', observacoes: '' });
    load();
  };

  const del = async (id) => {
    if (!window.confirm('Excluir este aditivo/contrato?')) return;
    await axios.delete(`/api/aditivos/${id}`);
    load();
  };

  const uploadFile = async (aditivoId, file) => {
    setUploading(u => ({ ...u, [aditivoId]: true }));
    const fd = new FormData();
    fd.append('file', file);
    try {
      await axios.post(`/api/aditivos/${aditivoId}/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      load();
    } catch (e) {
      alert('Erro ao enviar arquivo: ' + (e.response?.data?.detail || e.message));
    } finally {
      setUploading(u => ({ ...u, [aditivoId]: false }));
    }
  };

  const updateStatus = async (id, status) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    await axios.put(`/api/aditivos/${id}`, { ...item, status, data_inicio: item.data_inicio || null, data_vencimento: item.data_vencimento || null });
    load();
  };

  const fmtBytes = (b) => b ? (b > 1048576 ? `${(b/1048576).toFixed(1)} MB` : `${(b/1024).toFixed(0)} KB`) : '';

  return (
    <div>
      {canEdit && !showForm && (
        <button onClick={() => setShowForm(true)} style={{ padding: '8px 18px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 700, marginBottom: 20 }}>
          + Novo Aditivo / Contrato
        </button>
      )}
      {showForm && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, marginBottom: 20 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 700 }}>Novo Aditivo / Contrato</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0 16px' }}>
            <Input label="Título *" value={form.titulo} onChange={v => setForm(f => ({ ...f, titulo: v }))} />
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14, background: '#fff' }}>
                <option value="pendente">Pendente</option>
                <option value="em_analise">Em Análise</option>
                <option value="assinado">Assinado</option>
                <option value="vencido">Vencido</option>
              </select>
            </div>
            <Input label="Data de Início" type="date" value={form.data_inicio} onChange={v => setForm(f => ({ ...f, data_inicio: v }))} />
            <Input label="Data de Vencimento" type="date" value={form.data_vencimento} onChange={v => setForm(f => ({ ...f, data_vencimento: v }))} />
          </div>
          <Textarea label="Descrição" value={form.descricao} onChange={v => setForm(f => ({ ...f, descricao: v }))} rows={2} />
          <Textarea label="Observações" value={form.observacoes} onChange={v => setForm(f => ({ ...f, observacoes: v }))} rows={2} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowForm(false)} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Cancelar</button>
            <button onClick={save} style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: '#1e40af', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Salvar</button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#9ca3af' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>📄</div>
          <p>Nenhum aditivo ou contrato cadastrado.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map(a => {
            const si = ADITIVO_STATUS[a.status] || ADITIVO_STATUS.pendente;
            return (
              <div key={a.id} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 10, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>📄 {a.titulo}</span>
                      <span style={{ background: si.bg, color: si.color, padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{si.label}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>
                      {a.data_inicio && <span>Início: {new Date(a.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}</span>}
                      {a.data_vencimento && <span style={{ marginLeft: 12 }}>Vencimento: <strong style={{ color: '#d97706' }}>{new Date(a.data_vencimento + 'T00:00:00').toLocaleDateString('pt-BR')}</strong></span>}
                      {a.autor_nome && <span style={{ marginLeft: 12, color: '#cbd5e1' }}>por {a.autor_nome}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {canEdit && (
                      <select value={a.status} onChange={e => updateStatus(a.id, e.target.value)}
                        style={{ padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: 5, fontSize: 12, background: '#fff', cursor: 'pointer' }}>
                        <option value="pendente">Pendente</option>
                        <option value="em_analise">Em Análise</option>
                        <option value="assinado">Assinado</option>
                        <option value="vencido">Vencido</option>
                      </select>
                    )}
                    {canEdit && <button onClick={() => del(a.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 5, padding: '4px 10px', cursor: 'pointer', fontSize: 12 }}>Excluir</button>}
                  </div>
                </div>
                {a.descricao && <p style={{ fontSize: 12, color: '#6b7280', margin: '6px 0' }}>{a.descricao}</p>}

                {/* File section */}
                <div style={{ background: '#f9fafb', borderRadius: 7, padding: '10px 14px', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  {a.arquivo_original ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18 }}>📎</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{a.arquivo_original}</div>
                        {a.arquivo_tamanho && <div style={{ fontSize: 11, color: '#9ca3af' }}>{fmtBytes(a.arquivo_tamanho)}</div>}
                      </div>
                      <a href={`/api/aditivos/${a.id}/download`} target="_blank" rel="noreferrer"
                        style={{ padding: '4px 12px', background: '#eff6ff', color: '#1e40af', borderRadius: 5, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                        ⬇ Baixar
                      </a>
                    </div>
                  ) : (
                    <span style={{ fontSize: 12, color: '#9ca3af' }}>Nenhum arquivo anexado</span>
                  )}
                  {canEdit && (
                    <label style={{ cursor: 'pointer' }}>
                      <span style={{ padding: '4px 12px', background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 5, fontSize: 12, fontWeight: 600 }}>
                        {uploading[a.id] ? '⏳ Enviando...' : '📎 Anexar arquivo'}
                      </span>
                      <input type="file" style={{ display: 'none' }} disabled={uploading[a.id]}
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        onChange={e => e.target.files[0] && uploadFile(a.id, e.target.files[0])} />
                    </label>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AlertasTab({ convenioId, canEdit, convenio }) {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ titulo: '', descricao: '', data_alerta: '', dias_antes: 30, tipo: 'vencimento', email_destino: convenio?.email_alerta || '' });

  const load = useCallback(() => axios.get(`/api/convenios/${convenioId}/alertas`).then(r => setItems(r.data)), [convenioId]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    await axios.post(`/api/convenios/${convenioId}/alertas`, form);
    setShowForm(false);
    load();
  };
  const del = async (id) => {
    await axios.delete(`/api/alertas/${id}`);
    load();
  };

  return (
    <div>
      {canEdit && !showForm && (
        <button onClick={() => setShowForm(true)} style={{ padding: '8px 18px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 700, marginBottom: 20 }}>
          + Criar Alerta
        </button>
      )}
      {showForm && (
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 16px' }}>
            <div style={{ gridColumn: '1/3' }}>
              <Input label="Título *" value={form.titulo} onChange={v => setForm(f => ({ ...f, titulo: v }))} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Tipo</label>
              <select value={form.tipo} onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14, background: '#fff' }}>
                <option value="vencimento">Vencimento de Contrato</option>
                <option value="reajuste">Reajuste</option>
                <option value="followup">Follow-up</option>
              </select>
            </div>
            <Input label="Data do Alerta" type="date" value={form.data_alerta} onChange={v => setForm(f => ({ ...f, data_alerta: v }))} />
            <Input label="Dias de Antecedência" type="number" value={form.dias_antes} onChange={v => setForm(f => ({ ...f, dias_antes: parseInt(v) || 30 }))} />
            <Input label="E-mail de Destino" value={form.email_destino} onChange={v => setForm(f => ({ ...f, email_destino: v }))} />
          </div>
          <Textarea label="Descrição" value={form.descricao} onChange={v => setForm(f => ({ ...f, descricao: v }))} rows={2} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowForm(false)} style={{ padding: '8px 16px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', cursor: 'pointer' }}>Cancelar</button>
            <button onClick={save} style={{ padding: '8px 16px', borderRadius: 6, border: 'none', background: '#1e40af', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Salvar</button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#9ca3af' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🔔</div>
          <p>Nenhum alerta configurado.</p>
          <p style={{ fontSize: 12 }}>Alertas automáticos de vencimento são gerados com base na data de vencimento do contrato.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(a => (
            <div key={a.id} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 10, padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 22 }}>{a.enviado ? '✅' : a.ativo ? '🔔' : '🔕'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{a.titulo}</div>
                <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
                  📅 {new Date(a.data_alerta + 'T00:00:00').toLocaleDateString('pt-BR')}
                  {a.email_destino && ` · ✉️ ${a.email_destino}`}
                  {a.enviado && a.data_envio && ` · Enviado em ${new Date(a.data_envio).toLocaleString('pt-BR')}`}
                </div>
                {a.descricao && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>{a.descricao}</div>}
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: a.enviado ? '#dcfce7' : '#fef3c7', color: a.enviado ? '#16a34a' : '#d97706', fontWeight: 700 }}>
                  {a.enviado ? 'Enviado' : 'Pendente'}
                </span>
                {canEdit && <button onClick={() => del(a.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 5, padding: '3px 10px', cursor: 'pointer', fontSize: 12 }}>×</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ConvenioDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const canEdit = user?.role !== 'atendimento';
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [tab, setTab] = useState('info');

  const load = useCallback(() => axios.get(`/api/convenios/${id}`).then(r => { setData(r.data); setForm(r.data); }), [id]);
  useEffect(() => { load(); }, [load]);

  const save = async () => { await axios.put(`/api/convenios/${id}`, form); await load(); setEditing(false); };

  const addEsp = async (nome) => { await axios.post(`/api/convenios/${id}/especialidades`, { nome }); load(); };
  const delEsp = async (espId) => { await axios.delete(`/api/especialidades/${espId}`); load(); };
  const addMedico = async (m) => { await axios.post(`/api/convenios/${id}/medicos`, m); load(); };
  const delMedico = async (mId) => { await axios.delete(`/api/medicos/${mId}`); load(); };
  const addTerapia = async (t) => { await axios.post(`/api/convenios/${id}/terapias`, t); load(); };
  const delTerapia = async (tId) => { await axios.delete(`/api/terapias/${tId}`); load(); };

  const [newEsp, setNewEsp] = useState('');
  const [newMedico, setNewMedico] = useState({ nome: '', especialidade: '', crm: '' });
  const [newTerapia, setNewTerapia] = useState({ tipo: '', codigo_tuss: '', valor: '', requer_autorizacao: false });

  if (!data) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Carregando...</div>;

  const si = STATUS_INFO[data.status_reajuste_2026] || STATUS_INFO.pendente;

  const tabs = [
    { key: 'info', label: '📋 Dados Gerais' },
    { key: 'tabelas', label: '💰 Tabelas' },
    { key: 'especialidades', label: `🩺 Especialidades (${data.especialidades?.length || 0})` },
    { key: 'medicos', label: `👨‍⚕️ Médicos (${data.medicos?.length || 0})` },
    { key: 'terapias', label: `🧠 Terapias (${data.terapias?.length || 0})` },
    { key: 'historico', label: `📝 Histórico (${data.historico?.length || 0})` },
    { key: 'aditivos', label: `📄 Aditivos (${data.aditivos?.length || 0})` },
    { key: 'alertas', label: `🔔 Alertas (${data.alertas?.length || 0})` },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <button onClick={() => navigate('/convenios')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 20 }}>←</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: 22, fontWeight: 700 }}>{data.nome}</h1>
            <span style={{ background: si.bg, color: si.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{si.label}</span>
          </div>
          {data.razao_social && <p style={{ fontSize: 12, color: '#9ca3af', margin: 0 }}>{data.razao_social}</p>}
        </div>

        {/* Export buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          <a href={`/api/convenios/${id}/exportar/excel`} target="_blank" rel="noreferrer"
            style={{ padding: '7px 14px', background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 7, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
            ⬇ Excel
          </a>
          <a href={`/api/convenios/${id}/exportar/pdf`} target="_blank" rel="noreferrer"
            style={{ padding: '7px 14px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5', borderRadius: 7, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
            ⬇ PDF
          </a>
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} style={{ padding: '7px 14px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}>
              ✏️ Editar
            </button>
          )}
          {editing && (
            <>
              <button onClick={() => setEditing(false)} style={{ padding: '7px 14px', background: '#f3f4f6', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 12 }}>Cancelar</button>
              <button onClick={save} style={{ padding: '7px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 7, cursor: 'pointer', fontWeight: 600, fontSize: 12 }}>💾 Salvar</button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '2px solid #f3f4f6', overflowX: 'auto', flexWrap: 'nowrap' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '8px 14px', border: 'none', background: 'none', cursor: 'pointer',
            fontSize: 12.5, fontWeight: tab === t.key ? 700 : 400, whiteSpace: 'nowrap',
            color: tab === t.key ? '#1e40af' : '#6b7280',
            borderBottom: tab === t.key ? '2px solid #1e40af' : '2px solid transparent',
            marginBottom: -2
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        {/* Dados Gerais */}
        {tab === 'info' && (editing ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Input label="Nome" value={form.nome} onChange={v => setForm(f => ({ ...f, nome: v }))} />
            <Input label="CNPJ" value={form.cnpj} onChange={v => setForm(f => ({ ...f, cnpj: v }))} />
            <Input label="Razão Social" value={form.razao_social} onChange={v => setForm(f => ({ ...f, razao_social: v }))} />
            <Input label="Telefone" value={form.telefone} onChange={v => setForm(f => ({ ...f, telefone: v }))} />
            <div style={{ gridColumn: '1/-1' }}><Input label="E-mail" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} /></div>
            <Input label="Unidade Credenciada" value={form.unidade_credenciada} onChange={v => setForm(f => ({ ...f, unidade_credenciada: v }))} />
            <Input label="Vigência do Contrato (texto)" value={form.vigencia_contrato} onChange={v => setForm(f => ({ ...f, vigencia_contrato: v }))} />
            <Input label="Data Vencimento Contrato" type="date" value={form.data_vencimento_contrato || ''} onChange={v => setForm(f => ({ ...f, data_vencimento_contrato: v || null }))} />
            <Input label="Dias Alerta Vencimento" type="number" value={form.dias_alerta_vencimento} onChange={v => setForm(f => ({ ...f, dias_alerta_vencimento: parseInt(v) || 30 }))} />
            <div style={{ gridColumn: '1/-1' }}><Input label="E-mail para Alertas" value={form.email_alerta} onChange={v => setForm(f => ({ ...f, email_alerta: v }))} /></div>
            <Input label="Último Reajuste" value={form.ultimo_reajuste} onChange={v => setForm(f => ({ ...f, ultimo_reajuste: v }))} />
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Status Reajuste 2026</label>
              <select value={form.status_reajuste_2026 || 'pendente'} onChange={e => setForm(f => ({ ...f, status_reajuste_2026: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14 }}>
                {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}><Textarea label="Obs. Reajuste" value={form.obs_reajuste} onChange={v => setForm(f => ({ ...f, obs_reajuste: v }))} rows={2} /></div>
            <div style={{ gridColumn: '1/-1' }}><Input label="Endereço" value={form.endereco} onChange={v => setForm(f => ({ ...f, endereco: v }))} /></div>
            <div style={{ gridColumn: '1/-1' }}><Textarea label="Observações Gerais" value={form.observacoes} onChange={v => setForm(f => ({ ...f, observacoes: v }))} rows={3} /></div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 32px' }}>
            <Field label="CNPJ" value={data.cnpj} />
            <Field label="Vigência do Contrato" value={data.vigencia_contrato} />
            <Field label="Último Reajuste" value={data.ultimo_reajuste} />
            <Field label="Telefone" value={data.telefone} />
            <div style={{ gridColumn: '1/-1' }}><Field label="E-mail" value={data.email} /></div>
            <div style={{ gridColumn: '1/-1' }}><Field label="Endereço" value={data.endereco} /></div>
            <Field label="Unidade Credenciada" value={data.unidade_credenciada} />
            <Field label="Data Vencimento Contrato" value={data.data_vencimento_contrato ? new Date(data.data_vencimento_contrato + 'T00:00:00').toLocaleDateString('pt-BR') : null} />
            <Field label="Alerta (dias antes)" value={data.dias_alerta_vencimento ? `${data.dias_alerta_vencimento} dias` : null} />
            <Field label="E-mail Alertas" value={data.email_alerta} />
            <Field label="Prazo de Retorno" value={data.prazo_retorno} />
            <Field label="Envio de Faturamento" value={data.envio_faturamento} />
            <Field label="Pagamento da Operadora" value={data.pagamento_operadora} />
            <div style={{ gridColumn: '1/-1' }}><Field label="Obs. Reajuste 2026" value={data.obs_reajuste} /></div>
            <div style={{ gridColumn: '1/-1' }}><Field label="Observações Gerais" value={data.observacoes} /></div>
          </div>
        ))}

        {/* Tabelas */}
        {tab === 'tabelas' && (editing ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
            <Input label="Tabela de Consulta" value={form.tabela_consulta} onChange={v => setForm(f => ({ ...f, tabela_consulta: v }))} />
            <Input label="Valor CH SADT (R$)" type="number" value={form.valor_ch_sadt} onChange={v => setForm(f => ({ ...f, valor_ch_sadt: v }))} />
            <Input label="Valor CH Honorário (R$)" type="number" value={form.valor_ch_honorario} onChange={v => setForm(f => ({ ...f, valor_ch_honorario: v }))} />
            <Input label="Tabela Mat." value={form.tabela_mat} onChange={v => setForm(f => ({ ...f, tabela_mat: v }))} />
            <Input label="Tabela Med." value={form.tabela_med} onChange={v => setForm(f => ({ ...f, tabela_med: v }))} />
            <Input label="Filme m² (R$)" type="number" value={form.filme_m2} onChange={v => setForm(f => ({ ...f, filme_m2: v }))} />
            <Input label="Consulta Padrão (R$)" type="number" value={form.valor_consulta_padrao} onChange={v => setForm(f => ({ ...f, valor_consulta_padrao: v }))} />
            <div style={{ gridColumn: '1/-1' }}>
              <Textarea label="Valores Especiais por Especialidade" value={form.valor_consulta_especial} onChange={v => setForm(f => ({ ...f, valor_consulta_especial: v }))} rows={4} />
            </div>
            <Input label="Prazo de Retorno" value={form.prazo_retorno} onChange={v => setForm(f => ({ ...f, prazo_retorno: v }))} />
            <Input label="Envio de Faturamento" value={form.envio_faturamento} onChange={v => setForm(f => ({ ...f, envio_faturamento: v }))} />
            <div style={{ gridColumn: '1/-1' }}><Input label="Pagamento da Operadora" value={form.pagamento_operadora} onChange={v => setForm(f => ({ ...f, pagamento_operadora: v }))} /></div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 32px' }}>
            <Field label="Tabela de Consulta" value={data.tabela_consulta} />
            <Field label="CH SADT" value={data.valor_ch_sadt ? `R$ ${data.valor_ch_sadt}` : null} />
            <Field label="CH Honorário" value={data.valor_ch_honorario ? `R$ ${data.valor_ch_honorario}` : null} />
            <Field label="Tabela Mat." value={data.tabela_mat} />
            <Field label="Tabela Med." value={data.tabela_med} />
            <Field label="Filme m²" value={data.filme_m2 ? `R$ ${data.filme_m2}` : null} />
            <Field label="Consulta Padrão" value={data.valor_consulta_padrao ? `R$ ${data.valor_consulta_padrao.toFixed(2).replace('.', ',')}` : null} />
            <Field label="Prazo de Retorno" value={data.prazo_retorno} />
            <Field label="Envio Faturamento" value={data.envio_faturamento} />
            <Field label="Pagamento Operadora" value={data.pagamento_operadora} />
            {data.valor_consulta_especial && (
              <div style={{ gridColumn: '1/-1' }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Valores Especiais</div>
                <div style={{ background: '#f0f9ff', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#0369a1', lineHeight: 1.8 }}>{data.valor_consulta_especial}</div>
              </div>
            )}
          </div>
        ))}

        {/* Especialidades */}
        {tab === 'especialidades' && (
          <div>
            {canEdit && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                <input value={newEsp} onChange={e => setNewEsp(e.target.value)} placeholder="Nome da especialidade..."
                  style={{ flex: 1, padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 14 }}
                  onKeyDown={e => { if (e.key === 'Enter' && newEsp.trim()) { addEsp(newEsp); setNewEsp(''); } }} />
                <button onClick={() => { if (newEsp.trim()) { addEsp(newEsp); setNewEsp(''); } }}
                  style={{ padding: '8px 18px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>+ Add</button>
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {data.especialidades?.map(e => (
                <span key={e.id} style={{ background: '#eff6ff', color: '#1d4ed8', padding: '6px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {e.nome}
                  {canEdit && <button onClick={() => delEsp(e.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#93c5fd', fontSize: 14 }}>×</button>}
                </span>
              ))}
              {data.especialidades?.length === 0 && <p style={{ color: '#9ca3af' }}>Nenhuma especialidade.</p>}
            </div>
          </div>
        )}

        {/* Médicos */}
        {tab === 'medicos' && (
          <div>
            {canEdit && (
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, marginBottom: 20, alignItems: 'end' }}>
                {[['nome', 'Nome *'], ['especialidade', 'Especialidade'], ['crm', 'CRM']].map(([k, l]) => (
                  <div key={k}>
                    <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 3 }}>{l}</label>
                    <input value={newMedico[k]} onChange={e => setNewMedico(m => ({ ...m, [k]: e.target.value }))}
                      style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 13 }} />
                  </div>
                ))}
                <button onClick={() => { if (newMedico.nome) { addMedico(newMedico); setNewMedico({ nome: '', especialidade: '', crm: '' }); } }}
                  style={{ padding: '9px 16px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 700 }}>+ Add</button>
              </div>
            )}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: '#f9fafb' }}>
                {['Nome', 'Especialidade', 'CRM', ...(canEdit ? [''] : [])].map(h => (
                  <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.medicos?.map(m => (
                  <tr key={m.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                    <td style={{ padding: '9px 14px', fontSize: 14, fontWeight: 500 }}>{m.nome}</td>
                    <td style={{ padding: '9px 14px', fontSize: 13, color: '#6b7280' }}>{m.especialidade || '—'}</td>
                    <td style={{ padding: '9px 14px', fontSize: 13, color: '#6b7280' }}>{m.crm || '—'}</td>
                    {canEdit && <td style={{ padding: '9px 14px' }}>
                      <button onClick={() => delMedico(m.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 5, padding: '3px 10px', cursor: 'pointer', fontSize: 12 }}>Remover</button>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {data.medicos?.length === 0 && <p style={{ color: '#9ca3af', padding: '16px 0' }}>Nenhum médico.</p>}
          </div>
        )}

        {/* Terapias */}
        {tab === 'terapias' && (
          <div>
            {canEdit && (
              <div style={{ background: '#f9fafb', borderRadius: 8, padding: 16, marginBottom: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 8, alignItems: 'end' }}>
                  {[['tipo', 'Tipo *', 'text'], ['codigo_tuss', 'TUSS', 'text'], ['valor', 'Valor R$', 'number']].map(([k, l, t]) => (
                    <div key={k}>
                      <label style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: 3 }}>{l}</label>
                      <input type={t} value={newTerapia[k]} step={t === 'number' ? '0.01' : undefined}
                        onChange={e => setNewTerapia(m => ({ ...m, [k]: e.target.value }))}
                        style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #d1d5db', borderRadius: 6, fontSize: 13 }} />
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, paddingBottom: 2 }}>
                    <input type="checkbox" checked={newTerapia.requer_autorizacao}
                      onChange={e => setNewTerapia(m => ({ ...m, requer_autorizacao: e.target.checked }))} />
                    <label style={{ fontSize: 12 }}>Aut.</label>
                  </div>
                  <button onClick={() => { if (newTerapia.tipo) { addTerapia({ ...newTerapia, valor: newTerapia.valor ? parseFloat(newTerapia.valor) : null }); setNewTerapia({ tipo: '', codigo_tuss: '', valor: '', requer_autorizacao: false }); } }}
                    style={{ padding: '9px 14px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 700 }}>+ Add</button>
                </div>
              </div>
            )}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: '#f9fafb' }}>
                {['Tipo', 'TUSS', 'Valor', 'Autorização', ...(canEdit ? [''] : [])].map(h => (
                  <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #f3f4f6' }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.terapias?.map(t => (
                  <tr key={t.id} style={{ borderBottom: '1px solid #f9fafb' }}>
                    <td style={{ padding: '9px 14px', fontSize: 14, fontWeight: 500 }}>{t.tipo}</td>
                    <td style={{ padding: '9px 14px', fontSize: 13, color: '#6b7280' }}>{t.codigo_tuss || '—'}</td>
                    <td style={{ padding: '9px 14px', fontSize: 13, fontWeight: 600, color: t.valor ? '#16a34a' : '#9ca3af' }}>
                      {t.valor ? `R$ ${t.valor.toFixed(2).replace('.', ',')}` : '—'}
                    </td>
                    <td style={{ padding: '9px 14px', fontSize: 12 }}>
                      {t.requer_autorizacao ? <span style={{ background: '#fef3c7', color: '#d97706', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>⚠️ Sim {t.prazo_autorizacao && `(${t.prazo_autorizacao})`}</span> : <span style={{ color: '#9ca3af' }}>No ato</span>}
                    </td>
                    {canEdit && <td style={{ padding: '9px 14px' }}>
                      <button onClick={() => delTerapia(t.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 5, padding: '3px 10px', cursor: 'pointer', fontSize: 12 }}>Remover</button>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {data.terapias?.length === 0 && <p style={{ color: '#9ca3af', padding: '16px 0' }}>Nenhuma terapia.</p>}
          </div>
        )}

        {tab === 'historico' && <HistoricoTab convenioId={id} canEdit={canEdit} currentUser={user} />}
        {tab === 'aditivos' && <AditivosTab convenioId={id} canEdit={canEdit} />}
        {tab === 'alertas' && <AlertasTab convenioId={id} canEdit={canEdit} convenio={data} />}
      </div>
    </div>
  );
}
