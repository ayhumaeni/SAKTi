import json
from pathlib import Path

import pymupdf
from lxml import etree
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE
from pptx.util import Inches

ROOT_DIR = Path(__file__).resolve().parent.parent
TMP_DIR = Path(__file__).resolve().parent / ".export_tmp"
MANIFEST_PATH = TMP_DIR / "manifest.json"

PDF_OUT = ROOT_DIR / "Tutorial-SAKTI-Presensi-ASN.pdf"
PPTX_OUT = ROOT_DIR / "Tutorial-SAKTI-Presensi-ASN.pptx"

# Standard 16:9 widescreen slide dimensions (13.333... x 7.5 inches = 960 x 540 pt)
SLIDE_WIDTH_IN = 13.333333333333334
SLIDE_HEIGHT_IN = 7.5
PDF_WIDTH_PT = SLIDE_WIDTH_IN * 72.0   # 960.0 pt
PDF_HEIGHT_PT = SLIDE_HEIGHT_IN * 72.0  # 540.0 pt

A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"


def make_shape_fully_transparent(shape):
    """Set solid fill with 0% opacity (alpha=0) and no outline so clicks work across the entire hit area."""
    spPr = shape._element.spPr
    for tag in ("solidFill", "gradFill", "blipFill", "pattFill", "grpFill", "noFill", "ln"):
        el = spPr.find(f"{{{A_NS}}}{tag}")
        if el is not None:
            spPr.remove(el)

    solid_fill = etree.SubElement(spPr, f"{{{A_NS}}}solidFill")
    srgb = etree.SubElement(solid_fill, f"{{{A_NS}}}srgbClr", val="FFFFFF")
    etree.SubElement(srgb, f"{{{A_NS}}}alpha", val="0")

    ln = etree.SubElement(spPr, f"{{{A_NS}}}ln")
    etree.SubElement(ln, f"{{{A_NS}}}noFill")


def build_pdf(manifest):
    vw = manifest["viewport"]["width"]
    vh = manifest["viewport"]["height"]
    pages = manifest["pages"]

    doc = pymupdf.open()
    toc = []

    for p in pages:
        page = doc.new_page(width=PDF_WIDTH_PT, height=PDF_HEIGHT_PT)
        page.insert_image(
            pymupdf.Rect(0, 0, PDF_WIDTH_PT, PDF_HEIGHT_PT),
            filename=p["image"],
            keep_proportion=False,
        )

        # Bookmark entry (1-based page index)
        level = 1 if (p["tabIdx"] is None or p["tabIdx"] == 0) else 2
        toc_title = p["tabLabel"] if (level == 2 and p["tabLabel"]) else p["title"]
        toc.append([level, toc_title, p["pageIndex"] + 1])

    # Add clickable internal links after all pages exist
    scale_x = PDF_WIDTH_PT / vw
    scale_y = PDF_HEIGHT_PT / vh

    for p in pages:
        page = doc[p["pageIndex"]]
        for hs in p.get("hotspots", []):
            target_page = hs.get("targetPage")
            if target_page is None or target_page == p["pageIndex"]:
                continue
            rect = pymupdf.Rect(
                hs["x"] * scale_x,
                hs["y"] * scale_y,
                (hs["x"] + hs["w"]) * scale_x,
                (hs["y"] + hs["h"]) * scale_y,
            )
            page.insert_link(
                {
                    "kind": pymupdf.LINK_GOTO,
                    "from": rect,
                    "page": int(target_page),
                    "to": pymupdf.Point(0, 0),
                }
            )

    doc.set_toc(toc)
    doc.set_metadata(
        {
            "title": "Tutorial SAKTI — Panduan Penggunaan Aplikasi Presensi ASN",
            "subject": "Panduan Lengkap Aplikasi Presensi ASN SAKTI",
            "creator": "SAKTI Tutorial Web Exporter",
        }
    )
    doc.save(str(PDF_OUT), garbage=4, deflate=True)
    doc.close()
    print(f"Saved PDF: {PDF_OUT} ({len(pages)} pages)")


def build_pptx(manifest):
    vw = manifest["viewport"]["width"]
    vh = manifest["viewport"]["height"]
    pages = manifest["pages"]

    prs = Presentation()
    prs.slide_width = Inches(SLIDE_WIDTH_IN)
    prs.slide_height = Inches(SLIDE_HEIGHT_IN)
    blank_layout = prs.slide_layouts[6]

    slides = []
    for p in pages:
        slide = prs.slides.add_slide(blank_layout)
        slide.shapes.add_picture(
            p["image"],
            Inches(0),
            Inches(0),
            width=prs.slide_width,
            height=prs.slide_height,
        )
        notes = slide.notes_slide.notes_text_frame
        notes.text = p["title"]
        slides.append(slide)

    # Add transparent clickable hotspot shapes on top of tabs, steps, chips, and links
    for p in pages:
        slide = slides[p["pageIndex"]]
        for hs in p.get("hotspots", []):
            target_page = hs.get("targetPage")
            if target_page is None or target_page == p["pageIndex"]:
                continue
            left = Inches((hs["x"] / vw) * SLIDE_WIDTH_IN)
            top = Inches((hs["y"] / vh) * SLIDE_HEIGHT_IN)
            width = Inches((hs["w"] / vw) * SLIDE_WIDTH_IN)
            height = Inches((hs["h"] / vh) * SLIDE_HEIGHT_IN)

            shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, width, height)
            make_shape_fully_transparent(shape)
            shape.click_action.target_slide = slides[int(target_page)]

    prs.save(str(PPTX_OUT))
    print(f"Saved PPTX: {PPTX_OUT} ({len(pages)} slides)")


def main():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    build_pdf(manifest)
    build_pptx(manifest)


if __name__ == "__main__":
    main()
