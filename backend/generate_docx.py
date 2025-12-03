#!/usr/bin/env python3
"""
Generate document by replacing table data in original document.
Usage: generate_docx.py <original.docx> <table_data.json> <output.docx>
"""
import sys
import json
from docx import Document


def replace_table_data(original_path, table_data, output_path):
    """
    Open the original document, replace table cell contents, save as new file.
    This preserves all original formatting, styles, headers, footers, etc.
    """
    # Open the original document
    doc = Document(original_path)

    tables_data = table_data.get('tables', [])

    # Iterate through tables in the document
    for table_idx, table in enumerate(doc.tables):
        if table_idx >= len(tables_data):
            break

        edited_table = tables_data[table_idx]
        edited_rows = edited_table.get('rows', [])

        # Iterate through rows
        for row_idx, row in enumerate(table.rows):
            if row_idx >= len(edited_rows):
                break

            edited_cells = edited_rows[row_idx].get('cells', [])

            # Iterate through cells
            for cell_idx, cell in enumerate(row.cells):
                if cell_idx >= len(edited_cells):
                    break

                new_text = edited_cells[cell_idx].get('text', '')

                # Replace cell text while preserving formatting
                # Clear existing paragraphs and set new text
                if cell.paragraphs:
                    # Keep the first paragraph's formatting
                    first_para = cell.paragraphs[0]

                    # Clear all runs in the first paragraph
                    for run in first_para.runs:
                        run.text = ''

                    # If there were runs, set text on the first one
                    if first_para.runs:
                        first_para.runs[0].text = new_text
                    else:
                        # No runs exist, just set paragraph text
                        first_para.text = new_text

                    # Remove any additional paragraphs
                    for para in cell.paragraphs[1:]:
                        p = para._element
                        p.getparent().remove(p)

    # Save to output file
    doc.save(output_path)
    return {'success': True, 'path': output_path}


if __name__ == '__main__':
    if len(sys.argv) < 4:
        print(json.dumps({
            'error': 'Usage: generate_docx.py <original.docx> <table_data.json> <output.docx>'
        }))
        sys.exit(1)

    original_path = sys.argv[1]
    json_path = sys.argv[2]
    output_path = sys.argv[3]

    try:
        # Read table data from JSON file
        with open(json_path, 'r', encoding='utf-8') as f:
            table_data = json.load(f)

        result = replace_table_data(original_path, table_data, output_path)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)
