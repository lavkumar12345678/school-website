document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
    
    // UI Elements
    const quizSelection = document.getElementById('quiz-selection');
    const quizListContainer = document.getElementById('quiz-list-container');
    const testInterface = document.getElementById('test-interface');
    const resultScreen = document.getElementById('result-screen');
    
    const quizTitle = document.getElementById('current-quiz-title');
    const questionCounter = document.getElementById('question-counter');
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    // State
    let currentQuizId = null;
    let questions = [];
    let currentIndex = 0;
    let userAnswers = {}; // { questionId: 'A' }

    // --- Init: Fetch Quizzes ---
    fetch(API_BASE + '/api/quizzes')
        .then(res => res.json())
        .then(data => {
            if (data.message === "success" && data.data.length > 0) {
                quizListContainer.innerHTML = '';
                data.data.forEach(quiz => {
                    const card = document.createElement('div');
                    card.className = 'glass-card quiz-card';
                    card.innerHTML = `
                        <h4 style="margin-bottom: 0.5rem; color: var(--primary);">${quiz.title}</h4>
                        <p style="font-size: 0.9rem; margin-bottom: 0;">${quiz.description || 'Practice mock test for your exams.'}</p>
                    `;
                    card.onclick = () => startQuiz(quiz);
                    quizListContainer.appendChild(card);
                });
            } else {
                quizListContainer.innerHTML = '<p class="text-center">No tests available at the moment.</p>';
            }
        });

    // --- Quiz Logic ---
    function startQuiz(quiz) {
        currentQuizId = quiz.id;
        quizTitle.textContent = quiz.title;
        
        // Fetch Questions
        fetch(`${API_BASE}/api/quizzes/${quiz.id}/questions`)
            .then(res => res.json())
            .then(data => {
                if (data.message === "success" && data.data.length > 0) {
                    questions = data.data;
                    currentIndex = 0;
                    userAnswers = {};
                    
                    quizSelection.style.display = 'none';
                    testInterface.style.display = 'block';
                    renderQuestion();
                } else {
                    alert("This quiz has no questions yet.");
                }
            });
    }

    function renderQuestion() {
        // Fade out
        testInterface.style.opacity = '0';
        testInterface.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            const q = questions[currentIndex];
            questionCounter.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
            questionText.textContent = q.question;
            
            // Progress Bar
            const progress = ((currentIndex + 1) / questions.length) * 100;
            document.getElementById('progress-bar-fill').style.width = progress + '%';
            
            optionsContainer.innerHTML = '';
            const options = [
                { key: 'A', text: q.option_a },
                { key: 'B', text: q.option_b },
                { key: 'C', text: q.option_c },
                { key: 'D', text: q.option_d }
            ];

            options.forEach(opt => {
                const div = document.createElement('div');
                div.className = 'option-item';
                let feedbackIconHtml = '';
                
                // Show feedback if answered
                if (userAnswers[q.id]) {
                    div.classList.add('disabled');
                    if (opt.key === q.correct_option) {
                        div.classList.add('correct');
                        feedbackIconHtml = '<i class="ph-fill ph-check-circle feedback-icon"></i>';
                    } else if (userAnswers[q.id] === opt.key) {
                        div.classList.add('wrong');
                        feedbackIconHtml = '<i class="ph-fill ph-x-circle feedback-icon"></i>';
                    }
                }
                
                div.innerHTML = `
                    <span class="option-label" style="font-weight: 800; color: var(--primary);">${opt.key}.</span>
                    <span class="option-text">${opt.text}</span>
                    ${feedbackIconHtml}
                `;
                
                if (!userAnswers[q.id]) {
                    div.onclick = () => selectOption(q.id, opt.key);
                }
                optionsContainer.appendChild(div);
            });

            // Navigation labels
            prevBtn.style.visibility = currentIndex === 0 ? 'hidden' : 'visible';
            nextBtn.innerHTML = currentIndex === questions.length - 1 ? 
                'Finish Test <i class="ph-fill ph-check-circle"></i>' : 
                'Next Question <i class="ph ph-arrow-right"></i>';

            // Fade in
            testInterface.style.transition = 'all 0.4s ease';
            testInterface.style.opacity = '1';
            testInterface.style.transform = 'translateY(0)';
        }, 150);
    }

    function selectOption(questionId, key) {
        userAnswers[questionId] = key;
        renderQuestion();
    }

    nextBtn.onclick = () => {
        if (!userAnswers[questions[currentIndex].id]) {
            alert("Please select an option before moving forward.");
            return;
        }

        if (currentIndex < questions.length - 1) {
            currentIndex++;
            renderQuestion();
        } else {
            submitQuiz();
        }
    };

    prevBtn.onclick = () => {
        if (currentIndex > 0) {
            currentIndex--;
            renderQuestion();
        }
    };

    function submitQuiz() {
        fetch(`${API_BASE}/api/quizzes/${currentQuizId}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ answers: userAnswers })
        })
        .then(res => res.json())
        .then(data => {
            if (data.message === "success") {
                testInterface.style.display = 'none';
                resultScreen.style.display = 'block';
                
                document.getElementById('score-text').textContent = `${data.score}/${data.total}`;
                
                const percentage = (data.score / data.total) * 100;
                let feedback = "";
                if (percentage === 100) feedback = "Excellent! You are fully prepared.";
                else if (percentage >= 70) feedback = "Good job! Keep practicing to reach perfection.";
                else feedback = "Keep studying! Focus on the weak areas and try again.";
                
                document.getElementById('result-feedback').textContent = feedback;
            }
        });
    }
});
