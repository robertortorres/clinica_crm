"""Export service: Excel (openpyxl) and PDF (reportlab)"""
import io
from datetime import date
from typing import List
import models

# ── Excel export ──────────────────────────────────────────────────────────────
def export_convenio_excel(convenio: models.Convenio) -> bytes:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter

    wb = Workbook()
    ws = wb.active
    ws.title = "Ficha do Convênio"

    BLUE = "1e40af"; LIGHT = "eff6ff"; GRAY = "f3f4f6"; WHITE = "ffffff"
    hdr = Font(bold=True, color=WHITE, size=11)
    sec = Font(bold=True, color=BLUE, size=10)
    thin = Border(
        left=Side(style='thin', color='d1d5db'),
        right=Side(style='thin', color='d1d5db'),
        top=Side(style='thin', color='d1d5db'),
        bottom=Side(style='thin', color='d1d5db')
    )

    def header(row, title):
        ws.merge_cells(f"A{row}:D{row}")
        c = ws[f"A{row}"]
        c.value = title
        c.font = Font(bold=True, color=WHITE, size=11)
        c.fill = PatternFill("solid", fgColor=BLUE)
        c.alignment = Alignment(horizontal="center", vertical="center")
        ws.row_dimensions[row].height = 22

    def row2(r, label, value):
        lc = ws.cell(r, 1, label)
        lc.font = Font(bold=True, size=9, color="374151")
        lc.fill = PatternFill("solid", fgColor=GRAY)
        lc.border = thin
        vc = ws.cell(r, 2, str(value) if value is not None else "—")
        vc.font = Font(size=9)
        vc.border = thin
        ws.merge_cells(f"B{r}:D{r}")

    ws.column_dimensions["A"].width = 28
    ws.column_dimensions["B"].width = 20
    ws.column_dimensions["C"].width = 20
    ws.column_dimensions["D"].width = 20

    r = 1
    header(r, f"FICHA DO CONVÊNIO — {convenio.nome.upper()}")
    r += 1
    header(r, "DADOS CADASTRAIS")
    r += 1
    for label, val in [
        ("Nome / Apelido", convenio.nome),
        ("Razão Social", convenio.razao_social),
        ("CNPJ", convenio.cnpj),
        ("Endereço", convenio.endereco),
        ("Telefone", convenio.telefone),
        ("E-mail", convenio.email),
        ("Unidade Credenciada", convenio.unidade_credenciada),
        ("Vigência do Contrato", convenio.vigencia_contrato),
        ("Vencimento do Contrato", str(convenio.data_vencimento_contrato) if convenio.data_vencimento_contrato else None),
    ]:
        row2(r, label, val); r += 1

    r += 1
    header(r, "REAJUSTE"); r += 1
    for label, val in [
        ("Último Reajuste", convenio.ultimo_reajuste),
        ("Status 2026", convenio.status_reajuste_2026),
        ("Observação", convenio.obs_reajuste),
    ]:
        row2(r, label, val); r += 1

    r += 1
    header(r, "TABELAS E VALORES"); r += 1
    for label, val in [
        ("Tabela de Consulta", convenio.tabela_consulta),
        ("CH SADT", convenio.valor_ch_sadt),
        ("CH Honorário", convenio.valor_ch_honorario),
        ("Tabela Mat.", convenio.tabela_mat),
        ("Tabela Med.", convenio.tabela_med),
        ("Filme m²", convenio.filme_m2),
        ("Consulta Padrão (R$)", f"R$ {convenio.valor_consulta_padrao:.2f}" if convenio.valor_consulta_padrao else None),
        ("Valores Especiais", convenio.valor_consulta_especial),
        ("Prazo de Retorno", convenio.prazo_retorno),
        ("Envio Faturamento", convenio.envio_faturamento),
        ("Pagamento Operadora", convenio.pagamento_operadora),
    ]:
        row2(r, label, val); r += 1

    r += 1
    header(r, f"ESPECIALIDADES ({len(convenio.especialidades)})"); r += 1
    for esp in convenio.especialidades:
        row2(r, esp.nome, f"R$ {esp.valor_consulta:.2f}" if esp.valor_consulta else "—"); r += 1

    r += 1
    header(r, f"TERAPIAS ({len(convenio.terapias)})"); r += 1
    for t in convenio.terapias:
        val_str = f"R$ {t.valor:.2f}" if t.valor else "—"
        auth_str = " (Aut. prévia)" if t.requer_autorizacao else ""
        row2(r, f"{t.tipo} [{t.codigo_tuss or '—'}]", f"{val_str}{auth_str}"); r += 1

    r += 1
    header(r, f"MÉDICOS HABILITADOS ({len(convenio.medicos)})"); r += 1
    for m in convenio.medicos:
        row2(r, m.nome, f"{m.especialidade or '—'} | CRM: {m.crm or '—'}"); r += 1

    r += 1
    header(r, f"HISTÓRICO DE NEGOCIAÇÕES ({len(convenio.historico)})"); r += 1
    if convenio.historico:
        for h in convenio.historico[:20]:
            dt = h.data_contato.strftime("%d/%m/%Y") if h.data_contato else "—"
            row2(r, f"[{dt}] {h.tipo_contato} – {h.responsavel or ''}", h.assunto or "—"); r += 1
            if h.descricao:
                row2(r, "  Descrição", h.descricao); r += 1

    r += 1
    ws.cell(r, 1, f"Gerado em {date.today().strftime('%d/%m/%Y')} · Medsel CRM").font = Font(size=8, color="9ca3af")

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf.read()


# ── PDF export ────────────────────────────────────────────────────────────────
def export_convenio_pdf(convenio: models.Convenio) -> bytes:
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import cm
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
    from reportlab.lib.enums import TA_CENTER, TA_LEFT

    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4,
                             leftMargin=2*cm, rightMargin=2*cm,
                             topMargin=2*cm, bottomMargin=2*cm)

    BLUE = colors.HexColor("#1e40af")
    LIGHT = colors.HexColor("#eff6ff")
    GRAY = colors.HexColor("#f3f4f6")

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("title", fontSize=16, textColor=colors.white,
                                  fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=2)
    section_style = ParagraphStyle("section", fontSize=10, textColor=colors.white,
                                    fontName="Helvetica-Bold", alignment=TA_LEFT, leftIndent=4)
    label_style = ParagraphStyle("label", fontSize=8, fontName="Helvetica-Bold",
                                  textColor=colors.HexColor("#374151"))
    value_style = ParagraphStyle("value", fontSize=9, fontName="Helvetica",
                                  textColor=colors.HexColor("#111827"))
    small_style = ParagraphStyle("small", fontSize=7, fontName="Helvetica",
                                  textColor=colors.HexColor("#6b7280"))

    story = []
    W = 17*cm

    def section(title):
        t = Table([[Paragraph(title, section_style)]], colWidths=[W])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (-1,-1), BLUE),
            ("ROWBACKGROUNDS", (0,0), (-1,-1), [BLUE]),
            ("TOPPADDING", (0,0), (-1,-1), 6),
            ("BOTTOMPADDING", (0,0), (-1,-1), 6),
            ("LEFTPADDING", (0,0), (-1,-1), 8),
        ]))
        story.append(t)
        story.append(Spacer(1, 2))

    def kv_table(rows):
        data = []
        for label, val in rows:
            data.append([
                Paragraph(label, label_style),
                Paragraph(str(val) if val else "—", value_style)
            ])
        t = Table(data, colWidths=[6*cm, 11*cm])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (0,-1), GRAY),
            ("GRID", (0,0), (-1,-1), 0.3, colors.HexColor("#e5e7eb")),
            ("TOPPADDING", (0,0), (-1,-1), 4),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
            ("LEFTPADDING", (0,0), (-1,-1), 6),
            ("VALIGN", (0,0), (-1,-1), "TOP"),
        ]))
        story.append(t)
        story.append(Spacer(1, 6))

    # Header
    hdr_table = Table([[Paragraph(f"🏥  {convenio.nome.upper()}", title_style)]], colWidths=[W])
    hdr_table.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BLUE),
        ("TOPPADDING", (0,0), (-1,-1), 12),
        ("BOTTOMPADDING", (0,0), (-1,-1), 12),
        ("ROUNDEDCORNERS", [8]),
    ]))
    story.append(hdr_table)
    story.append(Spacer(1, 12))

    # Dados Cadastrais
    section("DADOS CADASTRAIS")
    kv_table([
        ("Razão Social", convenio.razao_social),
        ("CNPJ", convenio.cnpj),
        ("Endereço", convenio.endereco),
        ("Telefone", convenio.telefone),
        ("E-mail", convenio.email),
        ("Unidade Credenciada", convenio.unidade_credenciada),
        ("Vigência do Contrato", convenio.vigencia_contrato),
        ("Vencimento", str(convenio.data_vencimento_contrato) if convenio.data_vencimento_contrato else None),
    ])

    section("REAJUSTE")
    kv_table([
        ("Último Reajuste", convenio.ultimo_reajuste),
        ("Status 2026", convenio.status_reajuste_2026),
        ("Observação", convenio.obs_reajuste),
    ])

    section("TABELAS E VALORES")
    kv_table([
        ("Tabela de Consulta", convenio.tabela_consulta),
        ("CH SADT", convenio.valor_ch_sadt),
        ("CH Honorário", convenio.valor_ch_honorario),
        ("Tabela Mat.", convenio.tabela_mat),
        ("Tabela Med.", convenio.tabela_med),
        ("Filme m²", convenio.filme_m2),
        ("Consulta Padrão", f"R$ {convenio.valor_consulta_padrao:.2f}" if convenio.valor_consulta_padrao else None),
        ("Valores Especiais", convenio.valor_consulta_especial),
        ("Prazo de Retorno", convenio.prazo_retorno),
        ("Envio Faturamento", convenio.envio_faturamento),
        ("Pagamento Operadora", convenio.pagamento_operadora),
    ])

    if convenio.especialidades:
        section(f"ESPECIALIDADES ({len(convenio.especialidades)})")
        esp_data = [[Paragraph("Especialidade", label_style), Paragraph("Valor", label_style)]]
        for e in convenio.especialidades:
            esp_data.append([
                Paragraph(e.nome, value_style),
                Paragraph(f"R$ {e.valor_consulta:.2f}" if e.valor_consulta else "—", value_style)
            ])
        t = Table(esp_data, colWidths=[11*cm, 6*cm])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (-1,0), GRAY),
            ("GRID", (0,0), (-1,-1), 0.3, colors.HexColor("#e5e7eb")),
            ("TOPPADDING", (0,0), (-1,-1), 4),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
            ("LEFTPADDING", (0,0), (-1,-1), 6),
        ]))
        story.append(t)
        story.append(Spacer(1, 6))

    if convenio.terapias:
        section(f"TERAPIAS ({len(convenio.terapias)})")
        t_data = [[Paragraph(h, label_style) for h in ["Tipo", "TUSS", "Valor", "Aut. Prévia"]]]
        for t in convenio.terapias:
            t_data.append([
                Paragraph(t.tipo, value_style),
                Paragraph(t.codigo_tuss or "—", value_style),
                Paragraph(f"R$ {t.valor:.2f}" if t.valor else "—", value_style),
                Paragraph("Sim" if t.requer_autorizacao else "No ato", value_style),
            ])
        tbl = Table(t_data, colWidths=[6*cm, 3*cm, 4*cm, 4*cm])
        tbl.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (-1,0), GRAY),
            ("GRID", (0,0), (-1,-1), 0.3, colors.HexColor("#e5e7eb")),
            ("TOPPADDING", (0,0), (-1,-1), 4),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
            ("LEFTPADDING", (0,0), (-1,-1), 6),
        ]))
        story.append(tbl)
        story.append(Spacer(1, 6))

    if convenio.medicos:
        section(f"MÉDICOS HABILITADOS ({len(convenio.medicos)})")
        m_data = [[Paragraph(h, label_style) for h in ["Nome", "Especialidade", "CRM"]]]
        for m in convenio.medicos:
            m_data.append([Paragraph(m.nome, value_style), Paragraph(m.especialidade or "—", value_style), Paragraph(m.crm or "—", value_style)])
        tbl = Table(m_data, colWidths=[7*cm, 6*cm, 4*cm])
        tbl.setStyle(TableStyle([
            ("BACKGROUND", (0,0), (-1,0), GRAY),
            ("GRID", (0,0), (-1,-1), 0.3, colors.HexColor("#e5e7eb")),
            ("TOPPADDING", (0,0), (-1,-1), 4),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
            ("LEFTPADDING", (0,0), (-1,-1), 6),
        ]))
        story.append(tbl)
        story.append(Spacer(1, 6))

    story.append(Spacer(1, 10))
    story.append(Paragraph(f"Gerado em {date.today().strftime('%d/%m/%Y')} · Medsel CRM", small_style))

    doc.build(story)
    buf.seek(0)
    return buf.read()


# ── Comparativo Excel ─────────────────────────────────────────────────────────
def export_comparativo_excel(especialidade: str, items: list) -> bytes:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

    wb = Workbook()
    ws = wb.active
    ws.title = f"Comparativo"

    BLUE = "1e40af"; GRAY = "f3f4f6"
    thin = Border(
        left=Side(style='thin', color='d1d5db'),
        right=Side(style='thin', color='d1d5db'),
        top=Side(style='thin', color='d1d5db'),
        bottom=Side(style='thin', color='d1d5db')
    )

    ws.merge_cells("A1:C1")
    ws["A1"] = f"Comparativo de Valores — {especialidade}"
    ws["A1"].font = Font(bold=True, color="ffffff", size=13)
    ws["A1"].fill = PatternFill("solid", fgColor=BLUE)
    ws["A1"].alignment = Alignment(horizontal="center")
    ws.row_dimensions[1].height = 28

    headers = ["Convênio", "Valor Consulta (R$)", "Fonte"]
    for col, h in enumerate(headers, 1):
        c = ws.cell(2, col, h)
        c.font = Font(bold=True, size=10, color="374151")
        c.fill = PatternFill("solid", fgColor=GRAY)
        c.border = thin
        c.alignment = Alignment(horizontal="center")

    ws.column_dimensions["A"].width = 30
    ws.column_dimensions["B"].width = 22
    ws.column_dimensions["C"].width = 20

    sorted_items = sorted(items, key=lambda x: x.get("valor_consulta") or 0, reverse=True)
    for i, item in enumerate(sorted_items, 3):
        valor = item.get("valor_consulta")
        ws.cell(i, 1, item["convenio_nome"]).border = thin
        c = ws.cell(i, 2, f"R$ {valor:.2f}".replace(".", ",") if valor else "—")
        c.border = thin
        c.alignment = Alignment(horizontal="center")
        if valor:
            c.font = Font(color="16a34a", bold=True)
        ws.cell(i, 3, item.get("fonte", "Especialidade contratada")).border = thin

    r = len(sorted_items) + 4
    ws.cell(r, 1, f"Gerado em {date.today().strftime('%d/%m/%Y')} · Medsel CRM")
    ws.cell(r, 1).font = Font(size=8, color="9ca3af")

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf.read()
