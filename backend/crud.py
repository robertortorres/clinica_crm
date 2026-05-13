from sqlalchemy.orm import Session
from sqlalchemy import func
import models, schemas, auth
from typing import Optional

def create_default_admin(db: Session):
    existing = db.query(models.User).filter(models.User.username == "admin").first()
    if not existing:
        admin = models.User(
            name="Administrador",
            username="admin",
            hashed_password=auth.get_password_hash("admin123"),
            role=models.UserRole.admin
        )
        db.add(admin)
        db.commit()
        # Seed convenios from Excel data
        seed_convenios(db)

def seed_convenios(db: Session):
    if db.query(models.Convenio).count() > 0:
        return
    
    convenios_data = [
        {
            "nome": "ALLIANZ", "razao_social": "AWP SERVICE BRASIL LTDA",
            "cnpj": "52.910.023/0001-37",
            "endereco": "Rua José Versolato, 101 5º e 9º - São Bernardo do Campo",
            "telefone": "55 11 4346-6085",
            "email": "vera.gregorio@allianz.com / Roberta.souza@allianz.com",
            "vigencia_contrato": "18/02/2019", "ultimo_reajuste": "02/06/2025",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.45, "valor_ch_honorario": 0.54,
            "valor_consulta_padrao": 108.00,
            "valor_consulta_especial": "Neuro/Psiquiatra/Cardio/Endocrino/Pneumo: R$115,00",
            "prazo_retorno": "Por CRM", "envio_faturamento": "Conforme cronograma",
            "especialidades_list": ["Angiologia/Vascular","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Medicina de Família","Neurologia","Nutricionista","Oftalmologia","Ortopedia","Otorrinolaringologia","Pediatria","Pneumologia","Psicologia","Psiquiatria","Psiquiatria Infantil"],
            "terapias_list": [
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50000462", "valor": 65.00},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 65.00},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 65.00},
            ]
        },
        {
            "nome": "ASSEFAZ", "razao_social": "FUNDAÇÃO ASSISTENCIAL DOS SERVIDORES DO MINISTÉRIO DA FAZENDA",
            "cnpj": "00.628.107/0001-89",
            "telefone": "(11) 3322-4100", "email": "liliany.gomes@assefaz.org.br / taubate.sp@assefaz.org.br",
            "vigencia_contrato": "01/09/2015", "ultimo_reajuste": "30/10/2024",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "CBHPM 5ª Edição (2008)", "valor_ch_sadt": 12.25,
            "tabela_mat": "Brasindice", "tabela_med": "Brasindice",
            "valor_consulta_padrao": 87.65,
            "valor_consulta_especial": "Pediatria/Psiquiatria/Geriatria/Neurologista/Pneumologista: R$105,00",
            "prazo_retorno": "15 dias por CRM", "envio_faturamento": "Até dia 03 útil do mês",
            "pagamento_operadora": "Dia 20 mês subsequente",
            "especialidades_list": ["Acupuntura","Alergologia","Angiologia","Cardiologia","Cirurgia da Mão","Cirurgia Vascular","Clínica Médica","Coloproctologia","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia e Obstetrícia","Mastologia","Neurologia","Oftalmologia"],
            "terapias_list": [
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50000462", "valor": 51.00},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 45.90},
                {"tipo": "Fisioterapia", "codigo_tuss": "50000144", "valor": 51.00},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 51.00},
            ]
        },
        {
            "nome": "ATIVIA", "razao_social": "ATIVIA - COOPERATIVA DE SERVIÇOS MÉDICOS E HOSPITALARES",
            "cnpj": "69.289.171/0001-89",
            "endereco": "Av. Prefeito José Cristovão Arouca, 35 Centro - Jacareí",
            "telefone": "3954-3954", "email": "coordenacao.crd@ativia.com.br",
            "vigencia_contrato": "01/05/2015", "ultimo_reajuste": "15/08/2024",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.32,
            "valor_consulta_padrao": 82.00,
            "valor_consulta_especial": "Endocrino/Gastro/Vascular: R$80 | Neuro/Psiq.Infantil/Otorrino: R$120 | Geriatria/Psiquiatria/Pneumo: R$100 | Genética: R$350",
            "prazo_retorno": "30 dias por CRM", "envio_faturamento": "01 e 15 de cada mês",
            "pagamento_operadora": "Dia 17 mês subsequente",
            "especialidades_list": ["Angiologia/Vascular","Cardiologia","Dermatologia","Endocrinologia","Endocrinologia Infantil","Fonoaudiologia","Genética Médica","Geriatria","Ginecologia","Neurologia","Nutrição","Oftalmologia","Ortopedia","Otorrinolaringologia","Pediatria","Pneumologia","Psicologia","Psiquiatria","Reumatologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 37.00},
            ]
        },
        {
            "nome": "BRADESCO", "razao_social": "BRADESCO SAÚDE - OPERADORA DE PLANOS S/A",
            "cnpj": "92.693.118/0001-60",
            "endereco": "Av. Alphaville, 779",
            "telefone": "12 3921-4244 / 4004-4580",
            "email": "denise.o.lima@bradescoseguros.com.br",
            "vigencia_contrato": "30/12/2021", "ultimo_reajuste": "01/02/2026",
            "status_reajuste_2026": models.StatusReajuste.ok,
            "tabela_consulta": "Própria", "valor_consulta_padrao": 140.00,
            "valor_consulta_especial": "Genética Médica: R$407,26 (Código 10106014)",
            "prazo_retorno": "15 dias", "envio_faturamento": "Dia 15 e dia 22",
            "pagamento_operadora": "45 dias após entrega",
            "especialidades_list": ["Angiologia/Vascular","Endocrinologia","Endocrinologia Infantil","Genética Médica","Neurologia","Psiquiatria","Psiquiatria Infantil"],
            "terapias_list": []
        },
        {
            "nome": "DONA SAÚDE", "razao_social": "Dona Saúde Clínica Ltda",
            "cnpj": "30.505.523/0001-50",
            "endereco": "Praça Visconde de Mauá, 29 Sala 504 Centro - Santos",
            "telefone": "13 99129-9039",
            "vigencia_contrato": "17/09/2024",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "Própria", "valor_consulta_padrao": 96.00,
            "valor_consulta_especial": "Psiquiatria/Neurologia/Geriatria/Pneumologia/Endocrino Pediátrico/Reumatologia: R$130 | Genética: R$400",
            "prazo_retorno": "30 dias",
            "especialidades_list": ["Angiologia/Vascular","Cardiologia","Cardiovascular","Clínica Médica","Dermatologia","Endocrinologia","Endocrinologia Infantil","Fonoaudiologia","Genética Médica","Gastroenterologia","Geriatria","Ginecologia","Neurologia","Nutrição","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "10101012", "valor": 96.00},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50000462", "valor": 96.00, "requer_autorizacao": True, "observacoes": "Beneficiário traz a guia autorizada"},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 96.00, "requer_autorizacao": True, "observacoes": "Beneficiário traz a guia autorizada"},
            ]
        },
        {
            "nome": "ECONOMUS SJC", "razao_social": "ECONOMUS INSTITUTO DE SEGURIDADE SOCIAL",
            "cnpj": "49.320.799/0001-92",
            "telefone": "(11) 3464-7729 / 0800 149 8000", "email": "credenciamento.economus@benner.com.br",
            "vigencia_contrato": "01/03/2016", "ultimo_reajuste": "01/03/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Negociando - cobre e-mail 07/05",
            "tabela_consulta": "Própria", "valor_consulta_padrao": 102.12,
            "prazo_retorno": "Por CRM", "envio_faturamento": "Todo início do mês",
            "pagamento_operadora": "Todo dia 15 do mês",
            "especialidades_list": ["Alergologia","Angiologia","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Cirurgia Vascular","Ginecologia","Obstetrícia","Mastologia","Neurologia","Neurocirurgia","Ortopedia e Traumatologia","Oftalmologia"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "codigo_tuss": "50000586", "valor": 25.28},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50000462", "valor": 25.28},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 38.63},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 43.74},
            ]
        },
        {
            "nome": "FUNCESP VIVEST", "razao_social": "FUNDAÇÃO CESP",
            "cnpj": "62.465.117/0001-06",
            "endereco": "Alameda Santos, 2477 - Cerqueira César - São Paulo/SP",
            "telefone": "(11) 4004-0173", "email": "nathalia.silva@vivest.com.br",
            "vigencia_contrato": "02/07/2014", "ultimo_reajuste": "01/12/2025",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "CBHPM 5ª Edição (2008)", "valor_ch_sadt": 10.05,
            "tabela_mat": "Simpro/Brasindice", "tabela_med": "Brasindice", "filme_m2": 27.02,
            "valor_consulta_padrao": 148.53,
            "prazo_retorno": "15 dias por CRM", "envio_faturamento": "Até dia 05 útil",
            "pagamento_operadora": "Até dia 15",
            "observacoes": "60 dias para recusar após o pagamento. 60 dias para entrega das contas.",
            "especialidades_list": ["Alergologia","Angiologia/Vascular","Cardiologia","Cirurgia de Cabeça e Pescoço","Cirurgia Pediátrica","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Mastologia","Neurologia","Nutricionista","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 67.56},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 67.56},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 53.86},
            ]
        },
        {
            "nome": "HAPVIDA", "razao_social": "CLÍNICA SÃO JOSÉ LTDA",
            "cnpj": "04.272.692/0001-88",
            "endereco": "Av. Heitor Villa Lobos, 2071",
            "telefone": "3925-2329 / 12 99712-1481", "email": "patricia.osantos@hapvida.com.br",
            "vigencia_contrato": "15/09/2015", "ultimo_reajuste": "19/12/2023",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Tentando reunião",
            "tabela_consulta": "AMB 90", "valor_ch_sadt": 0.25,
            "valor_consulta_padrao": 70.00,
            "valor_consulta_especial": "Pediatria: R$60 | Neurologia: R$90 | Genética: R$300 | Psiquiatria: R$95",
            "prazo_retorno": "20 dias por CRM", "envio_faturamento": "Até dia 05 útil",
            "pagamento_operadora": "Dia 15 mês subsequente",
            "especialidades_list": ["Endocrinologia","Neurologia","Pediatria","Genética Médica","Psiquiatria"],
            "terapias_list": []
        },
        {
            "nome": "GAMA SAÚDE", "razao_social": "GAMA SAÚDE LTDA",
            "cnpj": "02.009.924/0001-84",
            "telefone": "(11) 4004-0178", "email": "lmaraujo@gamasaude.com.br",
            "vigencia_contrato": "28/09/2022", "ultimo_reajuste": "Maio/2024",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "obs_reajuste": "Solicitei no portal 07/05",
            "valor_ch_honorario": 11.50,
            "valor_consulta_padrao": 90.00,
            "especialidades_list": ["Clínica Médica","Endocrinologia","Neurologia","Psiquiatria","Psicologia"],
            "terapias_list": [
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50000462", "valor": 36.50},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 36.50},
            ]
        },
        {
            "nome": "GEAP", "razao_social": "GEAP AUTOGESTÃO EM SAÚDE",
            "cnpj": "03.658.432/0020-45",
            "endereco": "Rua Pedro Américo, 68 9° Andar - Vila Buarque / São Paulo",
            "telefone": "(11) 2106-4379", "email": "adelia@geap.com.br / prestador.sp@geap.com.br",
            "vigencia_contrato": "01/01/2017", "ultimo_reajuste": "30/07/2025",
            "status_reajuste_2026": models.StatusReajuste.aguardando,
            "obs_reajuste": "Aguardando aditivo para assinar 07/05",
            "tabela_consulta": "AMB 92", "filme_m2": 19.40,
            "tabela_mat": "Simpro", "tabela_med": "Brasindice",
            "valor_consulta_padrao": 110.00,
            "valor_consulta_especial": "Neurologia/Psiquiatria/Cardiologia/Pneumologia: R$125,00",
            "prazo_retorno": "30 dias por CRM",
            "especialidades_list": ["Alergologia","Cardiologia","Cirurgião Cabeça e Pescoço","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Mastologista","Fisioterapia","Nutrição","Neurologia","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "codigo_tuss": "50000586", "valor": 29.25, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 42.18, "observacoes": "Autoriza no ato do atendimento"},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 42.18, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Fisioterapia", "codigo_tuss": "50000144", "valor": 22.53, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 42.18, "observacoes": "Autoriza no ato do atendimento"},
            ]
        },
        {
            "nome": "IAMSPE", "razao_social": "INSTITUTO DE ASSISTÊNCIA MÉDICA AO SERVIDOR PÚBLICO ESTADUAL",
            "cnpj": "60.747.318/0001-62",
            "endereco": "Av. Ibirapuera, 981, Vila Clementino - SP",
            "telefone": "(12) 3941-3656 / 3941-2024",
            "email": "credenciamento@iamspe.sp.gov.br",
            "vigencia_contrato": "19/09/2022", "ultimo_reajuste": "19/09/2022",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "valor_consulta_padrao": 60.00,
            "prazo_retorno": "30 dias por CRM",
            "especialidades_list": ["Cardiologia (incluso ECG)","Clínica Médica","Neurologia","Otorrinolaringologia","Psiquiatria"],
            "terapias_list": []
        },
        {
            "nome": "INTERMÉDICA SJC", "razao_social": "INTERMEDICA SISTEMA DE SAÚDE AS",
            "cnpj": "44.649.812/0001-38",
            "endereco": "Rua Augusta, 1029 São Paulo/SP",
            "telefone": "11 98948-0382", "email": "marcia.sconceicao@hapvida.com.br",
            "vigencia_contrato": "15/06/2011", "ultimo_reajuste": "25/09/2019",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.34,
            "tabela_med": "Brasindice", "filme_m2": 21.70,
            "valor_consulta_padrao": 63.00,
            "prazo_retorno": "30 dias por CRM", "envio_faturamento": "Dia 30",
            "pagamento_operadora": "30 mês subsequente",
            "especialidades_list": ["Angiologia","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Cirurgia Vascular","Ginecologia","Mastologia","Neurologia","Neurocirurgia","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Psicologia", "codigo_tuss": "20104219", "valor": 35.00},
                {"tipo": "Acupuntura", "valor": 40.00},
                {"tipo": "Nutrição", "codigo_tuss": "20101074", "valor": 35.00},
            ]
        },
        {
            "nome": "LEADER", "razao_social": "LEADER ASSISTÊNCIA MÉDICA E HOSPITALAR LTDA",
            "cnpj": "02.127.779/0001-36",
            "endereco": "Rua Clóvis Soares, 200 Sala 212, Atibaia-SP",
            "telefone": "(11) 3181-5048", "email": "credenciamento1@newsaudeleader.com",
            "vigencia_contrato": "01/03/2021", "ultimo_reajuste": "13/10/2025",
            "status_reajuste_2026": models.StatusReajuste.aguardando,
            "obs_reajuste": "AGUARDANDO ADITIVO 22/04",
            "tabela_consulta": "Própria", "valor_consulta_padrao": 93.37,
            "valor_consulta_especial": "Cardiovascular/Cardiologia/Geriatria/Neurologia/Pediatria/Psiquiatria: R$109,86 | Genética: R$370,88",
            "prazo_retorno": "30 dias", "envio_faturamento": "Chegar até dia 10",
            "pagamento_operadora": "Dia 21 do mês seguinte",
            "especialidades_list": ["Alergologia","Angiologia/Vascular","Cardiologia","Cardiovascular","Clínica Médica","Dermatologia","Endocrinologia","Endocrinologia Infantil","Genética Médica","Gastroenterologia","Geriatria","Ginecologia","Neurologia","Nutrição","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Pediatria","Psicologia","Psiquiatria","Psiquiatria Infantil","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "10101012", "valor": 93.37},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "10101012", "valor": 93.37},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 93.37},
            ]
        },
        {
            "nome": "LIFE EMPRESARIAL", "razao_social": "LIFE EMPRESARIAL SAÚDE LTDA",
            "cnpj": "04.558.034/0001-57",
            "endereco": "Av. Indianópolis, 1597 - Indianópolis, São Paulo/SP",
            "telefone": "(11) 3525-3618", "email": "credenciamento.manutencao@grupolifesaude.com.br",
            "vigencia_contrato": "17/03/2017", "ultimo_reajuste": "01/09/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Negociado, vigência no mês 09 somente",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.42,
            "tabela_mat": "Simpro", "tabela_med": "Brasindice PMC", "filme_m2": 30.09,
            "valor_consulta_padrao": 98.57,
            "valor_consulta_especial": "Infectologista: R$110 | Psiquiatria/Neurologia/Endocrino Infantil: R$110 | Reumatologia: R$93,67",
            "prazo_retorno": "30 dias por CRM", "envio_faturamento": "5 dia útil",
            "pagamento_operadora": "Dia 25 do mês seguinte",
            "especialidades_list": ["Angiologia","Cardiologia","Cirurgia Vascular","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Infectologista","Neurologia","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Psiquiatria Infantil","Reumatologia"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "codigo_tuss": "50000586", "valor": 55.25},
                {"tipo": "Fonoaudiologia (Sessão)", "codigo_tuss": "50000616", "valor": 55.25},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 55.25},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 55.25},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 55.25},
            ]
        },
        {
            "nome": "MEDISERVICE", "razao_social": "MEDISERVICE",
            "cnpj": "57.746.455/0001-78",
            "endereco": "Av. Ipiranga 210, Centro - São Paulo/SP",
            "telefone": "3633-3000", "email": "debora.s.carvalho@bradescoseguros.com.br",
            "vigencia_contrato": "05/06/2012", "ultimo_reajuste": "01/02/2026",
            "status_reajuste_2026": models.StatusReajuste.ok,
            "tabela_consulta": "Própria", "valor_consulta_padrao": 140.00,
            "valor_consulta_especial": "Genética: R$407,26 (Cód 10106014)",
            "prazo_retorno": "15 dias", "envio_faturamento": "Dia 15 e dia 22",
            "pagamento_operadora": "45 dias após entrega",
            "especialidades_list": ["Cardiologia","Cirurgia Vascular","Clínica Médica","Coloproctologia","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Genética","Ginecologia","Infectologia","Neurologia","Nutrição","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "codigo_tuss": "50000586", "valor": 38.64},
                {"tipo": "Fonoaudiologia (Sessão)", "codigo_tuss": "50000616", "valor": 38.64},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 52.99},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 48.24},
                {"tipo": "Acupuntura", "codigo_tuss": "31601014", "valor": 54.56},
                {"tipo": "Fisioterapia", "codigo_tuss": "50000144", "valor": 51.42},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 51.45},
            ]
        },
        {
            "nome": "POLICLIN SJC", "razao_social": "POLICLIN SAÚDE AS",
            "cnpj": "04.202.013/0001-02",
            "endereco": "Av. Nove de Julho 355, Vila Adyanna, São José dos Campos/SP",
            "telefone": "(12) 2139-2571",
            "email": "tamiresrodrigues.psaude@policlin.com.br",
            "vigencia_contrato": "09/03/2017", "ultimo_reajuste": "01/11/2024",
            "status_reajuste_2026": models.StatusReajuste.sem_reajuste,
            "obs_reajuste": "SEM REAJUSTE ESTE ANO",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.4409,
            "valor_consulta_padrao": 80.82,
            "valor_consulta_especial": "Endocrino Pediátrico: R$110 | Geneticista: R$414,48 | Infectologista: R$90 | Neurologia: R$120",
            "prazo_retorno": "30 dias por CRM e especialidade", "envio_faturamento": "Último dia do mês",
            "pagamento_operadora": "Dia 30 do mesmo mês",
            "especialidades_list": ["Clínica Médica","Endocrinologia","Endocrinologia Pediátrica","Genética Médica","Ortopedia","Pneumologia","Neurologia","Infectologia"],
            "terapias_list": []
        },
        {
            "nome": "PORTO SEGURO", "razao_social": "PORTO SEGURO SAÚDE AS",
            "cnpj": "04.540.010/0001-70",
            "endereco": "Alameda Barão de Piracicaba 740, Campo Elíseos, São Paulo/SP",
            "telefone": "(11) 3366-5582",
            "email": "gcp.sadt3@portoseguro.com.br",
            "ultimo_reajuste": "01/10/2025",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "AMB 92",
            "valor_consulta_padrao": 84.73,
            "valor_consulta_especial": "Geriatria/Neurologia/Psiquiatria: R$102,09 | Genética: R$350",
            "prazo_retorno": "15 dias por CRM", "envio_faturamento": "Cronograma",
            "pagamento_operadora": "Cronograma",
            "especialidades_list": ["Angiologia","Cardiologia","Cirurgia Vascular","Clínica Médica","Coloproctologia","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Neurologia","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "25120620", "valor": 38.00, "requer_autorizacao": True},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 40.89, "requer_autorizacao": True},
            ]
        },
        {
            "nome": "PROASA", "razao_social": "PROASA PROGRAMA ADVENTISTA DE SAÚDE",
            "cnpj": "02.752.923/0001-25",
            "telefone": "(61) 3701-1800", "email": "consultoriasp@sbsaude.com.br",
            "status_reajuste_2026": models.StatusReajuste.ok, "ultimo_reajuste": "Abril/2026",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.38,
            "tabela_mat": "Simpro Pf/Brasindice", "tabela_med": "Simpro Pf/Brasindice",
            "filme_m2": 22.35,
            "valor_consulta_padrao": 92.70,
            "valor_consulta_especial": "Endocrino/Neurologia/Pneumo/Psiquiatria: R$133,90 | Infecto: R$95 | Genética: R$412",
            "prazo_retorno": "30 dias por especialidade",
            "pagamento_operadora": "Dia 25 do mês seguinte",
            "especialidades_list": ["Angiologia/Vascular","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Endocrinologia Infantil","Gastroenterologia","Geriatria","Ginecologia","Neurologia","Neurologista Pediatra","Nutricionista","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 51.50},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 51.50},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 51.50},
            ]
        },
        {
            "nome": "POSTAL SAÚDE", "razao_social": "POSTAL SAÚDE - CAIXA DE ASSISTÊNCIA E SAÚDE DOS EMPREGADOS DOS CORREIOS",
            "cnpj": "18.275.071/0001-62",
            "endereco": "Praça Dom Pedro II 4-55, Centro, Bauru - SP",
            "telefone": "(14) 3042-9962", "email": "spi.negociacao@postalsaude.com.br",
            "vigencia_contrato": "01/10/2015", "ultimo_reajuste": "27/11/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Email enviado 16/04",
            "tabela_consulta": "CBHPM 5ª Edição (2008)",
            "tabela_mat": "Simpro (PF)", "tabela_med": "Brasindice (PMC)", "filme_m2": 30.03,
            "valor_consulta_padrao": 90.00,
            "valor_consulta_especial": "Psiquiatria/Endocrinologia/Neurologia: R$110 | Genética: R$390",
            "prazo_retorno": "30 dias por CRM", "envio_faturamento": "Até dia 05 do mês",
            "pagamento_operadora": "Conforme cronograma",
            "especialidades_list": ["Acupuntura","Alergologia e Imunologia","Angiologia","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Fonoaudiologia","Gastroenterologia","Genética Médica","Geriatria","Ginecologia","Mastologia","Neurologia","Nutrição","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "codigo_tuss": "50000586", "valor": 62.08, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Fonoaudiologia (Sessão)", "codigo_tuss": "50000616", "valor": 62.08, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 62.08, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 62.08, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 62.08, "observacoes": "Autoriza no ato do atendimento"},
            ]
        },
        {
            "nome": "SANTA CASA SJC", "razao_social": "ASSOCIAÇÃO SANTA CASA SAÚDE DE SÃO JOSÉ DOS CAMPOS",
            "cnpj": "18.321.477/0001-34",
            "endereco": "Rua Dolzani Ricardo 635, Centro - SJC/SP",
            "telefone": "(12) 3876-9618", "email": "tprodrigues@santacasasaudesjc.com.br",
            "vigencia_contrato": "01/04/2015", "ultimo_reajuste": "21/07/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Proposta enviada 02/04",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.3269,
            "valor_consulta_padrao": 85.00,
            "valor_consulta_especial": "Psiquiatria/Geriatria/Neurologia/Pneumologia: R$130 | Endocrino Infantil: R$135 | Genética: R$350",
            "prazo_retorno": "21 dias por CRM", "envio_faturamento": "Dia 05 e 20 de cada mês",
            "pagamento_operadora": "60 dias, todo dia 27",
            "especialidades_list": ["Alergologia","Angiologia/Vascular","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Endocrinologia Infantil","Fonoaudiologia","Gastroenterologia","Genética Médica","Geriatria","Ginecologia","Mastologia","Neurologia","Nutrição","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 40.00},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 40.00},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 40.00},
            ]
        },
        {
            "nome": "SÃO FRANCISCO VIDA", "razao_social": "ASSOCIAÇÃO SÃO FRANCISCO VIDA",
            "cnpj": "14.946.109/0001-20",
            "endereco": "Rua General Carneiro, 471 - Centro, Jacareí",
            "telefone": "(12) 3955-9595", "email": "credenciamento@sfvida.com.br",
            "vigencia_contrato": "01/03/2016", "ultimo_reajuste": "Março/2026",
            "status_reajuste_2026": models.StatusReajuste.ok,
            "obs_reajuste": "REAJUSTADO 03/26",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.3698,
            "valor_consulta_padrao": 87.47,
            "valor_consulta_especial": "Psiquiatria/Neurologista: R$113,85 | Endocrino Infantil: R$119,02 | Genética: R$414",
            "prazo_retorno": "30 dias por CRM",
            "especialidades_list": ["Alergologia e Imunologia","Angiologia","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Endocrinologia Infantil","Gastroenterologia","Genética Médica","Geriatria","Ginecologia","Mastologia","Neurologia","Nutrição","Oftalmologia","Ortopedia","Otorrinolaringologia","Pediatria","Pneumologia","Psicologia","Psiquiatria","Reumatologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 87.47},
            ]
        },
        {
            "nome": "SEPACO", "razao_social": "SERVIÇO SOCIAL DA INDÚSTRIA DO PAPEL, PAPELÃO E CORTIÇA DO ESTADO DE SÃO PAULO",
            "cnpj": "60.961.422/0001-55",
            "endereco": "Rua Vergueiro, 4210, Vila Mariana, São Paulo",
            "telefone": "(11) 2182-4598", "email": "lfasfranco@sepaco.org.br / equipeclinicas@sepaco.org.br",
            "vigencia_contrato": "01/09/2019", "ultimo_reajuste": "01/11/2024",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Contraproposta enviada 07/05",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.36, "filme_m2": 23.37,
            "valor_consulta_padrao": 82.00,
            "valor_consulta_especial": "Endocrino/Psiquiatria/Neurologia/Infectologista: R$100 | Endocrino Infantil: R$115 | Genética: R$360,50",
            "prazo_retorno": "30 dias por CRM", "envio_faturamento": "Até dia 05",
            "pagamento_operadora": "Dia 11 do mês seguinte",
            "especialidades_list": ["Alergologia","Angiologia","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Genética Médica","Ginecologia","Mastologia","Neurologia","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 32.96, "requer_autorizacao": True, "prazo_autorizacao": "10 dias"},
                {"tipo": "Acupuntura", "codigo_tuss": "31601014", "valor": 37.00, "requer_autorizacao": True},
            ]
        },
        {
            "nome": "SUL AMÉRICA", "razao_social": "SUL AMERICA COMPANHIA DE SEGURO SAÚDE",
            "cnpj": "01.685.053/0001-56",
            "endereco": "Rua Beatriz Larragoiti Lucas, 121, 1° Andar, Cidade Nova/RJ",
            "telefone": "3797-0938", "email": "valdirene.bianco@sulamerica.com.br",
            "vigencia_contrato": "08/12/2015", "ultimo_reajuste": "01/09/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "22/04 cobrei por e-mail",
            "tabela_consulta": "Própria",
            "valor_consulta_padrao": 137.78,
            "prazo_retorno": "15 dias", "envio_faturamento": "Dia 15 e dia 22",
            "pagamento_operadora": "45 dias após entrega",
            "especialidades_list": ["Geriatria","Psiquiatria","Psiquiatria Infantil","Neurologia","Nutrição"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 54.25},
            ]
        },
        {
            "nome": "SPA SAÚDE", "razao_social": "S.P.A SAÚDE SISTEMA DE PROGRAMAÇÃO ASSISTENCIAL",
            "cnpj": "69.259.356/0001-40",
            "endereco": "Rua Maestro Cardim, 1191 8 Andar",
            "telefone": "(11) 3146-3131", "email": "daniela@spasaude.org.br",
            "vigencia_contrato": "26/08/2021", "ultimo_reajuste": "01/10/2025",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "CBHPM 2010",
            "tabela_mat": "Simpro", "filme_m2": 23.87,
            "valor_consulta_padrao": 127.00,
            "prazo_retorno": "30 dias por CRM", "envio_faturamento": "Até dia 05 do mês",
            "especialidades_list": ["Angiologia","Cardiologia","Cirurgia Vascular","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia e Obstetrícia","Infectologista","Neurologia","Oftalmologia","Ortopedia e Traumatologia","Otorrinolaringologia","Pediatria","Pneumologia","Psicologia","Psiquiatria","Reumatologia"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 66.48},
                {"tipo": "Fisioterapia (Consulta)", "codigo_tuss": "50000144", "valor": 57.00},
                {"tipo": "Fisioterapia (Sessão)", "codigo_tuss": "50000144", "valor": 57.00},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50001221", "valor": 66.48},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 54.88},
            ]
        },
        {
            "nome": "TOTAL MEDCARE", "razao_social": "OPERADORA UNICENTRAL DE PLANOS DE SAÚDE",
            "cnpj": "02.888.465/0001-56",
            "endereco": "Rua Rocha Pombo, 54 - Aclimação São Paulo/SP",
            "telefone": "11 97571-5240", "email": "gestao.derede@totalmedcare.com.br",
            "vigencia_contrato": "2013", "ultimo_reajuste": "01/12/2024",
            "status_reajuste_2026": models.StatusReajuste.pendente,
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.37, "valor_ch_honorario": 0.37,
            "tabela_mat": "Simpro", "tabela_med": "Brasindice", "filme_m2": 25.03,
            "valor_consulta_padrao": 80.00,
            "valor_consulta_especial": "Psiquiatria/Pneumologia: R$95 | Neurologia: R$125 | Genética: R$311,52",
            "prazo_retorno": "21 dias por CRM", "envio_faturamento": "Dia 05",
            "pagamento_operadora": "30 dias após entrega",
            "especialidades_list": ["Angiologia/Vascular","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Genética Médica","Mastologia","Neurologia","Nutrição","Oftalmologia","Ortopedia","Otorrinolaringologia","Pediatria","Pneumologia","Psicologia","Psiquiatria","Psiquiatria Infantil","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "valor": 65.00},
                {"tipo": "Fonoaudiologia (Sessão)", "valor": 65.00},
                {"tipo": "Psicologia (Consulta)", "valor": 50.00},
                {"tipo": "Psicologia (Sessão)", "valor": 50.00},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 65.00},
            ]
        },
        {
            "nome": "UNIMED CAÇAPAVA", "razao_social": "UNIMED DE CAÇAPAVA COOPERATIVA DE TRABALHO MÉDICO",
            "cnpj": "48.721.401/0001-67",
            "endereco": "Rua Coronel João Dias Guimarães, 435 Centro Caçapava",
            "telefone": "(12) 3654-8613", "email": "daniela.machado@unimedvalenovopaulista.com.br",
            "vigencia_contrato": "01/12/2011", "ultimo_reajuste": "21/05/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Negociação de percentual 22/04 COBREI",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.24,
            "tabela_mat": "Simpro (redutor 40%)", "tabela_med": "Brasindice PMC (86%)", "filme_m2": 19.40,
            "valor_consulta_padrao": 81.60,
            "valor_consulta_especial": "Endocrino Infantil/Psiquiatria/Neurologista: R$125 | Genética: R$510",
            "prazo_retorno": "20 dias por CRM", "envio_faturamento": "Aguardar e-mail relatório até dia 28",
            "pagamento_operadora": "Dia 15 mês subsequente",
            "especialidades_list": ["Angiologia/Vascular","Cardiologia","Clínica Médica","Dermatologia","Endocrinologia Infantil","Endocrinologia","Gastroenterologia","Ginecologia","Genética Médica","Mastologia","Nutrição","Neurologia","Ortopedia","Otorrinolaringologia","Oftalmologia","Pediatria","Psiquiatria"],
            "terapias_list": [
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 33.88, "requer_autorizacao": True, "prazo_autorizacao": "10 dias úteis"},
            ]
        },
        {
            "nome": "UNIMED SJC", "razao_social": "UNIMED SÃO JOSÉ DOS CAMPOS - COOPERATIVA DE TRABALHO MÉDICO",
            "cnpj": "60.214.517/0001-05",
            "endereco": "Av. Cassiano Ricardo, 401, 2° Andar, Jardim Aquarius",
            "telefone": "(12) 2139-4154",
            "ultimo_reajuste": "Agosto/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "Negociando valor 02/03 email",
            "tabela_consulta": "AMB 92",
            "valor_consulta_padrao": 110.00,
            "valor_consulta_especial": "Genética Médica: R$390",
            "prazo_retorno": "30 dias",
            "especialidades_list": ["Endocrinologia Infantil","Genética Médica","Psiquiatria","Infectologia"],
            "terapias_list": []
        },
        {
            "nome": "ÚNICA SAÚDE", "razao_social": "GREEN LIFE ASSISTÊNCIA MÉDICA E ODONTOLÓGICA LTDA",
            "cnpj": "03.571.385/0001-35",
            "endereco": "Rua Antonio Alvaes Lobo, 507 - Botafogo, Campinas/SP",
            "telefone": "(19) 3995-0123", "email": "credenciamento@unicassaude.com.br",
            "vigencia_contrato": "18/01/2016", "ultimo_reajuste": "01/09/2025",
            "status_reajuste_2026": models.StatusReajuste.negociando,
            "obs_reajuste": "22/04 cobrei por e-mail",
            "tabela_consulta": "AMB 92", "valor_ch_sadt": 0.37, "filme_m2": 23.37,
            "valor_consulta_padrao": 78.00,
            "valor_consulta_especial": "Psiquiatria/Neurologia/Geriatria/Pneumologia: R$102 | Genética: R$500",
            "prazo_retorno": "30 dias por especialidade", "envio_faturamento": "Dia 10",
            "pagamento_operadora": "30 dias após entrega",
            "especialidades_list": ["Alergologia","Angiologia","Cardiologia","Cirurgia Vascular","Clínica Médica","Dermatologia","Endocrinologia","Gastroenterologia","Geriatria","Ginecologia","Mastologia","Neurocirurgia","Neurologia","Nutrição","Oftalmologia","Ortopedia","Otorrinolaringologia","Pneumologia","Psicologia","Psiquiatria","Reumatologia","Urologia"],
            "terapias_list": [
                {"tipo": "Fonoaudiologia (Consulta)", "codigo_tuss": "50000586", "valor": 42.00},
                {"tipo": "Fonoaudiologia (Sessão)", "codigo_tuss": "50000616", "valor": 42.00},
                {"tipo": "Psicologia (Consulta)", "codigo_tuss": "50000462", "valor": 42.00},
                {"tipo": "Psicologia (Sessão)", "codigo_tuss": "50000470", "valor": 42.00},
                {"tipo": "Acupuntura", "codigo_tuss": "31601014", "valor": 20.00},
                {"tipo": "Nutrição", "codigo_tuss": "50000560", "valor": 42.00},
            ]
        },
    ]

    for data in convenios_data:
        especialidades_list = data.pop("especialidades_list", [])
        terapias_list = data.pop("terapias_list", [])
        
        convenio = models.Convenio(**data)
        db.add(convenio)
        db.flush()

        for nome_esp in especialidades_list:
            db.add(models.Especialidade(convenio_id=convenio.id, nome=nome_esp))

        for t in terapias_list:
            db.add(models.Terapia(convenio_id=convenio.id, **t))

    db.commit()

# ── User CRUD ──────────────────────────────────────────
def get_users(db: Session):
    return db.query(models.User).all()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(
        name=user.name, username=user.username,
        hashed_password=auth.get_password_hash(user.password),
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, data: schemas.UserUpdate):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise Exception("Usuário não encontrado")
    if data.name: user.name = data.name
    if data.role: user.role = data.role
    if data.active is not None: user.active = data.active
    if data.password: user.hashed_password = auth.get_password_hash(data.password)
    db.commit()
    db.refresh(user)
    return user

def delete_user(db: Session, user_id: int):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user:
        db.delete(user)
        db.commit()

# ── Convenio CRUD ──────────────────────────────────────
def get_convenios(db: Session):
    return db.query(models.Convenio).filter(models.Convenio.ativo == True).order_by(models.Convenio.nome).all()

def get_convenio(db: Session, convenio_id: int):
    return db.query(models.Convenio).filter(models.Convenio.id == convenio_id).first()

def create_convenio(db: Session, data: schemas.ConvenioCreate):
    c = models.Convenio(**data.dict())
    db.add(c)
    db.commit()
    db.refresh(c)
    return c

def update_convenio(db: Session, convenio_id: int, data: schemas.ConvenioUpdate):
    c = db.query(models.Convenio).filter(models.Convenio.id == convenio_id).first()
    if not c:
        raise Exception("Convênio não encontrado")
    for k, v in data.dict(exclude_none=True).items():
        setattr(c, k, v)
    db.commit()
    db.refresh(c)
    return c

def delete_convenio(db: Session, convenio_id: int):
    c = db.query(models.Convenio).filter(models.Convenio.id == convenio_id).first()
    if c:
        db.delete(c)
        db.commit()

def add_especialidade(db: Session, convenio_id: int, data: schemas.EspecialidadeCreate):
    esp = models.Especialidade(convenio_id=convenio_id, **data.dict())
    db.add(esp)
    db.commit()
    db.refresh(esp)
    return esp

def delete_especialidade(db: Session, esp_id: int):
    esp = db.query(models.Especialidade).filter(models.Especialidade.id == esp_id).first()
    if esp:
        db.delete(esp)
        db.commit()

def add_medico(db: Session, convenio_id: int, data: schemas.MedicoCreate):
    m = models.Medico(convenio_id=convenio_id, **data.dict())
    db.add(m)
    db.commit()
    db.refresh(m)
    return m

def delete_medico(db: Session, medico_id: int):
    m = db.query(models.Medico).filter(models.Medico.id == medico_id).first()
    if m:
        db.delete(m)
        db.commit()

def add_terapia(db: Session, convenio_id: int, data: schemas.TerapiaCreate):
    t = models.Terapia(convenio_id=convenio_id, **data.dict())
    db.add(t)
    db.commit()
    db.refresh(t)
    return t

def delete_terapia(db: Session, terapia_id: int):
    t = db.query(models.Terapia).filter(models.Terapia.id == terapia_id).first()
    if t:
        db.delete(t)
        db.commit()

def get_reajustes(db: Session):
    return db.query(models.Convenio).filter(models.Convenio.ativo == True).order_by(models.Convenio.nome).all()

def update_reajuste(db: Session, convenio_id: int, data: schemas.ReajusteUpdate):
    c = db.query(models.Convenio).filter(models.Convenio.id == convenio_id).first()
    if not c:
        raise Exception("Convênio não encontrado")
    if data.ultimo_reajuste is not None: c.ultimo_reajuste = data.ultimo_reajuste
    if data.status_reajuste_2026 is not None: c.status_reajuste_2026 = data.status_reajuste_2026
    if data.obs_reajuste is not None: c.obs_reajuste = data.obs_reajuste
    db.commit()
    db.refresh(c)
    return c

def get_dashboard_stats(db: Session):
    total = db.query(models.Convenio).filter(models.Convenio.ativo == True).count()
    por_status = {}
    for status in models.StatusReajuste:
        count = db.query(models.Convenio).filter(
            models.Convenio.ativo == True,
            models.Convenio.status_reajuste_2026 == status
        ).count()
        por_status[status.value] = count
    return {"total_convenios": total, "reajuste_2026": por_status}
