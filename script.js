/**
 * Evergreen Academy - Main Script
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Sticky Header on Scroll ---
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navigation = document.querySelector('.navigation');
    const menuIcon = menuBtn.querySelector('i');

    menuBtn.addEventListener('click', () => {
        navigation.classList.toggle('active');
        
        // Toggle icon between list and x
        if (navigation.classList.contains('active')) {
            menuIcon.classList.remove('ph-list');
            menuIcon.classList.add('ph-x');
        } else {
            menuIcon.classList.remove('ph-x');
            menuIcon.classList.add('ph-list');
        }
    });

    // Close mobile menu when clicking a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navigation.classList.remove('active');
            menuIcon.classList.remove('ph-x');
            menuIcon.classList.add('ph-list');
        });
    });

    // --- Active Link Indicator on Scroll ---
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollY = window.scrollY;
        
        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100; // offset for sticky header
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // --- Scroll Reveal Animation with Intersection Observer ---
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    const revealOptions = {
        threshold: 0.15, // Trigger when 15% of element is visible
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            
            // Add active class to trigger CSS transition
            entry.target.classList.add('active');
            
            // Stop observing once revealed
            observer.unobserve(entry.target);
        });
    }, revealOptions);
    
    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });
    // --- Backend API Integration ---
    const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
    
    // Initial fetches
    fetchAchievements();
    fetchNotices();

    // --- Achievements Logic ---
    function fetchAchievements() {
        const container = document.getElementById('achievements-container');
        if (!container) return;

        fetch(API_BASE + '/api/achievements')
            .then(res => res.json())
            .then(data => {
                if (data.message === "success" && data.data.length > 0) {
                    container.innerHTML = '';
                    data.data.forEach(ach => {
                        const card = document.createElement('div');
                        card.className = 'achievement-card reveal-up';
                        card.innerHTML = `
                            <div class="achievement-img-wrapper">
                                <img src="${ach.image_url || 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'}" 
                                     alt="${ach.student_name}" class="achievement-img">
                            </div>
                            <div class="achievement-content">
                                <div class="achievement-badge">${ach.score}</div>
                                <h4 class="achievement-name">${ach.student_name}</h4>
                                <div class="achievement-class">Class ${ach.class} • ${ach.year}</div>
                                <p class="achievement-desc">${ach.description || 'Outstanding academic performance in board examinations.'}</p>
                            </div>
                        `;
                        container.appendChild(card);
                        if (typeof revealOnScroll !== 'undefined') {
                            revealOnScroll.observe(card);
                        }
                    });
                } else {
                    container.innerHTML = '<p class="text-center" style="grid-column: 1/-1;">No achievements recorded yet.</p>';
                }
            })
            .catch(err => {
                console.error("Error fetching achievements:", err);
                container.innerHTML = '<p class="text-center" style="grid-column: 1/-1;">Error loading achievements.</p>';
            });
    }

    // Fetch and render notices
    const noticeBoardList = document.getElementById('notice-board-list');
    if (noticeBoardList) {
        fetch(API_BASE + '/api/notices')
            .then(res => res.json())
            .then(data => {
                if (data.message === "success" && data.data && data.data.length > 0) {
                    noticeBoardList.innerHTML = ''; // clear loading state
                    data.data.forEach(notice => {
                        const li = document.createElement('li');
                        li.className = 'notice-item';
                        li.innerHTML = `
                            <div class="notice-date">
                                <span class="day">${notice.day}</span>
                                <span class="month">${notice.month}</span>
                            </div>
                            <div class="notice-details">
                                <h5 class="notice-title">${notice.title}</h5>
                                <p class="notice-meta">${notice.description}</p>
                            </div>
                            <a href="#notices" class="notice-link"><i class="ph ph-arrow-right"></i></a>
                        `;
                        noticeBoardList.appendChild(li);
                    });
                } else {
                    noticeBoardList.innerHTML = '<li class="notice-item" style="justify-content: center;">No new notices.</li>';
                }
            })
            .catch(err => {
                console.error("Error fetching notices:", err);
                noticeBoardList.innerHTML = '<li class="notice-item" style="justify-content: center; color: red;">Failed to load notices.</li>';
            });
    }

    // Handle contact form submission
    const contactForm = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            formMessage.textContent = "Sending...";
            formMessage.style.color = "var(--text-secondary)";

            const formData = new FormData(contactForm);
            const dataObj = Object.fromEntries(formData.entries());

            fetch(API_BASE + '/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dataObj)
            })
            .then(res => res.json())
            .then(data => {
                if (data.message === "success") {
                    formMessage.textContent = "Your inquiry has been submitted successfully!";
                    formMessage.style.color = "green";
                    contactForm.reset();
                } else {
                    formMessage.textContent = data.error || "An error occurred.";
                    formMessage.style.color = "red";
                }
            })
            .catch(err => {
                console.error("Error submitting form:", err);
                formMessage.textContent = "Failed to submit form.";
                formMessage.style.color = "red";
            });
        });
    }
});
