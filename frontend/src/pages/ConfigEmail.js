import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ConfigEmail() {
  const [form, setForm] = useState({ smtp_host: '', smtp_port: 587, smtp_user: '', smtp_password: '', smtp_tls: true, remetente_nome: 'Medsel CRM', remetente_email: '', ativo: false });
  const [saved, setSaved] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [testMsg, setTestMsg] = useState('');
  const [testLoading, setTestLoading] = useState(false);

  useEffect(() => {
    axios.get('/api/config/email').then(r => setForm(prev => ({ ...prev, ...r.data, smtp_password: '' })));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.smtp_password) delete payload.smtp_password;
    await axios.put('/api/config/email', payload);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const testar = async () => {
    if (!testEmail) return;
    setTestLoading(true); setTestMsg('');
    try {
      await axios.post(`/api/config/email/testar?to=${encodeURIComponent(testEmail)}`);
      setTestMsg('✅ E-mail de teste enviado com sucesso!');
    } catch (e) {
      setTestMsg('❌ ' + (e.response?.data?.detail || 'Falha ao enviar. Verifique as configurações.'));
    } finally { setTestLoading(false); }
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Configuração de E-mail</h1>
      <p style={{ color: '#6b7280', marginBottom: 28 }}>Configure o servidor SMTP para envio de alertas automáticos</p>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <form onSubmit={save}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#374151' }}>Servidor SMTP</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
              {[['smtp_host', 'Host SMTP', 'text', 'smtp.gmail.com'], ['smtp_port', 'Porta', 'number', '587'], ['smtp_user', 'Usuário / E-mail', 'text', 'seu@email.com'], ['smtp_password', 'Senha / App Password', 'password', '••••••••']].map(([k, l, t, ph]) => (
                <div key={k} style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{l}</label>
                  <input type={t} value={form[k] || ''} placeholder={ph}
                    onChange={e => setForm(f => ({ ...f, [k]: t === 'number' ? parseInt(e.target.value) || 587 : e.target.value }))}
                    style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #d1d5db', borderRadius: 7, fontSize: 14 }} />
                </div>
              ))}
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 700, margin: '20px 0 16px', color: '#374151' }}>Remetente</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
              {[['remetente_nome', 'Nome do Remetente', 'Medsel CRM'], ['remetente_email', 'E-mail do Remetente', 'noreply@medsel.com.br']].map(([k, l, ph]) => (
                <div key={k} style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{l}</label>
                  <input value={form[k] || ''} placeholder={ph}
                    onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                    style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #d1d5db', borderRadius: 7, fontSize: 14 }} />
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.smtp_tls} onChange={e => setForm(f => ({ ...f, smtp_tls: e.target.checked }))} />
                <span style={{ fontSize: 14, fontWeight: 500 }}>Usar TLS/STARTTLS</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.ativo} onChange={e => setForm(f => ({ ...f, ativo: e.target.checked }))} />
                <span style={{ fontSize: 14, fontWeight: 500, color: form.ativo ? '#16a34a' : '#9ca3af' }}>
                  {form.ativo ? '✅ Envio de e-mails ativado' : '⬜ Envio de e-mails desativado'}
                </span>
              </label>
            </div>

            <button type="submit" style={{ padding: '10px 24px', background: '#1e40af', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
              Salvar Configurações
            </button>
            {saved && <span style={{ marginLeft: 14, color: '#16a34a', fontWeight: 600, fontSize: 13 }}>✅ Salvo!</span>}
          </form>
        </div>

        <div>
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🧪 Testar Envio</h2>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 5 }}>E-mail de destino</label>
              <input type="email" value={testEmail} onChange={e => setTestEmail(e.target.value)}
                placeholder="teste@email.com"
                style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #d1d5db', borderRadius: 7, fontSize: 14 }} />
            </div>
            <button onClick={testar} disabled={testLoading || !testEmail}
              style={{ width: '100%', padding: '9px', background: testLoading ? '#93c5fd' : '#0891b2', color: '#fff', border: 'none', borderRadius: 7, cursor: testLoading ? 'default' : 'pointer', fontWeight: 700, fontSize: 13 }}>
              {testLoading ? '⏳ Enviando...' : '📧 Enviar E-mail de Teste'}
            </button>
            {testMsg && (
              <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 6, background: testMsg.startsWith('✅') ? '#f0fdf4' : '#fef2f2', color: testMsg.startsWith('✅') ? '#16a34a' : '#dc2626', fontSize: 13 }}>
                {testMsg}
              </div>
            )}
          </div>

          <div style={{ background: '#fffbeb', borderRadius: 12, padding: 20, border: '1px solid #fde68a' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#92400e', marginBottom: 10 }}>💡 Dicas</h3>
            <ul style={{ fontSize: 12, color: '#78350f', lineHeight: 1.8, paddingLeft: 16 }}>
              <li><strong>Gmail:</strong> smtp.gmail.com, porta 587, TLS ativado. Use uma "Senha de App" (não a senha normal).</li>
              <li><strong>Outlook:</strong> smtp.office365.com, porta 587</li>
              <li><strong>Alertas automáticos</strong> são verificados a cada 6 horas.</li>
              <li>Configure a data de vencimento em cada convênio para receber alertas automáticos.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
