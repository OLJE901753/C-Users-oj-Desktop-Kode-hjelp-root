#!/usr/bin/env python3
"""
Generate fake spec documents (PDF/DOCX/XLSX) for safe demos.

Outputs to datasets/out/specs/
Requires: reportlab (PDF), python-docx, openpyxl (optional). If missing, script skips that format.
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent / "out" / "specs"
OUT.mkdir(parents=True, exist_ok=True)

def gen_pdf(path: Path):
    try:
        from reportlab.pdfgen import canvas
        c = canvas.Canvas(str(path))
        c.setFont("Helvetica", 12)
        c.drawString(72, 800, "Hydraulic Control Panel - Installation Procedure")
        for i in range(1, 6):
            c.drawString(72, 800 - i*24, f"Step {i}: Do the safe and approved thing.")
        c.save()
        print("wrote", path)
    except Exception as e:
        print("skip PDF (reportlab missing?)", e)

def gen_docx(path: Path):
    try:
        from docx import Document
        doc = Document()
        doc.add_heading("Chemical Injection Skid - Commissioning", 0)
        p = doc.add_paragraph("Ensure calibration and leak checks per standard.")
        doc.save(path)
        print("wrote", path)
    except Exception as e:
        print("skip DOCX (python-docx missing?)", e)

def gen_xlsx(path: Path):
    try:
        from openpyxl import Workbook
        wb = Workbook()
        ws = wb.active
        ws.append(["Checklist", "Status"])
        ws.append(["Pressure test completed", "OK"])
        ws.append(["Electrical inspection", "OK"])
        wb.save(path)
        print("wrote", path)
    except Exception as e:
        print("skip XLSX (openpyxl missing?)", e)

if __name__ == "__main__":
    gen_pdf(OUT / "hcp_procedure.pdf")
    gen_docx(OUT / "cis_commissioning.docx")
    gen_xlsx(OUT / "site_checklist.xlsx")


