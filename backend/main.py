from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.responses import StreamingResponse, FileResponse
from sqlalchemy.orm import Session
from datetime import timedelta, datetime, timezone
from typing import Optional, List
import models, schemas, auth, crud, email_service, export_service
from database import engine, get_db
import os, io, uuid, shutil

UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Medsel Convênios CRM", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Scheduler for email alerts
try:
    from apscheduler.schedulers.background import BackgroundScheduler
    from database import SessionLocal

    def run_alert_job():
        db = SessionLocal()
        try:
            email_service.check_and_create_contract_alerts(db)
            email_service.process_alerts(db)
        finally:
            db.close()

    scheduler = BackgroundScheduler()
    scheduler.add_job(run_alert_job, "interval", hours=6, id="alert_job")
    scheduler.start()
except Exception as e:
    print(f"[SCHEDULER] Could not start: {e}")

@app.on_event("startup")
def startup_event():
    db = next(get_db())
    crud.create_default_admin(db)

# ── Auth ──────────────────────────────────────────────────────────────────────
@app.post("/api/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Usuário ou senha incorretos")
    token = auth.create_access_token({"sub": user.username}, expires_delta=timedelta(minutes=480))
    return {"access_token": token, "token_type": "bearer", "role": user.role, "name": user.name}

@app.get("/api/auth/me", response_model=schemas.UserOut)
def me(current_user=Depends(auth.get_current_user)):
    return current_user

# ── Usuários ──────────────────────────────────────────────────────────────────
@app.get("/api/usuarios", response_model=list[schemas.UserOut])
def list_users(db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    return crud.get_users(db)

@app.post("/api/usuarios", response_model=schemas.UserOut)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    if crud.get_user_by_username(db, user.username):
        raise HTTPException(status_code=400, detail="Username já existe")
    return crud.create_user(db, user)

@app.put("/api/usuarios/{user_id}", response_model=schemas.UserOut)
def update_user(user_id: int, user: schemas.UserUpdate, db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    return crud.update_user(db, user_id, user)

@app.delete("/api/usuarios/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    crud.delete_user(db, user_id)
    return {"ok": True}

# ── Convênios ─────────────────────────────────────────────────────────────────
@app.get("/api/convenios", response_model=list[schemas.ConvenioOut])
def list_convenios(db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    return crud.get_convenios(db)

@app.get("/api/convenios/{convenio_id}", response_model=schemas.ConvenioDetail)
def get_convenio(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    c = crud.get_convenio(db, convenio_id)
    if not c:
        raise HTTPException(404, "Convênio não encontrado")
    return c

@app.post("/api/convenios", response_model=schemas.ConvenioOut)
def create_convenio(convenio: schemas.ConvenioCreate, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    return crud.create_convenio(db, convenio)

@app.put("/api/convenios/{convenio_id}", response_model=schemas.ConvenioOut)
def update_convenio(convenio_id: int, convenio: schemas.ConvenioUpdate, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    return crud.update_convenio(db, convenio_id, convenio)

@app.delete("/api/convenios/{convenio_id}")
def delete_convenio(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    crud.delete_convenio(db, convenio_id)
    return {"ok": True}

# ── Especialidades ────────────────────────────────────────────────────────────
@app.post("/api/convenios/{convenio_id}/especialidades", response_model=schemas.EspecialidadeOut)
def add_especialidade(convenio_id: int, esp: schemas.EspecialidadeCreate, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    return crud.add_especialidade(db, convenio_id, esp)

@app.delete("/api/especialidades/{esp_id}")
def delete_especialidade(esp_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    crud.delete_especialidade(db, esp_id)
    return {"ok": True}

# ── Médicos ───────────────────────────────────────────────────────────────────
@app.post("/api/convenios/{convenio_id}/medicos", response_model=schemas.MedicoOut)
def add_medico(convenio_id: int, medico: schemas.MedicoCreate, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    return crud.add_medico(db, convenio_id, medico)

@app.delete("/api/medicos/{medico_id}")
def delete_medico(medico_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    crud.delete_medico(db, medico_id)
    return {"ok": True}

# ── Terapias ──────────────────────────────────────────────────────────────────
@app.post("/api/convenios/{convenio_id}/terapias", response_model=schemas.TerapiaOut)
def add_terapia(convenio_id: int, terapia: schemas.TerapiaCreate, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    return crud.add_terapia(db, convenio_id, terapia)

@app.delete("/api/terapias/{terapia_id}")
def delete_terapia(terapia_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    crud.delete_terapia(db, terapia_id)
    return {"ok": True}

# ── Reajustes ─────────────────────────────────────────────────────────────────
@app.get("/api/reajustes", response_model=list[schemas.ReajusteOut])
def list_reajustes(db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    return crud.get_reajustes(db)

@app.put("/api/convenios/{convenio_id}/reajuste", response_model=schemas.ConvenioOut)
def update_reajuste(convenio_id: int, data: schemas.ReajusteUpdate, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    return crud.update_reajuste(db, convenio_id, data)

# ── Dashboard ─────────────────────────────────────────────────────────────────
@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    return crud.get_dashboard_stats(db)

# ── Histórico de Negociações ──────────────────────────────────────────────────
@app.get("/api/convenios/{convenio_id}/historico", response_model=list[schemas.HistoricoOut])
def list_historico(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    items = db.query(models.HistoricoNegociacao).filter(
        models.HistoricoNegociacao.convenio_id == convenio_id
    ).order_by(models.HistoricoNegociacao.data_contato.desc()).all()
    result = []
    for h in items:
        d = schemas.HistoricoOut.from_orm(h)
        d.autor_nome = h.autor.name if h.autor else None
        result.append(d)
    return result

@app.post("/api/convenios/{convenio_id}/historico", response_model=schemas.HistoricoOut)
def add_historico(convenio_id: int, data: schemas.HistoricoCreate,
                  db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    h = models.HistoricoNegociacao(
        convenio_id=convenio_id,
        created_by=current_user.id,
        **data.dict()
    )
    db.add(h)
    db.commit()
    db.refresh(h)
    out = schemas.HistoricoOut.from_orm(h)
    out.autor_nome = current_user.name
    return out

@app.put("/api/historico/{historico_id}", response_model=schemas.HistoricoOut)
def update_historico(historico_id: int, data: schemas.HistoricoCreate,
                     db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    h = db.query(models.HistoricoNegociacao).filter(models.HistoricoNegociacao.id == historico_id).first()
    if not h:
        raise HTTPException(404, "Registro não encontrado")
    for k, v in data.dict().items():
        setattr(h, k, v)
    db.commit()
    db.refresh(h)
    out = schemas.HistoricoOut.from_orm(h)
    out.autor_nome = h.autor.name if h.autor else None
    return out

@app.delete("/api/historico/{historico_id}")
def delete_historico(historico_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    h = db.query(models.HistoricoNegociacao).filter(models.HistoricoNegociacao.id == historico_id).first()
    if h:
        db.delete(h)
        db.commit()
    return {"ok": True}

# ── Aditivos / Contratos ──────────────────────────────────────────────────────
@app.get("/api/convenios/{convenio_id}/aditivos", response_model=list[schemas.AditivoOut])
def list_aditivos(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    items = db.query(models.Aditivo).filter(models.Aditivo.convenio_id == convenio_id).all()
    result = []
    for a in items:
        d = schemas.AditivoOut.from_orm(a)
        d.autor_nome = a.autor.name if a.autor else None
        result.append(d)
    return result

@app.post("/api/convenios/{convenio_id}/aditivos", response_model=schemas.AditivoOut)
def create_aditivo(convenio_id: int, data: schemas.AditivoCreate,
                   db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    a = models.Aditivo(convenio_id=convenio_id, created_by=current_user.id, **data.dict())
    db.add(a)
    db.commit()
    db.refresh(a)
    out = schemas.AditivoOut.from_orm(a)
    out.autor_nome = current_user.name
    return out

@app.put("/api/aditivos/{aditivo_id}", response_model=schemas.AditivoOut)
def update_aditivo(aditivo_id: int, data: schemas.AditivoCreate,
                   db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    a = db.query(models.Aditivo).filter(models.Aditivo.id == aditivo_id).first()
    if not a:
        raise HTTPException(404, "Aditivo não encontrado")
    for k, v in data.dict().items():
        setattr(a, k, v)
    db.commit()
    db.refresh(a)
    out = schemas.AditivoOut.from_orm(a)
    out.autor_nome = a.autor.name if a.autor else None
    return out

@app.post("/api/aditivos/{aditivo_id}/upload")
async def upload_aditivo_file(aditivo_id: int, file: UploadFile = File(...),
                               db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    a = db.query(models.Aditivo).filter(models.Aditivo.id == aditivo_id).first()
    if not a:
        raise HTTPException(404, "Aditivo não encontrado")
    allowed = ["application/pdf", "application/msword",
               "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
               "image/png", "image/jpeg"]
    if file.content_type not in allowed:
        raise HTTPException(400, "Tipo de arquivo não permitido. Use PDF, Word ou imagem.")
    # Delete old file
    if a.arquivo_nome:
        old_path = os.path.join(UPLOAD_DIR, a.arquivo_nome)
        if os.path.exists(old_path):
            os.remove(old_path)
    ext = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    a.arquivo_nome = unique_name
    a.arquivo_original = file.filename
    a.arquivo_tamanho = len(content)
    a.arquivo_tipo = file.content_type
    db.commit()
    return {"arquivo_nome": unique_name, "arquivo_original": file.filename, "tamanho": len(content)}

@app.get("/api/aditivos/{aditivo_id}/download")
def download_aditivo_file(aditivo_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    a = db.query(models.Aditivo).filter(models.Aditivo.id == aditivo_id).first()
    if not a or not a.arquivo_nome:
        raise HTTPException(404, "Arquivo não encontrado")
    file_path = os.path.join(UPLOAD_DIR, a.arquivo_nome)
    if not os.path.exists(file_path):
        raise HTTPException(404, "Arquivo não encontrado no servidor")
    return FileResponse(file_path, filename=a.arquivo_original or a.arquivo_nome,
                        media_type=a.arquivo_tipo or "application/octet-stream")

@app.delete("/api/aditivos/{aditivo_id}")
def delete_aditivo(aditivo_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    a = db.query(models.Aditivo).filter(models.Aditivo.id == aditivo_id).first()
    if a:
        if a.arquivo_nome:
            p = os.path.join(UPLOAD_DIR, a.arquivo_nome)
            if os.path.exists(p):
                os.remove(p)
        db.delete(a)
        db.commit()
    return {"ok": True}

# ── Alertas de Agenda ────────────────────────────────────────────────────────
@app.get("/api/convenios/{convenio_id}/alertas", response_model=list[schemas.AlertaOut])
def list_alertas(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    return db.query(models.AlertaAgenda).filter(models.AlertaAgenda.convenio_id == convenio_id).all()

@app.get("/api/alertas/pendentes")
def alertas_pendentes(db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    from datetime import date
    today = date.today()
    from sqlalchemy import func as sqlfunc
    items = db.query(models.AlertaAgenda, models.Convenio).join(
        models.Convenio, models.AlertaAgenda.convenio_id == models.Convenio.id
    ).filter(
        models.AlertaAgenda.ativo == True,
        models.AlertaAgenda.enviado == False,
        models.AlertaAgenda.data_alerta >= today
    ).order_by(models.AlertaAgenda.data_alerta).limit(20).all()
    return [{"id": a.id, "convenio_nome": c.nome, "titulo": a.titulo,
             "data_alerta": str(a.data_alerta), "tipo": a.tipo, "enviado": a.enviado} for a, c in items]

@app.post("/api/convenios/{convenio_id}/alertas", response_model=schemas.AlertaOut)
def create_alerta(convenio_id: int, data: schemas.AlertaCreate,
                  db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    a = models.AlertaAgenda(convenio_id=convenio_id, **data.dict())
    db.add(a)
    db.commit()
    db.refresh(a)
    return a

@app.delete("/api/alertas/{alerta_id}")
def delete_alerta(alerta_id: int, db: Session = Depends(get_db), current_user=Depends(auth.require_comercial)):
    a = db.query(models.AlertaAgenda).filter(models.AlertaAgenda.id == alerta_id).first()
    if a:
        db.delete(a)
        db.commit()
    return {"ok": True}

@app.post("/api/alertas/disparar-agora")
def trigger_alerts_now(db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    created = email_service.check_and_create_contract_alerts(db)
    sent = email_service.process_alerts(db)
    return {"alertas_criados": created, "emails_enviados": sent}

# ── Config E-mail ─────────────────────────────────────────────────────────────
@app.get("/api/config/email", response_model=schemas.ConfigEmailOut)
def get_email_config(db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    cfg = db.query(models.ConfigEmail).first()
    if not cfg:
        cfg = models.ConfigEmail(smtp_port=587, smtp_tls=True, remetente_nome="Medsel CRM", ativo=False)
        db.add(cfg)
        db.commit()
        db.refresh(cfg)
    return cfg

@app.put("/api/config/email", response_model=schemas.ConfigEmailOut)
def update_email_config(data: schemas.ConfigEmailUpdate, db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    cfg = db.query(models.ConfigEmail).first()
    if not cfg:
        cfg = models.ConfigEmail()
        db.add(cfg)
    for k, v in data.dict(exclude_none=True).items():
        setattr(cfg, k, v)
    db.commit()
    db.refresh(cfg)
    return cfg

@app.post("/api/config/email/testar")
def test_email(to: str = Query(...), db: Session = Depends(get_db), current_user=Depends(auth.require_admin)):
    ok = email_service.send_email(db, to, "Teste — Medsel CRM",
        "<h2>✅ Configuração de e-mail funcionando!</h2><p>Medsel CRM está configurado corretamente.</p>")
    if not ok:
        raise HTTPException(400, "Falha ao enviar e-mail. Verifique as configurações SMTP.")
    return {"ok": True, "message": f"E-mail enviado para {to}"}

# ── Exportação ────────────────────────────────────────────────────────────────
@app.get("/api/convenios/{convenio_id}/exportar/excel")
def export_excel(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    c = crud.get_convenio(db, convenio_id)
    if not c:
        raise HTTPException(404, "Convênio não encontrado")
    data = export_service.export_convenio_excel(c)
    nome = c.nome.replace(" ", "_").replace("/", "-")
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=Ficha_{nome}.xlsx"}
    )

@app.get("/api/convenios/{convenio_id}/exportar/pdf")
def export_pdf(convenio_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    c = crud.get_convenio(db, convenio_id)
    if not c:
        raise HTTPException(404, "Convênio não encontrado")
    data = export_service.export_convenio_pdf(c)
    nome = c.nome.replace(" ", "_").replace("/", "-")
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=Ficha_{nome}.pdf"}
    )

# ── Comparativo ────────────────────────────────────────────────────────────────
@app.get("/api/comparativo")
def comparativo(especialidade: str = Query(...), db: Session = Depends(get_db),
                current_user=Depends(auth.get_current_user)):
    esp_lower = especialidade.lower()
    convenios = db.query(models.Convenio).filter(models.Convenio.ativo == True).all()
    result = []
    for c in convenios:
        for e in c.especialidades:
            if esp_lower in e.nome.lower():
                result.append({
                    "convenio_id": c.id,
                    "convenio_nome": c.nome,
                    "especialidade": e.nome,
                    "valor_consulta": e.valor_consulta or c.valor_consulta_padrao,
                    "fonte": "Especialidade" if e.valor_consulta else "Consulta padrão"
                })
                break
        else:
            # Check via terapias for therapy comparisons
            for t in c.terapias:
                if esp_lower in t.tipo.lower():
                    result.append({
                        "convenio_id": c.id,
                        "convenio_nome": c.nome,
                        "especialidade": t.tipo,
                        "valor_consulta": t.valor,
                        "fonte": f"Terapia [{t.codigo_tuss or '—'}]"
                    })
                    break
    result.sort(key=lambda x: x.get("valor_consulta") or 0, reverse=True)
    return {"especialidade": especialidade, "total": len(result), "items": result}

@app.get("/api/comparativo/exportar/excel")
def export_comparativo(especialidade: str = Query(...), db: Session = Depends(get_db),
                        current_user=Depends(auth.get_current_user)):
    data_resp = comparativo(especialidade, db, current_user)
    data = export_service.export_comparativo_excel(especialidade, data_resp["items"])
    esp_safe = especialidade.replace(" ", "_").replace("/", "-")
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=Comparativo_{esp_safe}.xlsx"}
    )

@app.get("/api/especialidades/todas")
def todas_especialidades(db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    """Return unique list of all specialty names for autocomplete"""
    esps = db.query(models.Especialidade.nome).distinct().order_by(models.Especialidade.nome).all()
    terapias = db.query(models.Terapia.tipo).distinct().order_by(models.Terapia.tipo).all()
    names = sorted(set([e[0] for e in esps] + [t[0] for t in terapias]))
    return names
