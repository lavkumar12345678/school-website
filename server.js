const express = require('express');
const path = require('path');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./database');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'super-secret-key-change-in-production'; // Keep it simple for now
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the current directory
app.use(express.static(path.join(__dirname, '')));
// Serve uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Multer Configuration ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const type = req.body.type || 'photos';
        const dir = path.join(__dirname, 'uploads', type === 'video' ? 'videos' : 'photos');
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Only images and videos are allowed!'));
        }
    }
});

// --- API Endpoints ---

// Get all notices
app.get('/api/notices', (req, res) => {
    db.all(`SELECT * FROM notices ORDER BY date ASC`, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

// Submit contact/admission form
app.post('/api/contact', (req, res) => {
    const { name, email, phone, program, message } = req.body;

    // Basic validation
    if (!name || (!email && !phone)) {
        return res.status(400).json({ error: "Name and either email or phone are required." });
    }

    const insertQuery = `INSERT INTO contacts (name, email, phone, program, message) VALUES (?,?,?,?,?)`;
    db.run(insertQuery, [name, email || '', phone || '', program || '', message || ''], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: "success",
            data: { id: this.lastID }
        });
    });
});

// --- Authentication ---
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    db.get(`SELECT * FROM admins WHERE username = ?`, [username], (err, admin) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (!admin) return res.status(401).json({ error: "Invalid credentials" });

        const isPasswordValid = bcrypt.compareSync(password, admin.password);
        if (!isPasswordValid) return res.status(401).json({ error: "Invalid credentials" });

        const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ message: "success", token });
    });
});

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: "Access denied. No token provided." });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid or expired token." });
        req.user = user;
        next();
    });
};

// Admin Route: Add a new notice
app.post('/api/notices', authenticateToken, (req, res) => {
    const { title, description } = req.body;

    if (!title || !description) {
        return res.status(400).json({ error: "Title and description are required." });
    }

    // Get current date for display
    const dateObj = new Date();
    const dateStr = dateObj.toISOString().split('T')[0];
    const day = dateObj.getDate().toString().padStart(2, '0');
    const month = dateObj.toLocaleString('default', { month: 'short' });

    const insertQuery = `INSERT INTO notices (title, day, month, description, date) VALUES (?,?,?,?,?)`;
    db.run(insertQuery, [title, day, month, description, dateStr], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: "success",
            data: { id: this.lastID }
        });
    });
});

// Admin Route: Delete a notice
app.delete('/api/notices/:id', authenticateToken, (req, res) => {
    const { id } = req.params;

    db.run(`DELETE FROM notices WHERE id = ?`, id, function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: "deleted", changes: this.changes });
    });
});

// Admin Route: Get all contacts
app.get('/api/contacts', authenticateToken, (req, res) => {
    db.all(`SELECT * FROM contacts ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

// --- Test Series / Quiz Endpoints ---

// Get all quizzes with question counts
app.get('/api/quizzes', (req, res) => {
    db.all(`
        SELECT q.*, COUNT(qs.id) as question_count 
        FROM quizzes q 
        LEFT JOIN questions qs ON q.id = qs.quiz_id 
        GROUP BY q.id 
        ORDER BY q.created_at DESC
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Admin Route: Add a new quiz series
app.post('/api/quizzes', authenticateToken, (req, res) => {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });

    db.run(`INSERT INTO quizzes (title, description) VALUES (?, ?)`, [title, description || ''], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", id: this.lastID });
    });
});

// Get questions for a specific quiz (including correct_option for practice feedback)
app.get('/api/quizzes/:id/questions', (req, res) => {
    const { id } = req.params;
    db.all(`SELECT id, question, option_a, option_b, option_c, option_d, correct_option FROM questions WHERE quiz_id = ?`, [id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Verify quiz answers (simple implementation)
app.post('/api/quizzes/:id/verify', (req, res) => {
    const { id } = req.params;
    const { answers } = req.body; // Expecting { questionId: selectedOption }

    db.all(`SELECT id, correct_option FROM questions WHERE quiz_id = ?`, [id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        let score = 0;
        const results = rows.map(q => {
            const isCorrect = answers[q.id] === q.correct_option;
            if (isCorrect) score++;
            return { questionId: q.id, correct: isCorrect, correctOption: q.correct_option };
        });

        res.json({
            message: "success",
            score: score,
            total: rows.length,
            results: results
        });
    });
});

// Admin Route: Add a new question to a quiz
app.post('/api/quizzes/:id/questions', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { question, option_a, option_b, option_c, option_d, correct_option } = req.body;

    if (!question || !option_a || !option_b || !option_c || !option_d || !correct_option) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const sql = `INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_option) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const params = [id, question, option_a, option_b, option_c, option_d, correct_option];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: "success",
            id: this.lastID
        });
    });
});



// --- Achievements Endpoints ---

// Get all achievements
app.get('/api/achievements', (req, res) => {
    db.all(`SELECT * FROM achievements ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// Admin Route: Add a new achievement
app.post('/api/achievements', authenticateToken, (req, res) => {
    const { student_name, class: studentClass, score, year, image_url, description } = req.body;
    if (!student_name || !studentClass || !score || !year) {
        return res.status(400).json({ error: "Missing required fields" });
    }
    const sql = `INSERT INTO achievements (student_name, class, score, year, image_url, description) VALUES (?,?,?,?,?,?)`;
    const params = [student_name, studentClass, score, year, image_url, description];
    db.run(sql, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", id: this.lastID });
    });
});

// Admin Route: Delete an achievement
app.delete('/api/achievements/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM achievements WHERE id = ?`, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "success", changes: this.changes });
    });
});


// --- Media Management Endpoints ---

// Upload media
app.post('/api/upload', authenticateToken, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }
    const type = req.body.type || 'photos';
    const filePath = `/uploads/${type === 'video' ? 'videos' : 'photos'}/${req.file.filename}`;
    
    res.json({
        message: "success",
        url: filePath,
        filename: req.file.filename
    });
});

// Get all uploaded media
app.get('/api/media', (req, res) => {
    const photosDir = path.join(__dirname, 'uploads', 'photos');
    const videosDir = path.join(__dirname, 'uploads', 'videos');
    
    let media = [];
    
    if (fs.existsSync(photosDir)) {
        fs.readdirSync(photosDir).forEach(file => {
            if (file !== '.gitkeep') {
                media.push({ url: `/uploads/photos/${file}`, type: 'photo', name: file });
            }
        });
    }
    
    if (fs.existsSync(videosDir)) {
        fs.readdirSync(videosDir).forEach(file => {
            if (file !== '.gitkeep') {
                media.push({ url: `/uploads/videos/${file}`, type: 'video', name: file });
            }
        });
    }
    
    res.json({ message: "success", data: media });
});


// Delete media
app.delete('/api/media/:type/:filename', authenticateToken, (req, res) => {
    const { type, filename } = req.params;
    const dir = path.join(__dirname, 'uploads', type === 'video' ? 'videos' : 'photos');
    const filePath = path.join(dir, filename);

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.json({ message: "deleted" });
    } else {
        res.status(404).json({ error: "File not found" });
    }
});


// 404 Handler
app.use((req, res) => {
    res.status(404).json({ error: "Endpoint not found" });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    res.status(500).json({ error: "An internal server error occurred" });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
