const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Create Notices Table
        db.run(`CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            date TEXT NOT NULL,
            day TEXT NOT NULL,
            month TEXT NOT NULL,
            description TEXT NOT NULL
        )`, (err) => {
            if (err) {
                console.error("Notice table creation failed:", err.message);
            } else {
                console.log("Notices table ready.");
                // Seed default data if table is empty
                db.get(`SELECT COUNT(*) as count FROM notices`, (err, row) => {
                    if (row && row.count === 0) {
                        const seedData = [
                            { title: 'Admissions Open for Academic Year 2026-27', day: '15', month: 'Mar', description: 'Nursery to Class XII. Last date for early bird application is April 10.', date: '2026-03-15' },
                            { title: "Annual Science Exhibition 'Innovate 26'", day: '22', month: 'Mar', description: 'Parents are cordially invited to witness student projects in the main auditorium.', date: '2026-03-22' },
                            { title: 'Parent-Teacher Meeting Scheduled', day: '05', month: 'Apr', description: 'Schedule will be shared via email and student portal shortly.', date: '2026-04-05' }
                        ];
                        const insertQuery = `INSERT INTO notices (title, day, month, description, date) VALUES (?,?,?,?,?)`;
                        seedData.forEach(notice => {
                            db.run(insertQuery, [notice.title, notice.day, notice.month, notice.description, notice.date]);
                        });
                        console.log("Seeded default notices.");
                    }
                });
            }
        });

        // Create Contacts/Admissions Table
        db.run(`CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            program TEXT,
            message TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error("Contacts table creation failed:", err.message);
            } else {
                console.log("Contacts table ready.");
        // Create Quizzes Table
        db.run(`CREATE TABLE IF NOT EXISTS quizzes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) console.error("Quizzes table creation failed:", err.message);
            else {
                console.log("Quizzes table ready.");
                
                // Seed quizzes and questions
                db.get(`SELECT COUNT(*) as count FROM quizzes`, (err, row) => {
                    if (row && row.count === 0) {
                        const quizzesData = [
                            {
                                id: 1,
                                title: 'General Science Mock Test',
                                description: 'A short test covering fundamental physics, chemistry, and biology.',
                                questions: [
                                    ['What is the chemical symbol for water?', 'H2O', 'CO2', 'O2', 'NaCl', 'A'],
                                    ['Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B'],
                                    ['What is the powerhouse of the cell?', 'Nucleus', 'Ribosome', 'Mitochondria', 'Golgi bodies', 'C'],
                                    ['Which component of blood carries oxygen?', 'White blood cells', 'Platelets', 'Red blood cells', 'Plasma', 'C'],
                                    ['What is the boiling point of water at sea level?', '50°C', '100°C', '212°F', '100°F', 'B'],
                                    ['Which gas is mostly responsible for global warming?', 'Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon', 'B'],
                                    ['What is the SI unit of force?', 'Joule', 'Pascal', 'Newton', 'Watt', 'C'],
                                    ['What is the hardest natural substance on Earth?', 'Gold', 'Iron', 'Diamond', 'Graphite', 'C'],
                                    ['Which vitamin is produced when a person is exposed to sunlight?', 'Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D', 'D'],
                                    ['What is the nearest star to Earth?', 'Sirius', 'Alpha Centauri', 'Proxima Centauri', 'The Sun', 'D'],
                                    ['What is the process by which plants make their own food?', 'Respiration', 'Photosynthesis', 'Transpiration', 'Digestion', 'B'],
                                    ['Which organ in the human body is responsible for pumping blood?', 'Lungs', 'Brain', 'Heart', 'Kidneys', 'C'],
                                    ['What is the most abundant gas in the Earth atmosphere?', 'Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen', 'C'],
                                    ['Which metal is liquid at room temperature?', 'Silver', 'Gold', 'Mercury', 'Copper', 'C'],
                                    ['What is the chemical formula for table salt?', 'NaCl', 'HCl', 'NaOH', 'KCl', 'A'],
                                    ['In which part of the plant does photosynthesis primarily occur?', 'Roots', 'Stem', 'Leaves', 'Flowers', 'C'],
                                    ['What is the basic unit of life?', 'Atom', 'Cell', 'Organ', 'Tissue', 'B'],
                                    ['Which planet is the largest in our solar system?', 'Earth', 'Saturn', 'Jupiter', 'Neptune', 'C'],
                                    ['What instrument is used to measure atmospheric pressure?', 'Thermometer', 'Barometer', 'Anemometer', 'Hygrometer', 'B'],
                                    ['Which gas do we exhale primarily?', 'Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen', 'C']
                                ]
                            },
                            {
                                id: 2,
                                title: 'Mathematics Practice Test',
                                description: 'Covers Algebra, Geometry, and Basic Arithmetic for secondary students.',
                                questions: [
                                    ['What is the value of Pi (rounded to two decimal places)?', '3.14', '3.16', '3.12', '2.14', 'A'],
                                    ['If 2x + 5 = 15, what is the value of x?', '10', '5', '7.5', '2.5', 'B'],
                                    ['How many sides does a hexagon have?', '5', '6', '7', '8', 'B'],
                                    ['What is the square root of 225?', '15', '25', '12', '18', 'A'],
                                    ['What is the formula for the area of a circle?', '2 * PI * r', 'PI * r^2', 'PI * d', '2 * r', 'B'],
                                    ['What is the sum of angles in a triangle?', '90°', '180°', '270°', '360°', 'B'],
                                    ['What is the value of 5!', '25', '60', '120', '500', 'C'],
                                    ['If x^2 = 64, what is the value of x?', '4', '8', '16', '32', 'B'],
                                    ['What is the perimeter of a square with side 5cm?', '10cm', '15cm', '20cm', '25cm', 'C'],
                                    ['Find the median of the numbers: 2, 4, 7, 8, 10', '4', '7', '8', '10', 'B'],
                                    ['What is 20% of 150?', '20', '25', '30', '40', 'C'],
                                    ['How many faces does a cube have?', '4', '6', '8', '12', 'B'],
                                    ['What is the smallest prime number?', '0', '1', '2', '3', 'C'],
                                    ['Find the value of (2^3) * (2^2).', '16', '32', '64', '128', 'B'],
                                    ['What is the area of a rectangle with length 8 and width 5?', '13', '30', '40', '45', 'C'],
                                    ['Solve: 12 / 2 + 6 * 2', '18', '24', '14', '12', 'A'],
                                    ['How many degrees are in a right angle?', '45°', '60°', '90°', '180°', 'C'],
                                    ['What is the LCM of 4 and 6?', '2', '10', '12', '24', 'C'],
                                    ['Convert 0.75 into a fraction.', '1/2', '1/4', '3/4', '2/3', 'C'],
                                    ['What is the product of 9 and 8?', '17', '72', '81', '64', 'B']
                                ]
                            },
                            {
                                id: 3,
                                title: 'English Vocabulary & Grammar',
                                description: 'Test your understanding of synonyms, antonyms, and basic grammar rules.',
                                questions: [
                                    ['What is the synonym of "Vibrant"?', 'Dull', 'Energetic', 'Quiet', 'Slow', 'B'],
                                    ['Which of these is a noun?', 'Quickly', 'Run', 'Happiness', 'Sweetly', 'C'],
                                    ['Identify the plural form of "Criterion".', 'Criterions', 'Criteria', 'Criterias', 'Criteries', 'B'],
                                    ['"He ____ to the market yesterday." Choose the correct verb form.', 'Go', 'Goes', 'Went', 'Gone', 'C'],
                                    ['Which of these is correctly spelled?', 'Recieve', 'Receive', 'Receve', 'Recievee', 'B'],
                                    ['What is the antonym of "Ambitious"?', 'Greedy', 'Lazy', 'Determined', 'Successful', 'B'],
                                    ['Choose the correct preposition: "The cat jumped ____ the table."', 'In', 'On', 'Over', 'Under', 'C'],
                                    ['Which of these is a pronoun?', 'John', 'He', 'Apple', 'Quickly', 'B'],
                                    ['What is the feminine form of "Duke"?', 'Dukess', 'Duchess', 'Lady', 'Queen', 'B'],
                                    ['Identify the adjective in: "The blue sky is beautiful."', 'Sky', 'is', 'blue', 'beautiful', 'C'],
                                    ['Choose the correct article: "___ apple a day keeps the doctor away."', 'A', 'An', 'The', 'None', 'B'],
                                    ['What is the past participle of "Speak"?', 'Spoke', 'Speaks', 'Spoken', 'Speaking', 'C'],
                                    ['Which sentence is in the present continuous tense?', 'I work.', 'I worked.', 'I am working.', 'I will work.', 'C'],
                                    ['Find the odd one out.', 'Happy', 'Sad', 'Angry', 'Run', 'D'],
                                    ['What is a person who writes books called?', 'Actor', 'Author', 'Artist', 'Engineer', 'B'],
                                    ['Choose the correct conjunction: "I like tea ___ I don\'t like coffee."', 'and', 'but', 'or', 'so', 'B'],
                                    ['Which of these is an interrogative sentence?', 'I am eating.', 'Stop there.', 'Where are you going?', 'How beautiful!', 'C'],
                                    ['What is the opposite of "Modern"?', 'New', 'Recent', 'Ancient', 'Stylish', 'C'],
                                    ['Identify the silent letter in "Knife".', 'n', 'i', 'f', 'K', 'D'],
                                    ['Complete the idiom: "Actions speak louder than ___."', 'words', 'voice', 'noise', 'shouts', 'A']
                                ]
                            }
                        ];

                        // Create Questions Table if not exists
                        db.run(`CREATE TABLE IF NOT EXISTS questions (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            quiz_id INTEGER,
                            question TEXT NOT NULL,
                            option_a TEXT NOT NULL,
                            option_b TEXT NOT NULL,
                            option_c TEXT NOT NULL,
                            option_d TEXT NOT NULL,
                            correct_option TEXT NOT NULL,
                            FOREIGN KEY(quiz_id) REFERENCES quizzes(id)
                        )`, (err) => {
                            if (err) return console.error("Questions table failed:", err.message);
                            
                            quizzesData.forEach(quiz => {
                                db.run(`INSERT INTO quizzes (title, description) VALUES (?, ?)`, [quiz.title, quiz.description], function(err) {
                                    if (err) return console.error("Error seeding quiz:", err.message);
                                    const quizId = this.lastID;
                                    const insertStmt = db.prepare(`INSERT INTO questions (quiz_id, question, option_a, option_b, option_c, option_d, correct_option) VALUES (?,?,?,?,?,?,?)`);
                                    quiz.questions.forEach(q => insertStmt.run(quizId, ...q));
                                    insertStmt.finalize();
                                    console.log(`Seeded quiz: ${quiz.title} with 20 questions.`);
                                });
                            });
                        });
                    } else {
                        // Ensure questions table exists
                        db.run(`CREATE TABLE IF NOT EXISTS questions (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            quiz_id INTEGER,
                            question TEXT NOT NULL,
                            option_a TEXT NOT NULL,
                            option_b TEXT NOT NULL,
                            option_c TEXT NOT NULL,
                            option_d TEXT NOT NULL,
                            correct_option TEXT NOT NULL,
                            FOREIGN KEY(quiz_id) REFERENCES quizzes(id)
                        )`);
                    }
                });
            }
        });

        // Create Achievements Table
        db.run(`CREATE TABLE IF NOT EXISTS achievements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            class TEXT NOT NULL,
            score TEXT NOT NULL,
            year TEXT NOT NULL,
            image_url TEXT,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error("Achievements table creation failed:", err.message);
            } else {
                console.log("Achievements table ready.");
                // Seed default achievements
                db.get(`SELECT COUNT(*) as count FROM achievements`, (err, row) => {
                    if (row && row.count === 0) {
                        const seedAchievements = [
                            { name: 'Rahul Sharma', class: '12th', score: '98%', year: '2025', image_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80', description: 'Science Topper with exceptional performance in Physics and Mathematics.' },
                            { name: 'Priya Verma', class: '10th', score: '97.5%', year: '2025', image_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80', description: 'Overall District Topper with perfect score in Social Science.' },
                            { name: 'Amit Kumar', class: '12th', score: '96%', year: '2025', image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80', description: 'Commerce Stream Topper with 100/100 in Accountancy.' },
                            { name: 'Sneha Patel', class: '10th', score: '95.8%', year: '2025', image_url: '/C:/Users/LAV KUMAR/.gemini/antigravity/brain/6a3499fd-40a9-4681-923d-475d958c3bad/school_achiever_profile_1773686752632.png', description: 'Outstanding student with multiple distinctions.' }
                        ];
                        const insertQuery = `INSERT INTO achievements (student_name, class, score, year, image_url, description) VALUES (?,?,?,?,?,?)`;
                        seedAchievements.forEach(ach => {
                            db.run(insertQuery, [ach.name, ach.class, ach.score, ach.year, ach.image_url, ach.description]);
                        });
                        console.log("Seeded default achievements.");
                    }
                });
            }
        });

        // Create Admins Table
        db.run(`CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )`, (err) => {
            if (err) {
                console.error("Admins table creation failed:", err.message);
            } else {
                console.log("Admins table ready.");
                // Seed default admin
                db.get(`SELECT COUNT(*) as count FROM admins`, (err, row) => {
                    if (row && row.count === 0) {
                        const bcrypt = require('bcryptjs');
                        // Generate hash for "admin123"
                        const salt = bcrypt.genSaltSync(10);
                        const hash = bcrypt.hashSync("admin123", salt);
                        db.run(`INSERT INTO admins (username, password) VALUES (?, ?)`, ['admin', hash], (err) => {
                            if (err) console.error("Error seeding admin:", err.message);
                            else console.log("Seeded default admin (admin/admin123).");
                        });
                    }
                });
            }
        });
            }
        });
    }
});

module.exports = db;
