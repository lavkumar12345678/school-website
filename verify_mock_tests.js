const http = require('http');

async function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(body) }));
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function run() {
    try {
        console.log('Logging in...');
        const login = await request({
            hostname: 'localhost',
            port: 3000,
            path: '/api/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { username: 'admin', password: 'admin123' });

        if (login.status !== 200) throw new Error('Login failed');
        const token = login.body.token;
        console.log('Login successful.');

        console.log('Creating new test series...');
        const createQuiz = await request({
            hostname: 'localhost',
            port: 3000,
            path: '/api/quizzes',
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }, { title: 'Verfication Quiz', description: 'Test quiz created via script' });

        if (createQuiz.status !== 200) throw new Error('Quiz creation failed: ' + JSON.stringify(createQuiz.body));
        const quizId = createQuiz.body.id;
        console.log('Quiz created with ID:', quizId);

        console.log('Adding question to new quiz...');
        const addQuestion = await request({
            hostname: 'localhost',
            port: 3000,
            path: `/api/quizzes/${quizId}/questions`,
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }, {
            question: 'What is 1 + 1?',
            option_a: '1',
            option_b: '2',
            option_c: '3',
            option_d: '4',
            correct_option: 'B'
        });

        if (addQuestion.status !== 200) throw new Error('Question addition failed');
        console.log('Question added successfully.');
        
        console.log('Verification successful!');
    } catch (error) {
        console.error('Verification failed:', error.message);
    }
}

run();
