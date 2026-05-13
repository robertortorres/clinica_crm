import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from sqlalchemy.orm import Session
import models
from datetime import date, timedelta
from typing import Optional

def get_config(db: Session) -> Optional[models.ConfigEmail]:
    return db.query(models.ConfigEmail).filter(models.ConfigEmail.ativo == True).first()

def send_email(db: Session, to: str, subject: str, body_html: str) -> bool:
    config = get_config(db)
    if not config or not config.smtp_host:
        return False
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{config.remetente_nome} <{config.remetente_email}>"
        msg["To"] = to
        msg.attach(MIMEText(body_html, "html", "utf-8"))
        if config.smtp_tls:
            server = smtplib.SMTP(config.smtp_host, config.smtp_port)
            server.starttls()
        else:
            server = smtplib.SMTP_SSL(config.smtp_host, config.smtp_port)
        if config.smtp_user and config.smtp_password:
            server.login(config.smtp_user, config.smtp_password)
        server.sendmail(config.remetente_email, to, msg.as_string())
        server.quit()
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {e}")
        return False

def alert_html(convenio_nome: str, titulo: str, descricao: str, data_alerta: date, tipo: str) -> str:
    tipo_label = {"vencimento": "Vencimento de Contrato", "reajuste": "Reajuste", "followup": "Follow-up"}.get(tipo, tipo)
    return f"""
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9fafb;padding:24px;border-radius:12px">
      <div style="background:#1e40af;color:#fff;padding:20px 24px;border-radius:8px;margin-bottom:20px">
        <h1 style="margin:0;font-size:20px">🏥 Medsel CRM – Alerta</h1>
        <p style="margin:4px 0 0;opacity:.8;font-size:13px">{tipo_label}</p>
      </div>
      <div style="background:#fff;padding:20px 24px;border-radius:8px;border-left:4px solid #f59e0b">
        <h2 style="color:#92400e;font-size:16px;margin:0 0 8px">{titulo}</h2>
        <p style="color:#374151;margin:0 0 12px"><strong>Convênio:</strong> {convenio_nome}</p>
        <p style="color:#374151;margin:0 0 12px"><strong>Data:</strong> {data_alerta.strftime('%d/%m/%Y')}</p>
        {f'<p style="color:#374151;margin:0">{descricao}</p>' if descricao else ''}
      </div>
      <p style="color:#9ca3af;font-size:11px;margin-top:20px;text-align:center">Medsel CRM · Gestão de Convênios</p>
    </div>
    """

def process_alerts(db: Session):
    """Run by scheduler — sends pending alerts"""
    today = date.today()
    alerts = db.query(models.AlertaAgenda).filter(
        models.AlertaAgenda.ativo == True,
        models.AlertaAgenda.enviado == False,
        models.AlertaAgenda.data_alerta <= today
    ).all()
    from datetime import datetime, timezone
    sent = 0
    for alert in alerts:
        if not alert.email_destino:
            continue
        convenio = db.query(models.Convenio).filter(models.Convenio.id == alert.convenio_id).first()
        html = alert_html(
            convenio.nome if convenio else "?",
            alert.titulo, alert.descricao or "",
            alert.data_alerta, alert.tipo
        )
        ok = send_email(db, alert.email_destino,
                        f"[Medsel CRM] {alert.titulo} – {convenio.nome if convenio else ''}",
                        html)
        if ok:
            alert.enviado = True
            alert.data_envio = datetime.now(timezone.utc)
            sent += 1
    db.commit()
    return sent

def check_and_create_contract_alerts(db: Session):
    """Create alerts for contracts expiring soon"""
    today = date.today()
    convenios = db.query(models.Convenio).filter(
        models.Convenio.ativo == True,
        models.Convenio.alerta_ativo == True,
        models.Convenio.data_vencimento_contrato != None
    ).all()
    created = 0
    for c in convenios:
        if not c.data_vencimento_contrato:
            continue
        dias = (c.data_vencimento_contrato - today).days
        alert_date = today
        if 0 <= dias <= c.dias_alerta_vencimento:
            # Check if alert already exists
            existing = db.query(models.AlertaAgenda).filter(
                models.AlertaAgenda.convenio_id == c.id,
                models.AlertaAgenda.tipo == "vencimento",
                models.AlertaAgenda.data_alerta == alert_date,
                models.AlertaAgenda.enviado == False
            ).first()
            if not existing:
                email = c.email_alerta or ""
                a = models.AlertaAgenda(
                    convenio_id=c.id,
                    titulo=f"Contrato vence em {dias} dias",
                    descricao=f"O contrato do convênio {c.nome} vence em {c.data_vencimento_contrato.strftime('%d/%m/%Y')}.",
                    data_alerta=alert_date,
                    dias_antes=c.dias_alerta_vencimento,
                    tipo="vencimento",
                    email_destino=email,
                    ativo=True
                )
                db.add(a)
                created += 1
    db.commit()
    return created
