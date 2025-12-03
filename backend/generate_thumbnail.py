#!/usr/bin/env python3
"""
Generate thumbnail preview from Word document (.docx)
Converts docx -> PDF -> PNG (first page only)
Requires: LibreOffice, pdf2image (poppler)
"""

import sys
import os
import json
import subprocess
import tempfile
from pathlib import Path

def check_libreoffice():
    """Check if LibreOffice is available"""
    try:
        # Try common LibreOffice commands and paths
        commands = [
            'soffice',
            'libreoffice',
            'soffice.exe',
            r'C:\Program Files\LibreOffice\program\soffice.exe',  # Windows default
            '/usr/bin/libreoffice',  # Linux
            '/Applications/LibreOffice.app/Contents/MacOS/soffice',  # macOS
        ]
        for cmd in commands:
            try:
                result = subprocess.run([cmd, '--version'],
                                       capture_output=True,
                                       timeout=5)
                if result.returncode == 0:
                    return cmd
            except (FileNotFoundError, subprocess.TimeoutExpired):
                continue
        return None
    except Exception:
        return None

def convert_docx_to_pdf(docx_path, output_dir):
    """Convert docx to PDF using LibreOffice"""
    soffice_cmd = check_libreoffice()
    if not soffice_cmd:
        return None, "LibreOffice not found"

    try:
        # LibreOffice command to convert to PDF
        result = subprocess.run([
            soffice_cmd,
            '--headless',
            '--convert-to', 'pdf',
            '--outdir', output_dir,
            docx_path
        ], capture_output=True, timeout=60)

        if result.returncode != 0:
            return None, f"LibreOffice conversion failed: {result.stderr.decode()}"

        # Get the output PDF path
        docx_name = Path(docx_path).stem
        pdf_path = os.path.join(output_dir, f"{docx_name}.pdf")

        if os.path.exists(pdf_path):
            return pdf_path, None
        else:
            return None, "PDF file not created"

    except subprocess.TimeoutExpired:
        return None, "LibreOffice conversion timed out"
    except Exception as e:
        return None, str(e)

def convert_pdf_to_image(pdf_path, output_path):
    """Convert first page of PDF to PNG image"""
    try:
        from pdf2image import convert_from_path

        # Convert only first page
        images = convert_from_path(pdf_path, first_page=1, last_page=1, dpi=150)

        if images:
            # Resize to thumbnail size (max 400px width)
            img = images[0]
            max_width = 400
            if img.width > max_width:
                ratio = max_width / img.width
                new_size = (max_width, int(img.height * ratio))
                img = img.resize(new_size)

            img.save(output_path, 'PNG')
            return output_path, None
        else:
            return None, "No pages found in PDF"

    except ImportError:
        return None, "pdf2image not installed. Run: pip install pdf2image"
    except Exception as e:
        return None, str(e)

def generate_thumbnail(docx_path, output_path):
    """Main function to generate thumbnail from docx"""

    # Create temp directory for intermediate PDF
    with tempfile.TemporaryDirectory() as temp_dir:
        # Step 1: Convert docx to PDF
        pdf_path, error = convert_docx_to_pdf(docx_path, temp_dir)
        if error:
            return {"success": False, "error": f"PDF conversion failed: {error}"}

        # Step 2: Convert PDF to image
        thumbnail_path, error = convert_pdf_to_image(pdf_path, output_path)
        if error:
            return {"success": False, "error": f"Image conversion failed: {error}"}

        return {"success": True, "thumbnail_path": thumbnail_path}

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(json.dumps({"success": False, "error": "Usage: generate_thumbnail.py <docx_path> <output_path>"}))
        sys.exit(1)

    docx_path = sys.argv[1]
    output_path = sys.argv[2]

    if not os.path.exists(docx_path):
        print(json.dumps({"success": False, "error": f"File not found: {docx_path}"}))
        sys.exit(1)

    result = generate_thumbnail(docx_path, output_path)
    print(json.dumps(result))
    sys.exit(0 if result["success"] else 1)
