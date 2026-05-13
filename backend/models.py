from sqlalchemy import Column, Integer, String, Float, Text, DateTime, Boolean, ForeignKey, Enum, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class UserRole(str, enum.Enum):
    admin = "admin"
    comercial = "comercial"
    atendimento = "atendimento"

class StatusReajuste(str, enum.Enum):
    ok = "ok"
    negociando = "negociando"
    aguardando = "aguardando"
    pendente = "pendente"
    suspenso = "suspenso"
    sem_reajuste = "sem_reajuste"

class TipoContato(str, enum.Enum):
    ligacao = "ligacao"
    email = "email"
    reuniao = "reuniao"
    whatsapp = "whatsapp"
    outro = "outro"

class StatusAditivo(str, enum.Enum):
    pendente = "pendente"
    em_analise = "em_analise"
    assinado = "assinado"
    vencido = "vencido"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    username = Column(String(50), unique=True, nullable=False, index=True)
    hashed_password = Column(String(200), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.atendimento)
    active = Column(Boolean, default=True)
    email = Column(String(200), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Convenio(Base):
    __tablename__ = "convenios"
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False, index=True)
    razao_social = Column(String(200))
    cnpj = Column(String(20))
    endereco = Column(Text)
    telefone = Column(String(100))
    email = Column(Text)
    unidade_credenciada = Column(String(200))
    vigencia_contrato = Column(String(50))
    data_vencimento_contrato = Column(Date, nullable=True)
    ultimo_reajuste = Column(String(50))
    status_reajuste_2026 = Column(Enum(StatusReajuste), default=StatusReajuste.pendente)
    obs_reajuste = Column(Text)
    tabela_consulta = Column(String(50))
    valor_ch_sadt = Column(Float)
    valor_ch_honorario = Column(Float)
    tabela_mat = Column(String(100))
    tabela_med = Column(String(100))
    filme_m2 = Column(Float)
    valor_consulta_padrao = Column(Float)
    valor_consulta_especial = Column(Text)
    prazo_retorno = Column(String(50))
    envio_faturamento = Column(String(100))
    pagamento_operadora = Column(String(100))
    observacoes = Column(Text)
    dias_alerta_vencimento = Column(Integer, default=30)
    email_alerta = Column(String(200), nullable=True)
    alerta_ativo = Column(Boolean, default=True)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    especialidades = relationship("Especialidade", back_populates="convenio", cascade="all, delete-orphan")
    medicos = relationship("Medico", back_populates="convenio", cascade="all, delete-orphan")
    terapias = relationship("Terapia", back_populates="convenio", cascade="all, delete-orphan")
    historico = relationship("HistoricoNegociacao", back_populates="convenio", cascade="all, delete-orphan",
                             order_by="HistoricoNegociacao.data_contato.desc()")
    aditivos = relationship("Aditivo", back_populates="convenio", cascade="all, delete-orphan",
                            order_by="Aditivo.created_at.desc()")
    alertas = relationship("AlertaAgenda", back_populates="convenio", cascade="all, delete-orphan")

class Especialidade(Base):
    __tablename__ = "especialidades"
    id = Column(Integer, primary_key=True)
    convenio_id = Column(Integer, ForeignKey("convenios.id"), nullable=False)
    nome = Column(String(100), nullable=False)
    valor_consulta = Column(Float)
    observacoes = Column(Text)
    convenio = relationship("Convenio", back_populates="especialidades")

class Medico(Base):
    __tablename__ = "medicos"
    id = Column(Integer, primary_key=True)
    convenio_id = Column(Integer, ForeignKey("convenios.id"), nullable=False)
    nome = Column(String(150), nullable=False)
    especialidade = Column(String(100))
    crm = Column(String(20))
    observacoes = Column(Text)
    convenio = relationship("Convenio", back_populates="medicos")

class Terapia(Base):
    __tablename__ = "terapias"
    id = Column(Integer, primary_key=True)
    convenio_id = Column(Integer, ForeignKey("convenios.id"), nullable=False)
    tipo = Column(String(100), nullable=False)
    codigo_tuss = Column(String(20))
    valor = Column(Float)
    requer_autorizacao = Column(Boolean, default=False)
    prazo_autorizacao = Column(String(50))
    observacoes = Column(Text)
    convenio = relationship("Convenio", back_populates="terapias")

class HistoricoNegociacao(Base):
    __tablename__ = "historico_negociacao"
    id = Column(Integer, primary_key=True, index=True)
    convenio_id = Column(Integer, ForeignKey("convenios.id"), nullable=False)
    data_contato = Column(DateTime(timezone=True), nullable=False)
    tipo_contato = Column(Enum(TipoContato), default=TipoContato.ligacao)
    responsavel = Column(String(100))
    contato_convenio = Column(String(100))
    assunto = Column(String(200))
    descricao = Column(Text)
    proximo_passo = Column(Text)
    data_proximo_contato = Column(Date, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    convenio = relationship("Convenio", back_populates="historico")
    autor = relationship("User")

class Aditivo(Base):
    __tablename__ = "aditivos"
    id = Column(Integer, primary_key=True, index=True)
    convenio_id = Column(Integer, ForeignKey("convenios.id"), nullable=False)
    titulo = Column(String(200), nullable=False)
    descricao = Column(Text)
    status = Column(Enum(StatusAditivo), default=StatusAditivo.pendente)
    data_inicio = Column(Date, nullable=True)
    data_vencimento = Column(Date, nullable=True)
    arquivo_nome = Column(String(300), nullable=True)
    arquivo_original = Column(String(300), nullable=True)
    arquivo_tamanho = Column(Integer, nullable=True)
    arquivo_tipo = Column(String(100), nullable=True)
    observacoes = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    convenio = relationship("Convenio", back_populates="aditivos")
    autor = relationship("User")

class AlertaAgenda(Base):
    __tablename__ = "alertas_agenda"
    id = Column(Integer, primary_key=True, index=True)
    convenio_id = Column(Integer, ForeignKey("convenios.id"), nullable=False)
    titulo = Column(String(200), nullable=False)
    descricao = Column(Text)
    data_alerta = Column(Date, nullable=False)
    dias_antes = Column(Integer, default=30)
    tipo = Column(String(50), default="vencimento")
    email_destino = Column(String(200))
    enviado = Column(Boolean, default=False)
    data_envio = Column(DateTime(timezone=True), nullable=True)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    convenio = relationship("Convenio", back_populates="alertas")

class ConfigEmail(Base):
    __tablename__ = "config_email"
    id = Column(Integer, primary_key=True)
    smtp_host = Column(String(200))
    smtp_port = Column(Integer, default=587)
    smtp_user = Column(String(200))
    smtp_password = Column(String(500))
    smtp_tls = Column(Boolean, default=True)
    remetente_nome = Column(String(100), default="Medsel CRM")
    remetente_email = Column(String(200))
    ativo = Column(Boolean, default=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
