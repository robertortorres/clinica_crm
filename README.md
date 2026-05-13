# Medsel CRM – Gestão de Convênios

Sistema web para gestão de convênios médicos da Medsel Clínica Médica.

## Como rodar

### Pré-requisitos
- Docker + Docker Compose instalados

### 1. Subir o sistema
```bash
cd convenios-crm
docker compose up -d
```

### 2. Acessar
Abra o navegador em: **http://localhost**

### Login padrão
| Usuário | Senha    | Perfil |
|---------|----------|--------|
| admin   | admin123 | Admin  |

> ⚠️ **Troque a senha do admin após o primeiro login!**

---

## Perfis de acesso

| Perfil      | O que pode fazer |
|-------------|-----------------|
| **Admin**       | Tudo, inclusive criar/editar usuários |
| **Comercial**   | Criar, editar e excluir convênios, especialidades, médicos, terapias e reajustes |
| **Atendimento** | Apenas visualizar as informações |

---

## Funcionalidades

### Dashboard
- Visão geral de quantos convênios estão em cada status de reajuste
- Destaque para convênios que precisam de atenção urgente (negociando / aguardando aditivo)

### Convênios
- Listagem com busca e filtro por status
- Cadastro completo: dados gerais, CNPJ, contatos, tabelas, valores
- Aba de **Especialidades** contratadas (adicionar/remover)
- Aba de **Médicos** habilitados por convênio (nome, especialidade, CRM)
- Aba de **Terapias** com código TUSS, valor e se exige autorização prévia
- Aba de **Tabelas e Valores**: AMB, CH SADT, CH Honorário, Mat/Med, Filme, prazos

### Reajustes 2026
- Tabela dedicada para acompanhar negociações
- Filtros rápidos por status
- Edição inline de status, data do último reajuste e observações

### Usuários (Admin)
- Criar, editar, ativar/desativar usuários
- Três perfis configuráveis

---

## Dados iniciais
O sistema já vem com **todos os 27 convênios** importados da planilha Excel, incluindo:
- Dados de contato e CNPJ
- Valores de consulta e tabelas
- Especialidades contratadas
- Terapias com valores e exigências de autorização
- Status de reajuste 2026 conforme planilha original

---

## Comandos úteis

```bash
# Parar o sistema
docker compose down

# Ver logs
docker compose logs -f backend

# Reiniciar
docker compose restart

# Resetar banco de dados (perde todos os dados!)
docker compose down -v
docker compose up -d
```

## Estrutura

```
convenios-crm/
├── docker-compose.yml
├── nginx/           → Proxy reverso
├── backend/         → API FastAPI + PostgreSQL
│   ├── main.py      → Rotas
│   ├── models.py    → Banco de dados
│   ├── schemas.py   → Validação
│   ├── crud.py      → Operações + dados iniciais
│   └── auth.py      → Login JWT
└── frontend/        → React
    └── src/
        ├── pages/   → Dashboard, Convênios, Reajustes, Usuários
        └── components/ → Layout/Sidebar
```
