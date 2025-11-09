// server.js
const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const { body, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3000;
const REVIEWS_FILE = path.join(__dirname, 'reviews.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Create uploads directory if it doesn't exist
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

// Migrate old messages.json to reviews.json if present
const OLD_MESSAGES_FILE = path.join(__dirname, 'messages.json');
if (fs.existsSync(OLD_MESSAGES_FILE) && !fs.existsSync(REVIEWS_FILE)) {
  try {
    const rawOld = fs.readFileSync(OLD_MESSAGES_FILE, 'utf8');
    const oldArr = JSON.parse(rawOld || '[]');
    const newArr = oldArr.map(o => ({
      id: o.id || Date.now(),
      name: o.name || 'Anonymous',
      review: o.message || o.review || '',
      email: o.email || null,
      receivedAt: o.receivedAt || new Date().toISOString(),
      attachment: o.attachment || null
    }));
    fs.writeFileSync(REVIEWS_FILE, JSON.stringify(newArr, null, 2));
    console.log('Migrated messages.json -> reviews.json');
  } catch (err) {
    console.error('Migration failed', err);
  }
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR)
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.mimetype)) {
      cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'), false);
    }
    cb(null, true);
  }
});

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
// Serve uploaded files so download links work
app.use('/uploads', express.static(UPLOADS_DIR));

// Ensure reviews file exists
if (!fs.existsSync(REVIEWS_FILE)) {
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify([], null, 2));
}

// Simple logging for new submissions
function logSubmission(entry) {
  console.log('New review received:', entry.name);
}

// Validation middleware
const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').trim().optional({ nullable: true, checkFalsy: true })
    .isEmail().withMessage('If provided, email must be valid'),
  body('message').trim().notEmpty().withMessage('Message is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Message must be between 10 and 1000 characters')
];

// POST contact message
app.post('/api/contact', upload.single('attachment'), contactValidation, async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ ok: false, errors: errors.array() });
  }

  const { name, email, message } = req.body || {};
  
  // Store submissions as reviews (don't expose email in public listing)
  const entry = {
    id: Date.now(),
    name,
    review: message,
    email: email || null,  // Store email if provided
    receivedAt: new Date().toISOString(),
    attachment: req.file ? req.file.filename : null
  };

  try {
  // Save to reviews file
  const raw = fs.readFileSync(REVIEWS_FILE, 'utf8');
  const arr = JSON.parse(raw || '[]');
  arr.unshift(entry);
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(arr, null, 2));

    // Log submission
    logSubmission(entry);

    return res.json({ ok: true, saved: entry });
  } catch (err) {
    console.error('Failed to process message', err);
    return res.status(500).json({ ok: false, error: 'Server error' });
  }
});

// Public endpoint to view reviews (no email exposed)
app.get('/api/messages', (req, res) => {
  try {
    const raw = fs.readFileSync(REVIEWS_FILE, 'utf8');
    const arr = JSON.parse(raw || '[]');
    // Sanitize: only return name, review, receivedAt, id, attachment
    const publicArr = arr.map(r => ({
      id: r.id,
      name: r.name,
      review: r.review,
      receivedAt: r.receivedAt,
      attachment: r.attachment || null
    }));
    return res.json(publicArr);
  } catch (err) {
    console.error('Failed to read reviews', err);
    return res.status(500).json([]);
  }
});


app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
