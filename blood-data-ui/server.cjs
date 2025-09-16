const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Multer Configuration ---
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// --- PostgreSQL Connection ---
const pool = new Pool({
  user: process.env.DB_USER || 'user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'blood_data_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

// --- Database Table Creation ---
const createTable = async () => {
  const client = await pool.connect();
  try {
    const createQuery = `
      CREATE TABLE IF NOT EXISTS blood_data (
        id SERIAL PRIMARY KEY,
        date TEXT,
        tam_kan_sayimi TEXT,
        rbc FLOAT,
        hgb FLOAT,
        hct FLOAT,
        mcv FLOAT,
        mch FLOAT,
        mchc FLOAT,
        rdw_cv FLOAT,
        rdw_sd FLOAT,
        plt FLOAT,
        mpv FLOAT,
        pct FLOAT,
        pdw FLOAT,
        neut_percent FLOAT,
        lymph_percent FLOAT,
        mono_percent FLOAT,
        eo_percent FLOAT,
        baso_percent FLOAT,
        neut_abs FLOAT,
        lymph_abs FLOAT,
        mono_abs FLOAT,
        eo_abs FLOAT,
        baso_abs FLOAT,
        ig_abs FLOAT,
        ig_percent FLOAT,
        nrbc_percent FLOAT,
        nrbc_abs FLOAT,
        p_lcr FLOAT,
        plcc FLOAT,
        sedimentasyon FLOAT,
        tam_kan_yayma TEXT,
        problem TEXT,
        solution TEXT,
        image_path TEXT[]
      );
    `;
    await client.query(createQuery);
    console.log('Table checked/created successfully.');
  } catch (err) {
    console.error('Error creating table', err.stack);
  } finally {
    client.release();
  }
};

// --- API Endpoints ---
app.get('/api/blood-data', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM blood_data ORDER BY date DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.stack);
    res.status(500).send('Error fetching data');
  }
});

app.post('/api/blood-data', upload.array('image_path'), async (req, res) => {
  const data = req.body;
  
  if (req.files) {
    data.image_path = req.files.map(file => `/uploads/${file.filename}`);
  }

  const numericFields = ['rbc', 'hgb', 'hct', 'mcv', 'mch', 'mchc', 'rdw_cv', 'rdw_sd', 'plt', 'mpv', 'pct', 'pdw', 'neut_percent', 'lymph_percent', 'mono_percent', 'eo_percent', 'baso_percent', 'neut_abs', 'lymph_abs', 'mono_abs', 'eo_abs', 'baso_abs', 'ig_abs', 'ig_percent', 'nrbc_percent', 'nrbc_abs', 'p_lcr', 'plcc', 'sedimentasyon'];
  numericFields.forEach(field => {
    if (data[field]) {
      data[field] = parseFloat(data[field]);
    } else {
      data[field] = null;
    }
  });

  const columns = Object.keys(data).map(col => `"${col}"`).join(', ');
  const values = Object.values(data);
  const valuePlaceholders = values.map((_, i) => `$${i + 1}`).join(', ');

  const query = `INSERT INTO blood_data (${columns}) VALUES (${valuePlaceholders}) RETURNING *`;

  try {
    const result = await pool.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Query:', query);
    console.error('Values:', values);
    console.error(err.stack);
    res.status(500).send('Error inserting data');
  }
});

app.delete('/api/blood-data/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM blood_data WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount > 0) {
      res.status(200).json({ message: `Entry with ID ${id} deleted successfully.` });
    } else {
      res.status(404).json({ message: `Entry with ID ${id} not found.` });
    }
  } catch (err) {
    console.error(err.stack);
    res.status(500).send('Error deleting data');
  }
});

app.put('/api/blood-data/:id', upload.array('image_path'), async (req, res) => {
  const { id } = req.params;
  const data = req.body;

  const dataToUpdate = { ...data };
  delete dataToUpdate.id;

  let newImagePaths = [];
  if (req.files && req.files.length > 0) {
    newImagePaths = req.files.map(file => `/uploads/${file.filename}`);
    dataToUpdate.image_path = newImagePaths; // Only set if new images are uploaded
  } else if (dataToUpdate.image_path) {
    // If no new files are uploaded, but image_path was sent in body (e.g., existing paths from frontend)
    // This case might occur if frontend sends existing image paths as a comma-separated string
    // We should parse it and keep it, or if it's an empty string, it means clear existing images.
    const existingPathsFromBody = dataToUpdate.image_path.split(',').filter(Boolean);
    if (existingPathsFromBody.length > 0) {
      dataToUpdate.image_path = existingPathsFromBody;
    } else {
      // If image_path was sent as an empty string, it means clear existing images
      dataToUpdate.image_path = [];
    }
  } else {
    // If no new files and no image_path in body, then don't update image_path column at all
    delete dataToUpdate.image_path;
  }

  // Convert empty strings to null for all fields
  for (const key in dataToUpdate) {
    if (typeof dataToUpdate[key] === 'string' && dataToUpdate[key].trim() === '') {
      dataToUpdate[key] = null;
    }
  }

  const numericFields = ['rbc', 'hgb', 'hct', 'mcv', 'mch', 'mchc', 'rdw_cv', 'rdw_sd', 'plt', 'mpv', 'pct', 'pdw', 'neut_percent', 'lymph_percent', 'mono_percent', 'eo_percent', 'baso_percent', 'neut_abs', 'lymph_abs', 'mono_abs', 'eo_abs', 'baso_abs', 'ig_abs', 'ig_percent', 'nrbc_percent', 'nrbc_abs', 'p_lcr', 'plcc', 'sedimentasyon'];
  numericFields.forEach(field => {
    if (dataToUpdate[field] !== null && typeof dataToUpdate[field] === 'string') { // Only parse if it's a non-null string
      dataToUpdate[field] = parseFloat(dataToUpdate[field]);
    }
    // If it's already null (from the previous loop) or not a string, leave it as is.
  });

  const cols = [];
  const vals = [];
  let paramIndex = 1;

  for (const key in dataToUpdate) {
    cols.push(`"${key}" = $${paramIndex}`);
    vals.push(dataToUpdate[key]);
    paramIndex++;
  }

  if (cols.length === 0) {
    // If no fields to update, return existing data
    const existingData = await pool.query('SELECT * FROM blood_data WHERE id = $1', [id]);
    return res.json(existingData.rows[0]);
  }

  vals.push(id); // Add id for WHERE clause

  const query = `UPDATE blood_data SET ${cols.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

  try {
    const result = await pool.query(query, vals);
    if (result.rowCount > 0) {
      res.status(200).json(result.rows[0]);
    } else {
      res.status(404).json({ message: `Entry with ID ${id} not found.` });
    }
  } catch (err) {
    console.error('Query:', query);
    console.error('Values:', vals);
    console.error(err.stack);
    res.status(500).send('Error updating data');
  }
});

// --- Server Start ---
app.listen(port, async () => {
  await createTable();
  console.log(`Server running on http://localhost:${port}`);
});