require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { initializeDatabase, getDb, saveDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads', 'templates');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.docx') {
      cb(null, true);
    } else {
      cb(new Error('Only .docx files are allowed'), false);
    }
  }
});

// Configure multer for profile image uploads
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads', 'profile');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, 'profile' + ext);
  }
});

const profileUpload = multer({
  storage: profileStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
});

// Serve static files for profile images
app.use('/uploads/profile', express.static(path.join(__dirname, 'uploads', 'profile')));

// Serve static files for template thumbnails
app.use('/uploads/thumbnails', express.static(path.join(__dirname, 'uploads', 'thumbnails')));

// Helper function to convert sql.js results to array of objects
function queryToObjects(result) {
  if (!result || result.length === 0) return [];
  const columns = result[0].columns;
  const values = result[0].values;
  return values.map(row => {
    const obj = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });
}

// ============ Events Routes ============

// Get all events
app.get('/api/events', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM events ORDER BY date ASC');
    const events = queryToObjects(result);
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single event
app.get('/api/events/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec(`SELECT * FROM events WHERE id = ${parseInt(req.params.id)}`);
    const events = queryToObjects(result);
    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(events[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create event
app.post('/api/events', (req, res) => {
  try {
    const db = getDb();
    const { name, date, time, location, guests, budget, status, notes } = req.body;
    db.run(
      `INSERT INTO events (name, date, time, location, guests, budget, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, date, time, location, guests || 0, budget || 0, status || 'טיוטה', notes]
    );

    // Get the last inserted ID
    const idResult = db.exec('SELECT last_insert_rowid() as id');
    const id = idResult[0].values[0][0];

    const result = db.exec(`SELECT * FROM events WHERE id = ${id}`);
    const newEvent = queryToObjects(result)[0];

    saveDatabase();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update event
app.put('/api/events/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, date, time, location, guests, budget, status, notes } = req.body;
    const id = parseInt(req.params.id);

    db.run(
      `UPDATE events SET name = ?, date = ?, time = ?, location = ?, guests = ?, budget = ?, status = ?, notes = ?, updated_at = datetime('now') WHERE id = ?`,
      [name, date, time, location, guests, budget, status, notes, id]
    );

    const result = db.exec(`SELECT * FROM events WHERE id = ${id}`);
    const events = queryToObjects(result);

    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    saveDatabase();
    res.json(events[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete event
app.delete('/api/events/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id);

    // Check if event exists first
    const checkResult = db.exec(`SELECT id FROM events WHERE id = ${id}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    db.run(`DELETE FROM events WHERE id = ${id}`);
    saveDatabase();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Event Equipment Routes ============

// Get equipment for an event
app.get('/api/events/:id/equipment', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec(`SELECT * FROM equipment WHERE event_id = ${parseInt(req.params.id)}`);
    const equipment = queryToObjects(result);
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add equipment to an event
app.post('/api/events/:id/equipment', (req, res) => {
  try {
    const db = getDb();
    const { item_name, quoted_price, actual_price, notes } = req.body;
    const eventId = parseInt(req.params.id);

    db.run(
      `INSERT INTO equipment (event_id, item_name, quoted_price, actual_price, notes) VALUES (?, ?, ?, ?, ?)`,
      [eventId, item_name, quoted_price || 0, actual_price || 0, notes || '']
    );

    const idResult = db.exec('SELECT last_insert_rowid() as id');
    const id = idResult[0].values[0][0];

    const result = db.exec(`SELECT * FROM equipment WHERE id = ${id}`);
    const newEquipment = queryToObjects(result)[0];

    saveDatabase();
    res.status(201).json(newEquipment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update equipment
app.put('/api/equipment/:id', (req, res) => {
  try {
    const db = getDb();
    const { item_name, quoted_price, actual_price, notes } = req.body;
    const id = parseInt(req.params.id);

    db.run(
      `UPDATE equipment SET item_name = ?, quoted_price = ?, actual_price = ?, notes = ? WHERE id = ?`,
      [item_name, quoted_price || 0, actual_price || 0, notes || '', id]
    );

    const result = db.exec(`SELECT * FROM equipment WHERE id = ${id}`);
    const equipment = queryToObjects(result);

    if (equipment.length === 0) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    saveDatabase();
    res.json(equipment[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete equipment
app.delete('/api/equipment/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id);

    const checkResult = db.exec(`SELECT id FROM equipment WHERE id = ${id}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Equipment not found' });
    }

    db.run(`DELETE FROM equipment WHERE id = ${id}`);
    saveDatabase();
    res.json({ message: 'Equipment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Templates Routes ============

// Get all templates
app.get('/api/templates', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM templates ORDER BY last_used DESC');
    const templates = queryToObjects(result);

    // Add thumbnail URLs
    templates.forEach(template => {
      if (template.thumbnail_path) {
        template.thumbnail_url = `http://localhost:${PORT}/uploads/thumbnails/${path.basename(template.thumbnail_path)}`;
      }
    });

    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single template
app.get('/api/templates/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec(`SELECT * FROM templates WHERE id = ${parseInt(req.params.id)}`);
    const templates = queryToObjects(result);
    if (templates.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(templates[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create template
app.post('/api/templates', (req, res) => {
  try {
    const db = getDb();
    const { name, type, file_path } = req.body;

    db.run(
      `INSERT INTO templates (name, type, file_path, last_used) VALUES (?, ?, ?, datetime('now'))`,
      [name, type, file_path]
    );

    const idResult = db.exec('SELECT last_insert_rowid() as id');
    const id = idResult[0].values[0][0];

    const result = db.exec(`SELECT * FROM templates WHERE id = ${id}`);
    const newTemplate = queryToObjects(result)[0];

    saveDatabase();
    res.status(201).json(newTemplate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update template
app.put('/api/templates/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, type, file_path } = req.body;
    const id = parseInt(req.params.id);

    db.run(
      `UPDATE templates SET name = ?, type = ?, file_path = ?, last_used = datetime('now') WHERE id = ?`,
      [name, type, file_path, id]
    );

    const result = db.exec(`SELECT * FROM templates WHERE id = ${id}`);
    const templates = queryToObjects(result);

    if (templates.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    saveDatabase();
    res.json(templates[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete template
app.delete('/api/templates/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id);

    const checkResult = db.exec(`SELECT id, file_path, thumbnail_path FROM templates WHERE id = ${id}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Delete the file if it exists
    const filePath = checkResult[0].values[0][1];
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete the thumbnail if it exists
    const thumbnailPath = checkResult[0].values[0][2];
    if (thumbnailPath && fs.existsSync(thumbnailPath)) {
      fs.unlinkSync(thumbnailPath);
    }

    db.run(`DELETE FROM templates WHERE id = ${id}`);
    saveDatabase();
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update template name
app.patch('/api/templates/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id);
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // Check if template exists
    const checkResult = db.exec(`SELECT id FROM templates WHERE id = ${id}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    db.run(`UPDATE templates SET name = ? WHERE id = ?`, [name.trim(), id]);

    const result = db.exec(`SELECT * FROM templates WHERE id = ${id}`);
    const template = queryToObjects(result)[0];

    if (template.thumbnail_path) {
      template.thumbnail_url = `http://localhost:${PORT}/uploads/thumbnails/${path.basename(template.thumbnail_path)}`;
    }

    saveDatabase();
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload template file
app.post('/api/templates/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const db = getDb();
    const name = req.body.name || path.basename(req.file.originalname, '.docx');
    const type = 'מסמך Word';
    const filePath = req.file.path;

    // Generate thumbnail
    let thumbnailPath = null;
    const thumbnailDir = path.join(__dirname, 'uploads', 'thumbnails');
    if (!fs.existsSync(thumbnailDir)) {
      fs.mkdirSync(thumbnailDir, { recursive: true });
    }

    const thumbnailFilename = `${Date.now()}-${Math.round(Math.random() * 1E9)}.png`;
    const thumbnailOutputPath = path.join(thumbnailDir, thumbnailFilename);

    // Try to generate thumbnail using Python script
    const pythonScript = path.join(__dirname, 'generate_thumbnail.py');
    try {
      const thumbnailProcess = spawn('python', [pythonScript, filePath, thumbnailOutputPath]);

      await new Promise((resolve, reject) => {
        let stdout = '';
        let stderr = '';

        thumbnailProcess.stdout.on('data', (data) => { stdout += data.toString(); });
        thumbnailProcess.stderr.on('data', (data) => { stderr += data.toString(); });

        thumbnailProcess.on('close', (code) => {
          if (code === 0) {
            try {
              const result = JSON.parse(stdout);
              if (result.success) {
                thumbnailPath = thumbnailOutputPath;
              }
            } catch (e) {
              console.error('Failed to parse thumbnail result:', e);
            }
          } else {
            console.error('Thumbnail generation failed:', stderr || stdout);
          }
          resolve(); // Continue even if thumbnail fails
        });

        thumbnailProcess.on('error', (err) => {
          console.error('Failed to spawn thumbnail process:', err);
          resolve(); // Continue even if thumbnail fails
        });
      });
    } catch (thumbnailError) {
      console.error('Thumbnail generation error:', thumbnailError);
      // Continue without thumbnail
    }

    db.run(
      `INSERT INTO templates (name, type, file_path, thumbnail_path, last_used) VALUES (?, ?, ?, ?, datetime('now'))`,
      [name, type, filePath, thumbnailPath]
    );

    const idResult = db.exec('SELECT last_insert_rowid() as id');
    const id = idResult[0].values[0][0];

    const result = db.exec(`SELECT * FROM templates WHERE id = ${id}`);
    const newTemplate = queryToObjects(result)[0];

    // Add thumbnail URL if exists
    if (newTemplate.thumbnail_path) {
      newTemplate.thumbnail_url = `http://localhost:${PORT}/uploads/thumbnails/${path.basename(newTemplate.thumbnail_path)}`;
    }

    saveDatabase();
    res.status(201).json(newTemplate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download template file
app.get('/api/templates/:id/download', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id);

    const result = db.exec(`SELECT * FROM templates WHERE id = ${id}`);
    const templates = queryToObjects(result);

    if (templates.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const template = templates[0];
    if (!template.file_path || !fs.existsSync(template.file_path)) {
      return res.status(404).json({ error: 'Template file not found' });
    }

    res.download(template.file_path, `${template.name}.docx`);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Event Table Routes (Custom Tables) ============

// Get custom table for an event
app.get('/api/events/:id/table', (req, res) => {
  try {
    const db = getDb();
    const eventId = parseInt(req.params.id);

    const result = db.exec(`SELECT * FROM event_tables WHERE event_id = ${eventId}`);
    const tables = queryToObjects(result);

    if (tables.length === 0) {
      // Return empty table structure with default columns
      return res.json({
        columns: ['שם הפריט', 'כמות', 'מחיר מצוטט', 'מחיר בפועל', 'רווח/הפסד'],
        rows: []
      });
    }

    const tableData = JSON.parse(tables[0].table_data);
    res.json(tableData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save/update custom table for an event
app.put('/api/events/:id/table', (req, res) => {
  try {
    const db = getDb();
    const eventId = parseInt(req.params.id);
    const { columns, rows } = req.body;

    const tableData = JSON.stringify({ columns, rows });

    // Check if table exists for this event
    const checkResult = db.exec(`SELECT id FROM event_tables WHERE event_id = ${eventId}`);

    if (checkResult.length > 0 && checkResult[0].values.length > 0) {
      // Update existing
      db.run(
        `UPDATE event_tables SET table_data = ?, updated_at = datetime('now') WHERE event_id = ?`,
        [tableData, eventId]
      );
    } else {
      // Insert new
      db.run(
        `INSERT INTO event_tables (event_id, table_data) VALUES (?, ?)`,
        [eventId, tableData]
      );
    }

    saveDatabase();
    res.json({ success: true, columns, rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Document Generation ============

// Generate document by replacing template table with event table data
app.post('/api/generate-document', async (req, res) => {
  try {
    const db = getDb();
    const { templateId, eventId, selectedColumns, selectedRows } = req.body;

    // Get template
    const templateResult = db.exec(`SELECT * FROM templates WHERE id = ${parseInt(templateId)}`);
    const templates = queryToObjects(templateResult);

    if (templates.length === 0) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const template = templates[0];
    if (!template.file_path || !fs.existsSync(template.file_path)) {
      return res.status(404).json({ error: 'Template file not found' });
    }

    // Get event table data
    const tableResult = db.exec(`SELECT * FROM event_tables WHERE event_id = ${parseInt(eventId)}`);
    const tables = queryToObjects(tableResult);

    let tableData = { columns: [], rows: [] };
    if (tables.length > 0) {
      tableData = JSON.parse(tables[0].table_data);
    }

    // Get event name for output filename
    const eventResult = db.exec(`SELECT name FROM events WHERE id = ${parseInt(eventId)}`);
    const events = queryToObjects(eventResult);
    const eventName = events.length > 0 ? events[0].name : 'document';

    // Column order (matching CustomTableEditor):
    // מוצר (item_name), מחיר מצוטט (quoted_price), מחיר בפועל (actual_price), רווח/הפסד (profit_loss), כמות (quantity)
    // For PDF: Rename "מחיר מצוטט" → "מחיר יחידה" and add "סה"כ" = quantity × quoted_price

    // Convert row to cells array based on format (new order + סה"כ column for PDF)
    const rowToCellsArray = (row) => {
      if (Array.isArray(row)) {
        // Old format - add empty סה"כ
        return [...row.map(cell => String(cell || '')), ''];
      } else {
        const quotedPrice = parseFloat(row.quoted_price) || 0;
        const actualPrice = parseFloat(row.actual_price) || 0;
        const quantity = parseFloat(row.quantity) || 0;
        const profitLoss = quotedPrice - actualPrice;
        const total = quantity * quotedPrice; // סה"כ = כמות × מחיר מצוטט

        // Column order: מוצר, מחיר יחידה (was מחיר מצוטט), מחיר בפועל, רווח/הפסד, כמות, סה"כ, הערות
        // הערות is LAST = LEFTMOST in RTL
        return [
          String(row.item_name || ''),
          String(row.quoted_price || ''),
          String(row.actual_price || ''),
          String(profitLoss),
          String(row.quantity || ''),
          String(total), // סה"כ - calculated
          String(row.notes || ''), // הערות - LEFTMOST in RTL (last in array)
        ];
      }
    };

    // Ensure rows is an array
    const allRows = Array.isArray(tableData.rows) ? tableData.rows : [];
    let allColumns = Array.isArray(tableData.columns) ? tableData.columns : [];

    // Add סה"כ and הערות columns for PDF
    // Also rename "מחיר מצוטט" to "מחיר יחידה" for PDF
    // Remove הערות from allColumns first (it will be added at the end to be LEFTMOST in RTL)
    const pdfColumns = allColumns
      .filter(col => col !== 'הערות')
      .map(col => col === 'מחיר מצוטט' ? 'מחיר יחידה' : col);
    pdfColumns.push('סה"כ');
    pdfColumns.push('הערות'); // הערות is LAST = LEFTMOST in RTL

    // Filter rows based on selectedRows (if provided)
    const filteredRows = selectedRows
      ? allRows.filter((_, index) => selectedRows[index])
      : allRows;

    // For columns, add סה"כ and הערות to the selection (always included)
    // Note: we removed הערות from original columns, so we need to add 2 trues
    const extendedSelectedColumns = selectedColumns
      ? [...selectedColumns.filter((_, i) => allColumns[i] !== 'הערות'), true, true] // Add סה"כ and הערות
      : null;

    // Filter columns based on selectedColumns (if provided)
    const filteredColumns = extendedSelectedColumns
      ? pdfColumns.filter((_, index) => extendedSelectedColumns[index])
      : pdfColumns;

    // Convert rows to cells and filter columns
    const convertRowToCells = (row) => {
      const allCells = rowToCellsArray(row);
      const filteredCells = extendedSelectedColumns
        ? allCells.filter((_, index) => extendedSelectedColumns[index])
        : allCells;
      return { cells: filteredCells.map(text => ({ text })) };
    };

    const docxTableData = {
      tables: [{
        rows: [
          // Header row (filtered columns with renamed "מחיר יחידה" and סה"כ)
          { cells: filteredColumns.map(col => ({ text: col })) },
          // Data rows (filtered, including סה"כ calculation)
          ...filteredRows.map(convertRowToCells)
        ]
      }]
    };

    // Create temp files for the Python script
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const jsonPath = path.join(tempDir, `table_${Date.now()}.json`);
    const outputPath = path.join(tempDir, `output_${Date.now()}.docx`);

    fs.writeFileSync(jsonPath, JSON.stringify(docxTableData, null, 2), 'utf-8');

    // Run Python script
    const pythonScript = path.join(__dirname, 'generate_docx.py');
    const pythonProcess = spawn('python', [pythonScript, template.file_path, jsonPath, outputPath]);

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      // Clean up JSON temp file
      if (fs.existsSync(jsonPath)) {
        fs.unlinkSync(jsonPath);
      }

      if (code !== 0) {
        return res.status(500).json({ error: stderr || 'Failed to generate document' });
      }

      try {
        const result = JSON.parse(stdout);
        if (result.error) {
          return res.status(500).json({ error: result.error });
        }

        // Send the generated file
        res.download(outputPath, `${eventName}.docx`, (err) => {
          // Clean up output file after sending
          if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
          }
        });
      } catch (parseError) {
        return res.status(500).json({ error: 'Failed to parse Python script output' });
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ User Profile Routes ============

// Get user profile
app.get('/api/profile', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM user_profile WHERE id = 1');
    const profiles = queryToObjects(result);

    if (profiles.length === 0) {
      return res.json({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        address: '',
        role: '',
        image_path: null
      });
    }

    const profile = profiles[0];
    // Convert image_path to URL if exists
    if (profile.image_path) {
      profile.image_url = `http://localhost:${PORT}/uploads/profile/${path.basename(profile.image_path)}`;
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
app.put('/api/profile', (req, res) => {
  try {
    const db = getDb();
    const { first_name, last_name, email, phone, address, role } = req.body;

    db.run(
      `UPDATE user_profile SET first_name = ?, last_name = ?, email = ?, phone = ?, address = ?, role = ?, updated_at = datetime('now') WHERE id = 1`,
      [first_name || '', last_name || '', email || '', phone || '', address || '', role || '']
    );

    const result = db.exec('SELECT * FROM user_profile WHERE id = 1');
    const profile = queryToObjects(result)[0];

    if (profile.image_path) {
      profile.image_url = `http://localhost:${PORT}/uploads/profile/${path.basename(profile.image_path)}`;
    }

    saveDatabase();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload profile image
app.post('/api/profile/image', profileUpload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const db = getDb();
    const imagePath = req.file.path;

    db.run(
      `UPDATE user_profile SET image_path = ?, updated_at = datetime('now') WHERE id = 1`,
      [imagePath]
    );

    const imageUrl = `http://localhost:${PORT}/uploads/profile/${req.file.filename}`;

    saveDatabase();
    res.json({ image_path: imagePath, image_url: imageUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Workers Routes ============

// Get all workers
app.get('/api/workers', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec('SELECT * FROM workers ORDER BY name ASC');
    const workers = queryToObjects(result);
    res.json(workers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single worker
app.get('/api/workers/:id', (req, res) => {
  try {
    const db = getDb();
    const result = db.exec(`SELECT * FROM workers WHERE id = ${parseInt(req.params.id)}`);
    const workers = queryToObjects(result);
    if (workers.length === 0) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    res.json(workers[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create worker
app.post('/api/workers', (req, res) => {
  try {
    const db = getDb();
    const { name, role, phone, email, notes } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    db.run(
      `INSERT INTO workers (name, role, phone, email, notes) VALUES (?, ?, ?, ?, ?)`,
      [name.trim(), role || '', phone || '', email || '', notes || '']
    );

    const idResult = db.exec('SELECT last_insert_rowid() as id');
    const id = idResult[0].values[0][0];

    const result = db.exec(`SELECT * FROM workers WHERE id = ${id}`);
    const newWorker = queryToObjects(result)[0];

    saveDatabase();
    res.status(201).json(newWorker);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update worker
app.put('/api/workers/:id', (req, res) => {
  try {
    const db = getDb();
    const { name, role, phone, email, notes } = req.body;
    const id = parseInt(req.params.id);

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // Check if worker exists
    const checkResult = db.exec(`SELECT id FROM workers WHERE id = ${id}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    db.run(
      `UPDATE workers SET name = ?, role = ?, phone = ?, email = ?, notes = ? WHERE id = ?`,
      [name.trim(), role || '', phone || '', email || '', notes || '', id]
    );

    const result = db.exec(`SELECT * FROM workers WHERE id = ${id}`);
    const worker = queryToObjects(result)[0];

    saveDatabase();
    res.json(worker);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete worker
app.delete('/api/workers/:id', (req, res) => {
  try {
    const db = getDb();
    const id = parseInt(req.params.id);

    const checkResult = db.exec(`SELECT id FROM workers WHERE id = ${id}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    db.run(`DELETE FROM workers WHERE id = ${id}`);
    saveDatabase();
    res.json({ message: 'Worker deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Event-Worker Assignment Routes ============

// Get workers assigned to an event
app.get('/api/events/:id/workers', (req, res) => {
  try {
    const db = getDb();
    const eventId = parseInt(req.params.id);
    const result = db.exec(`
      SELECT w.* FROM workers w
      INNER JOIN event_workers ew ON w.id = ew.worker_id
      WHERE ew.event_id = ${eventId}
      ORDER BY w.name ASC
    `);
    const workers = queryToObjects(result);
    res.json(workers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign worker to event
app.post('/api/events/:id/workers', (req, res) => {
  try {
    const db = getDb();
    const eventId = parseInt(req.params.id);
    const { workerId } = req.body;

    if (!workerId) {
      return res.status(400).json({ error: 'Worker ID is required' });
    }

    // Check if assignment already exists
    const checkResult = db.exec(`SELECT id FROM event_workers WHERE event_id = ${eventId} AND worker_id = ${parseInt(workerId)}`);
    if (checkResult.length > 0 && checkResult[0].values.length > 0) {
      return res.status(400).json({ error: 'Worker already assigned to this event' });
    }

    db.run(
      `INSERT INTO event_workers (event_id, worker_id) VALUES (?, ?)`,
      [eventId, parseInt(workerId)]
    );

    saveDatabase();
    res.status(201).json({ message: 'Worker assigned successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove worker from event
app.delete('/api/events/:id/workers/:workerId', (req, res) => {
  try {
    const db = getDb();
    const eventId = parseInt(req.params.id);
    const workerId = parseInt(req.params.workerId);

    const checkResult = db.exec(`SELECT id FROM event_workers WHERE event_id = ${eventId} AND worker_id = ${workerId}`);
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: 'Worker assignment not found' });
    }

    db.run(`DELETE FROM event_workers WHERE event_id = ${eventId} AND worker_id = ${workerId}`);
    saveDatabase();
    res.json({ message: 'Worker removed from event successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ Dashboard Stats ============

app.get('/api/stats', (req, res) => {
  try {
    const db = getDb();

    const totalResult = db.exec('SELECT COUNT(*) as count FROM events');
    const totalEvents = totalResult.length > 0 ? totalResult[0].values[0][0] : 0;

    const upcomingResult = db.exec(`
      SELECT COUNT(*) as count FROM events
      WHERE date >= date('now') AND date <= date('now', '+30 days')
    `);
    const upcomingEvents = upcomingResult.length > 0 ? upcomingResult[0].values[0][0] : 0;

    const thisMonthResult = db.exec(`
      SELECT COUNT(*) as count FROM events
      WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')
    `);
    const thisMonthEvents = thisMonthResult.length > 0 ? thisMonthResult[0].values[0][0] : 0;

    const revenueResult = db.exec(`
      SELECT COALESCE(SUM(budget), 0) as total FROM events
      WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')
    `);
    const monthlyRevenue = revenueResult.length > 0 ? revenueResult[0].values[0][0] : 0;

    res.json({
      totalEvents,
      upcomingEvents,
      thisMonthEvents,
      monthlyRevenue
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ AI Chat Endpoint ============

const AI_SYSTEM_PROMPT = `אתה עוזר AI של אפליקציית אפקט - מערכת לניהול אירועים.

מבנה האפליקציה:
- לוח בקרה (/) - סקירה כללית וסטטיסטיקות
- אירועים (/events) - ניהול אירועים, יצירה, עריכה, מחיקה
- תבניות (/templates) - העלאת תבניות Word ליצירת מסמכים
- עובדים (/workers) - ניהול צוות עובדים והקצאתם לאירועים
- הגדרות (/settings) - פרטי פרופיל המשתמש

איך ליצור אירוע:
1. לחץ על "אירועים" בתפריט הצדדי
2. לחץ על "אירוע חדש"
3. מלא את הפרטים: שם, תאריך, שעה, מיקום, מספר אורחים, תקציב
4. לחץ "שמור"

איך ליצור הצעת מחיר:
1. היכנס לפרטי האירוע
2. מלא את טבלת הפריטים (מוצר, מחיר מצוטט, מחיר בפועל, כמות)
3. לחץ "צור הצעת מחיר"
4. בחר תבנית Word
5. בחר עמודות ושורות להכללה
6. הורד את המסמך

איך להקצות עובדים לאירוע:
1. היכנס לפרטי האירוע
2. בצד שמאל יש קטע "עובדים מוקצים"
3. לחץ על + להוספת עובד
4. בחר עובד מהרשימה

איך להוסיף עובד חדש:
1. לחץ על "עובדים" בתפריט הצדדי
2. לחץ על "עובד חדש"
3. מלא את הפרטים: שם, תפקיד, טלפון, אימייל
4. לחץ "הוסף עובד"

ענה בעברית בצורה ידידותית ומקצועית. תן תשובות קצרות וממוקדות.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your-api-key-here') {
      return res.status(500).json({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in backend/.env file.' });
    }

    // Build messages array with system prompt
    const openaiMessages = [
      { role: 'system', content: AI_SYSTEM_PROMPT },
      ...messages
    ];

    // Call OpenAI API using fetch
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: openaiMessages,
        max_tokens: 500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API error:', errorData);
      return res.status(response.status).json({ error: errorData.error?.message || 'OpenAI API error' });
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content || 'מצטער, לא הצלחתי לעבד את הבקשה';

    res.json({ message: assistantMessage });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Initialize database and start server
async function startServer() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
