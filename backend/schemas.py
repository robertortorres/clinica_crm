from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date
from models import UserRole, StatusReajuste, TipoContato, StatusAditivo

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str

class UserCreate(BaseModel):
    name: str
    username: str
    password: str
    role: UserRole = UserRole.atendimento
    email: Optional[str] = None

class UserUpdate(BaseModel):
    name: Optional[str] = None
    password: Optional[str] = None
    role: Optional[UserRole] = None
    active: Optional[bool] = None
    email: Optional[str] = None

class UserOut(BaseModel):
    id: int
    name: str
    username: str
    role: UserRole
    active: bool
    email: Optional[str] = None
    created_at: datetime
    class Config: from_attributes = True

class EspecialidadeCreate(BaseModel):
    nome: str
    valor_consulta: Optional[float] = None
    observacoes: Optional[str] = None

class EspecialidadeOut(BaseModel):
    id: int
    nome: str
    valor_consulta: Optional[float] = None
    observacoes: Optional[str] = None
    class Config: from_attributes = True

class MedicoCreate(BaseModel):
    nome: str
    especialidade: Optional[str] = None
    crm: Optional[str] = None
    observacoes: Optional[str] = None

class MedicoOut(BaseModel):
    id: int
    nome: str
    especialidade: Optional[str] = None
    crm: Optional[str] = None
    observacoes: Optional[str] = None
    class Config: from_attributes = True

class TerapiaCreate(BaseModel):
    tipo: str
    codigo_tuss: Optional[str] = None
    valor: Optional[float] = None
    requer_autorizacao: bool = False
    prazo_autorizacao: Optional[str] = None
    observacoes: Optional[str] = None

class TerapiaOut(BaseModel):
    id: int
    tipo: str
    codigo_tuss: Optional[str] = None
    valor: Optional[float] = None
    requer_autorizacao: bool
    prazo_autorizacao: Optional[str] = None
    observacoes: Optional[str] = None
    class Config: from_attributes = True

# ── Histórico ─────────────────────────────────────────────────────────────────
class HistoricoCreate(BaseModel):
    data_contato: datetime
    tipo_contato: TipoContato = TipoContato.ligacao
    responsavel: Optional[str] = None
    contato_convenio: Optional[str] = None
    assunto: Optional[str] = None
    descricao: Optional[str] = None
    proximo_passo: Optional[str] = None
    data_proximo_contato: Optional[date] = None

class HistoricoOut(BaseModel):
    id: int
    convenio_id: int
    data_contato: datetime
    tipo_contato: TipoContato
    responsavel: Optional[str] = None
    contato_convenio: Optional[str] = None
    assunto: Optional[str] = None
    descricao: Optional[str] = None
    proximo_passo: Optional[str] = None
    data_proximo_contato: Optional[date] = None
    created_at: datetime
    autor_nome: Optional[str] = None
    class Config: from_attributes = True

# ── Aditivos ──────────────────────────────────────────────────────────────────
class AditivoCreate(BaseModel):
    titulo: str
    descricao: Optional[str] = None
    status: StatusAditivo = StatusAditivo.pendente
    data_inicio: Optional[date] = None
    data_vencimento: Optional[date] = None
    observacoes: Optional[str] = None

class AditivoOut(BaseModel):
    id: int
    convenio_id: int
    titulo: str
    descricao: Optional[str] = None
    status: StatusAditivo
    data_inicio: Optional[date] = None
    data_vencimento: Optional[date] = None
    arquivo_nome: Optional[str] = None
    arquivo_original: Optional[str] = None
    arquivo_tamanho: Optional[int] = None
    arquivo_tipo: Optional[str] = None
    observacoes: Optional[str] = None
    created_at: datetime
    autor_nome: Optional[str] = None
    class Config: from_attributes = True

# ── Alertas ───────────────────────────────────────────────────────────────────
class AlertaCreate(BaseModel):
    titulo: str
    descricao: Optional[str] = None
    data_alerta: date
    dias_antes: int = 30
    tipo: str = "vencimento"
    email_destino: Optional[str] = None

class AlertaOut(BaseModel):
    id: int
    convenio_id: int
    titulo: str
    descricao: Optional[str] = None
    data_alerta: date
    dias_antes: int
    tipo: str
    email_destino: Optional[str] = None
    enviado: bool
    data_envio: Optional[datetime] = None
    ativo: bool
    created_at: datetime
    class Config: from_attributes = True

# ── Config Email ──────────────────────────────────────────────────────────────
class ConfigEmailUpdate(BaseModel):
    smtp_host: Optional[str] = None
    smtp_port: Optional[int] = None
    smtp_user: Optional[str] = None
    smtp_password: Optional[str] = None
    smtp_tls: Optional[bool] = None
    remetente_nome: Optional[str] = None
    remetente_email: Optional[str] = None
    ativo: Optional[bool] = None

class ConfigEmailOut(BaseModel):
    id: int
    smtp_host: Optional[str] = None
    smtp_port: Optional[int] = None
    smtp_user: Optional[str] = None
    smtp_tls: Optional[bool] = None
    remetente_nome: Optional[str] = None
    remetente_email: Optional[str] = None
    ativo: bool
    class Config: from_attributes = True

# ── Convênio ──────────────────────────────────────────────────────────────────
class ConvenioCreate(BaseModel):
    nome: str
    razao_social: Optional[str] = None
    cnpj: Optional[str] = None
    endereco: Optional[str] = None
    telefone: Optional[str] = None
    email: Optional[str] = None
    unidade_credenciada: Optional[str] = None
    vigencia_contrato: Optional[str] = None
    data_vencimento_contrato: Optional[date] = None
    ultimo_reajuste: Optional[str] = None
    status_reajuste_2026: StatusReajuste = StatusReajuste.pendente
    obs_reajuste: Optional[str] = None
    tabela_consulta: Optional[str] = None
    valor_ch_sadt: Optional[float] = None
    valor_ch_honorario: Optional[float] = None
    tabela_mat: Optional[str] = None
    tabela_med: Optional[str] = None
    filme_m2: Optional[float] = None
    valor_consulta_padrao: Optional[float] = None
    valor_consulta_especial: Optional[str] = None
    prazo_retorno: Optional[str] = None
    envio_faturamento: Optional[str] = None
    pagamento_operadora: Optional[str] = None
    observacoes: Optional[str] = None
    dias_alerta_vencimento: Optional[int] = 30
    email_alerta: Optional[str] = None
    alerta_ativo: Optional[bool] = True

class ConvenioUpdate(ConvenioCreate):
    nome: Optional[str] = None
    ativo: Optional[bool] = None

class ConvenioOut(BaseModel):
    id: int
    nome: str
    razao_social: Optional[str] = None
    cnpj: Optional[str] = None
    telefone: Optional[str] = None
    email: Optional[str] = None
    vigencia_contrato: Optional[str] = None
    data_vencimento_contrato: Optional[date] = None
    ultimo_reajuste: Optional[str] = None
    status_reajuste_2026: StatusReajuste
    obs_reajuste: Optional[str] = None
    valor_consulta_padrao: Optional[float] = None
    dias_alerta_vencimento: Optional[int] = None
    email_alerta: Optional[str] = None
    alerta_ativo: Optional[bool] = None
    ativo: bool
    created_at: datetime
    class Config: from_attributes = True

class ConvenioDetail(ConvenioOut):
    endereco: Optional[str] = None
    unidade_credenciada: Optional[str] = None
    tabela_consulta: Optional[str] = None
    valor_ch_sadt: Optional[float] = None
    valor_ch_honorario: Optional[float] = None
    tabela_mat: Optional[str] = None
    tabela_med: Optional[str] = None
    filme_m2: Optional[float] = None
    valor_consulta_especial: Optional[str] = None
    prazo_retorno: Optional[str] = None
    envio_faturamento: Optional[str] = None
    pagamento_operadora: Optional[str] = None
    observacoes: Optional[str] = None
    especialidades: List[EspecialidadeOut] = []
    medicos: List[MedicoOut] = []
    terapias: List[TerapiaOut] = []
    historico: List[HistoricoOut] = []
    aditivos: List[AditivoOut] = []
    alertas: List[AlertaOut] = []
    class Config: from_attributes = True

class ReajusteOut(BaseModel):
    id: int
    nome: str
    ultimo_reajuste: Optional[str] = None
    status_reajuste_2026: StatusReajuste
    obs_reajuste: Optional[str] = None
    class Config: from_attributes = True

class ReajusteUpdate(BaseModel):
    ultimo_reajuste: Optional[str] = None
    status_reajuste_2026: Optional[StatusReajuste] = None
    obs_reajuste: Optional[str] = None

# ── Comparativo ───────────────────────────────────────────────────────────────
class ComparativoItem(BaseModel):
    convenio_id: int
    convenio_nome: str
    especialidade: str
    valor_consulta: Optional[float] = None

class ComparativoResponse(BaseModel):
    especialidade: str
    convenios: List[ComparativoItem]
