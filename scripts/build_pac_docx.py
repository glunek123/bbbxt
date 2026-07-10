from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "pac-product-speech.md"
OUTPUT = ROOT / "docs" / "pac-product-speech.docx"

BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
BLACK = RGBColor(0, 0, 0)
MUTED = RGBColor(90, 90, 90)
RULE = "D9E2F3"


def set_run_font(run, name="Calibri", east_asia="Microsoft YaHei", size=None, color=None, bold=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), east_asia)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold


def set_style_font(style, name="Calibri", east_asia="Microsoft YaHei", size=None, color=None, bold=None):
    font = style.font
    font.name = name
    style._element.rPr.rFonts.set(qn("w:ascii"), name)
    style._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    style._element.rPr.rFonts.set(qn("w:eastAsia"), east_asia)
    if size is not None:
        font.size = Pt(size)
    if color is not None:
        font.color.rgb = color
    if bold is not None:
        font.bold = bold


def set_line_spacing(paragraph, multiple):
    paragraph.paragraph_format.line_spacing = multiple


def paragraph_bottom_border(paragraph, color=RULE, size="12", space="8"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), space)
    bottom.set(qn("w:color"), color)
    p_bdr.append(bottom)


def add_paragraph(doc, text, style=None, size=11, color=BLACK, bold=False, after=6, before=0, line=1.10):
    p = doc.add_paragraph(style=style)
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    set_line_spacing(p, line)
    run = p.add_run(text)
    set_run_font(run, size=size, color=color, bold=bold)
    return p


def configure_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.right_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    set_style_font(normal, size=11, color=BLACK)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10

    h1 = doc.styles["Heading 1"]
    set_style_font(h1, size=16, color=BLUE, bold=True)
    h1.paragraph_format.space_before = Pt(16)
    h1.paragraph_format.space_after = Pt(8)
    h1.paragraph_format.line_spacing = 1.10

    h2 = doc.styles["Heading 2"]
    set_style_font(h2, size=13, color=BLUE, bold=True)
    h2.paragraph_format.space_before = Pt(12)
    h2.paragraph_format.space_after = Pt(6)
    h2.paragraph_format.line_spacing = 1.10

    h3 = doc.styles["Heading 3"]
    set_style_font(h3, size=12, color=DARK_BLUE, bold=True)
    h3.paragraph_format.space_before = Pt(8)
    h3.paragraph_format.space_after = Pt(4)
    h3.paragraph_format.line_spacing = 1.10

    return section


def add_header_footer(section):
    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.LEFT
    header.paragraph_format.space_after = Pt(0)
    run = header.add_run("百小通 PAC 会议汇报")
    set_run_font(run, size=9, color=MUTED)

    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    field_begin = OxmlElement("w:fldChar")
    field_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    field_end = OxmlElement("w:fldChar")
    field_end.set(qn("w:fldCharType"), "end")
    run = footer.add_run()
    run._r.append(field_begin)
    run._r.append(instr)
    run._r.append(field_end)
    set_run_font(run, size=9, color=MUTED)


def parse_markdown():
    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    title = lines[0].replace("#", "").strip()
    paragraphs = [line.strip() for line in lines[1:] if line.strip()]
    return title, paragraphs


def add_masthead(doc, title):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(title)
    set_run_font(run, size=23, color=BLACK, bold=True)

    subtitle = doc.add_paragraph()
    subtitle.paragraph_format.space_after = Pt(12)
    run = subtitle.add_run("产品阶段汇报口播稿｜律师与律师快速连接平台")
    set_run_font(run, size=13, color=MUTED, bold=True)

    for label, value in [
        ("会议用途", "PAC 会议产品汇报"),
        ("产品定位", "属于律师的专业协作平台"),
        ("核心目标", "快速连接律师与律师，并沉淀律师专业社群资源"),
        ("文稿长度", "约 5 分钟口播"),
    ]:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.line_spacing = 1.10
        label_run = p.add_run(f"{label}: ")
        set_run_font(label_run, size=10.5, color=BLACK, bold=True)
        value_run = p.add_run(value)
        set_run_font(value_run, size=10.5, color=BLACK)

    rule = doc.add_paragraph()
    rule.paragraph_format.space_before = Pt(8)
    rule.paragraph_format.space_after = Pt(14)
    paragraph_bottom_border(rule)


def add_body(doc, paragraphs):
    section_markers = {
        1: "一、产品定位",
        3: "二、为什么先做律师连接",
        6: "三、当前产品闭环",
        11: "四、社群转化逻辑",
        15: "五、验证指标与阶段判断",
    }

    for idx, paragraph in enumerate(paragraphs):
        if idx in section_markers:
            doc.add_paragraph(section_markers[idx], style="Heading 1")
        add_paragraph(doc, paragraph)


def main():
    title, paragraphs = parse_markdown()
    doc = Document()
    section = configure_document(doc)
    add_header_footer(section)
    add_masthead(doc, title)
    add_body(doc, paragraphs)
    doc.save(OUTPUT)


if __name__ == "__main__":
    main()
