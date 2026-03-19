document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
    
    // --- Navigation Logic ---
    const navItems = document.querySelectorAll('.admin-nav-item[data-target]');
    const panels = document.querySelectorAll('.admin-panel');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            const targetId = item.getAttribute('data-target');
            panels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === targetId) panel.classList.add('active');
            });
        });
    });

    // --- Auth & Headers ---
    const token = localStorage.getItem('adminToken');
    function getAuthHeaders(extraHeaders = {}) {
        return { 'Authorization': `Bearer ${token}`, ...extraHeaders };
    }

    function handleAuthError(res) {
        if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('adminToken');
            window.location.href = 'login.html';
            return true;
        }
        return false;
    }

    // --- Logout ---
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('adminToken');
            window.location.href = 'login.html';
        });
    }

    // --- Initialize ---
    fetchNotices();
    fetchContacts();
    fetchQuizzes();
    fetchAdminAchievements();
    fetchMedia();

    // --- Achievements Logic ---
    function fetchAdminAchievements() {
        fetch(API_BASE + '/api/achievements')
            .then(res => res.json())
            .then(data => {
                const tbody = document.getElementById('admin-achievements-tbody');
                const countEl = document.getElementById('count-achievements');
                if (data.message === "success") {
                    if (countEl) countEl.textContent = data.data.length;
                    if (data.data.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No achievements found.</td></tr>';
                        return;
                    }
                    tbody.innerHTML = '';
                    data.data.forEach(ach => {
                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td><img src="${ach.image_url || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'}" 
                                     style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                            <td><strong>${ach.student_name}</strong></td>
                            <td>${ach.class}</td>
                            <td><span class="badge" style="background:#059669; color:white; padding:0.2rem 0.6rem; border-radius:10px;">${ach.score}</span></td>
                            <td>${ach.year}</td>
                            <td>
                                <button class="action-btn" onclick="deleteAchievement(${ach.id})" title="Delete">
                                    <i class="ph-fill ph-trash" style="font-size:1.25rem; color: var(--primary);"></i>
                                </button>
                            </td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            });
    }

    const addAchievementForm = document.getElementById('add-achievement-form');
    if (addAchievementForm) {
        addAchievementForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const achievementData = {
                student_name: document.getElementById('ach-name').value,
                class: document.getElementById('ach-class').value,
                score: document.getElementById('ach-score').value,
                year: document.getElementById('ach-year').value,
                image_url: document.getElementById('ach-image').value,
                description: document.getElementById('ach-desc').value
            };

            fetch(API_BASE + '/api/achievements', {
                method: 'POST',
                headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify(achievementData)
            })
            .then(res => {
                if (handleAuthError(res)) return;
                return res.json();
            })
            .then(data => {
                if (data && data.message === "success") {
                    alert("Achievement added successfully!");
                    addAchievementForm.reset();
                    fetchAdminAchievements();
                } else if (data) alert("Error: " + data.error);
            });
        });
    }

    window.deleteAchievement = function(id) {
        if (confirm("Are you sure you want to delete this achievement?")) {
            fetch(API_BASE + `/api/achievements/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            })
            .then(res => {
                if (handleAuthError(res)) return;
                return res.json();
            })
            .then(data => { if (data && data.message === "success") fetchAdminAchievements(); });
        }
    };

    // --- Tests Logic ---
    function fetchQuizzes() {
        fetch(API_BASE + '/api/quizzes')
            .then(res => res.json())
            .then(data => {
                const tbody = document.getElementById('admin-tests-tbody');
                if (data.message === "success") {
                    const quizSelect = document.getElementById('quiz-select');
                    if (quizSelect) {
                        quizSelect.innerHTML = '<option value="">-- Choose a Test Series --</option>';
                        data.data.forEach(quiz => {
                            const opt = document.createElement('option');
                            opt.value = quiz.id;
                            opt.textContent = quiz.title;
                            quizSelect.appendChild(opt);
                        });
                    }
                    if (data.data.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No tests found.</td></tr>';
                        return;
                    }
                    tbody.innerHTML = '';
                    data.data.forEach(quiz => {
                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td>#${quiz.id}</td>
                            <td><strong>${quiz.title}</strong><br><small>${quiz.description}</small></td>
                            <td><span class="badge" style="background:#ef4444; color:white; padding:0.2rem 0.6rem; border-radius:10px;">${quiz.question_count} Qs</span></td>
                            <td>${new Date(quiz.created_at).toLocaleDateString()}</td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            });
    }

    const createQuizForm = document.getElementById('create-quiz-form');
    if (createQuizForm) {
        createQuizForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const quizData = {
                title: document.getElementById('quiz-title').value,
                description: document.getElementById('quiz-desc').value
            };

            fetch(API_BASE + '/api/quizzes', {
                method: 'POST',
                headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify(quizData)
            })
            .then(res => {
                if (handleAuthError(res)) return;
                return res.json();
            })
            .then(data => {
                if (data && data.message === 'success') {
                    alert('Test Series created successfully!');
                    createQuizForm.reset();
                    fetchQuizzes();
                } else if (data) alert('Error: ' + data.error);
            });
        });
    }

    const addQuestionForm = document.getElementById('add-question-form');
    if (addQuestionForm) {
        addQuestionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const quizId = document.getElementById('quiz-select').value;
            if (!quizId) return alert('Select a quiz first');

            const questionData = {
                question: document.getElementById('question-text').value,
                option_a: document.getElementById('opt-a').value,
                option_b: document.getElementById('opt-b').value,
                option_c: document.getElementById('opt-c').value,
                option_d: document.getElementById('opt-d').value,
                correct_option: document.getElementById('correct-opt').value
            };

            fetch(`${API_BASE}/api/quizzes/${quizId}/questions`, {
                method: 'POST',
                headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify(questionData)
            })
            .then(res => res.json())
            .then(data => {
                if (data.message === 'success') {
                    alert('Question added successfully!');
                    addQuestionForm.reset();
                    fetchQuizzes();
                } else alert('Error: ' + data.error);
            });
        });
    }

    // --- Notices Logic ---
    function fetchNotices() {
        fetch(API_BASE + '/api/notices')
            .then(res => res.json())
            .then(data => {
                const tbody = document.getElementById('admin-notices-tbody');
                const countEl = document.getElementById('count-notices');
                if (data.message === "success") {
                    countEl.textContent = data.data.length;
                    if (data.data.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No notices found.</td></tr>';
                        return;
                    }
                    tbody.innerHTML = '';
                    data.data.forEach(notice => {
                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td>#${notice.id}</td>
                            <td>${notice.date}</td>
                            <td><strong>${notice.title}</strong><br><small>${notice.description}</small></td>
                            <td><button class="action-btn" onclick="deleteNotice(${notice.id})"><i class="ph-fill ph-trash"></i></button></td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            });
    }

    const addNoticeForm = document.getElementById('add-notice-form');
    if (addNoticeForm) {
        addNoticeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(addNoticeForm);
            const dataObj = Object.fromEntries(formData.entries());
            fetch(API_BASE + '/api/notices', {
                method: 'POST',
                headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                body: JSON.stringify(dataObj)
            })
            .then(res => {
                if (handleAuthError(res)) return;
                return res.json();
            })
            .then(data => { if (data && data.message === "success") { addNoticeForm.reset(); fetchNotices(); } });
        });
    }

    window.deleteNotice = function(id) {
        if (confirm("Delete notice?")) {
            fetch(API_BASE + `/api/notices/${id}`, { method: 'DELETE', headers: getAuthHeaders() })
            .then(res => { if (handleAuthError(res)) return; return res.json(); })
            .then(data => { if (data && data.message === "deleted") fetchNotices(); });
        }
    }

    // --- Contacts Logic ---
    function fetchContacts() {
        fetch(API_BASE + '/api/contacts', { headers: getAuthHeaders() })
            .then(res => { if (handleAuthError(res)) return; return res.json(); })
            .then(data => {
                const tbody = document.getElementById('admin-contacts-tbody');
                const countEl = document.getElementById('count-contacts');
                if (data && data.message === "success") {
                    countEl.textContent = data.data.length;
                    if (data.data.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No inquiries.</td></tr>';
                        return;
                    }
                    tbody.innerHTML = '';
                    data.data.forEach(c => {
                        const tr = document.createElement('tr');
                        const d = new Date(c.created_at);
                        tr.innerHTML = `
                            <td><small>${d.toLocaleDateString()}</small></td>
                            <td><strong>${c.name}</strong></td>
                            <td>${c.email || '-'} / ${c.phone || '-'}</td>
                            <td>${c.program || '-'}</td>
                            <td><small>${c.message || '-'}</small></td>
                        `;
                        tbody.appendChild(tr);
                    });
                }
            });
    }

    // --- Media Management Logic ---
    function fetchMedia() {
        const gallery = document.getElementById('media-gallery');
        if (!gallery) return;

        fetch(API_BASE + '/api/media')
            .then(res => res.json())
            .then(data => {
                if (data.message === "success") {
                    if (data.data.length === 0) {
                        gallery.innerHTML = '<p>No media uploaded yet.</p>';
                        return;
                    }
                    gallery.innerHTML = '';
                    data.data.forEach(item => {
                        const div = document.createElement('div');
                        div.className = 'glass-card';
                        div.style.padding = '0.5rem';
                        div.style.position = 'relative';

                        if (item.type === 'photo') {
                            div.innerHTML = `
                                <img src="${API_BASE}${item.url}" alt="${item.name}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 5px;">
                                <div style="font-size: 0.7rem; margin-top: 0.5rem; word-break: break-all;">${item.name}</div>
                                <button class="action-btn" onclick="deleteMedia('photo', '${item.name}')" style="position: absolute; top: 0; right: 0; background: rgba(255,255,255,0.8); border-radius: 50%; padding: 0.2rem;">
                                    <i class="ph-fill ph-trash" style="color: var(--primary);"></i>
                                </button>
                            `;
                        } else {
                            div.innerHTML = `
                                <video src="${API_BASE}${item.url}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 5px;" muted></video>
                                <div style="font-size: 0.7rem; margin-top: 0.5rem; word-break: break-all;">${item.name} (Video)</div>
                                <button class="action-btn" onclick="deleteMedia('video', '${item.name}')" style="position: absolute; top: 0; right: 0; background: rgba(255,255,255,0.8); border-radius: 50%; padding: 0.2rem;">
                                    <i class="ph-fill ph-trash" style="color: var(--primary);"></i>
                                </button>
                            `;
                        }
                        gallery.appendChild(div);
                    });
                }
            });
    }

    const uploadMediaForm = document.getElementById('upload-media-form');
    if (uploadMediaForm) {
        uploadMediaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fileInput = document.getElementById('media-file');
            const typeSelect = document.getElementById('media-type');
            const statusEl = document.getElementById('upload-status');

            if (!fileInput.files[0]) return alert('Please select a file');

            const formData = new FormData();
            formData.append('file', fileInput.files[0]);
            formData.append('type', typeSelect.value);

            statusEl.textContent = 'Uploading...';
            statusEl.style.color = 'var(--primary)';

            fetch(API_BASE + '/api/upload', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            })
            .then(res => {
                if (handleAuthError(res)) return;
                return res.json();
            })
            .then(data => {
                if (data && data.message === "success") {
                    statusEl.textContent = 'Upload successful!';
                    statusEl.style.color = 'green';
                    uploadMediaForm.reset();
                    fetchMedia();
                    setTimeout(() => statusEl.textContent = '', 3000);
                } else if (data) {
                    statusEl.textContent = 'Error: ' + data.error;
                    statusEl.style.color = 'red';
                }
            })
            .catch(err => {
                console.error(err);
                statusEl.textContent = 'Upload failed.';
                statusEl.style.color = 'red';
            });
        });
    }

    window.deleteMedia = function(type, filename) {
        if (confirm(`Are you sure you want to delete this ${type}?`)) {
            fetch(`${API_BASE}/api/media/${type}/${filename}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            })
            .then(res => {
                if (handleAuthError(res)) return;
                return res.json();
            })
            .then(data => {
                if (data && data.message === "deleted") {
                    fetchMedia();
                } else if (data) {
                    alert("Error: " + data.error);
                }
            });
        }
    };
});
