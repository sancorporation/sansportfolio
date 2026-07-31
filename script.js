document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize AOS Animation
    AOS.init({
        duration: 800,
        once: false,
        offset: 100
    });

    // 2. Initialize Typed.js
    new Typed('.typed-text', {
        strings: [
            'Project Manager',
            'Curriculum Developer',
            'Robotics and Programming Teacher',
            'AI Educator',
            'STEM Instructor',
            'Academic Consultant'
        ],
        typeSpeed: 50,
        backSpeed: 30,
        backDelay: 2000,
        loop: true
    });

    // 3. Navbar Scroll Effect (Glassmorphism)
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 4. Dark/Light Mode Toggle
    const themeBtn = document.getElementById('theme-toggle');
    const htmlTag = document.documentElement;
    const themeIcon = themeBtn.querySelector('i');

    // Cek preferensi user di local storage
    const currentTheme = localStorage.getItem('theme') || 'light';
    htmlTag.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    const inlineIframe = document.getElementById('article-iframe');
    const modalArtIframe = document.getElementById('modal-art-iframe');

    // Sync initial theme to inline iframe onload
    if (inlineIframe) {
        inlineIframe.src = `assets/article-1.html?theme=${currentTheme}`;
    }

    themeBtn.addEventListener('click', () => {
        let theme = htmlTag.getAttribute('data-theme');
        let newTheme = theme === 'light' ? 'dark' : 'light';

        htmlTag.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);

        // Update inline iframe theme
        const activeCard = document.querySelector('.articles-sidebar .article-card.active');
        if (activeCard && inlineIframe) {
            const baseUrl = activeCard.getAttribute('data-article-url');
            inlineIframe.src = `${baseUrl}?theme=${newTheme}`;
        }

        // Update modal iframe theme if active
        if (articleModal && articleModal.classList.contains('active') && modalArtIframe) {
            const currentSrc = modalArtIframe.src;
            if (currentSrc) {
                const baseUrl = currentSrc.split('?')[0];
                modalArtIframe.src = `${baseUrl}?theme=${newTheme}`;
            }
        }
    });

    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        }
    }

    // 5. Animated Counter (Statistics)
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // Semakin rendah semakin cepat

    const animateCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 15);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    // Trigger counter saat bagian About terlihat di layar
    const aboutSection = document.getElementById('about');
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            animateCounters();
            observer.disconnect(); // Hanya jalankan sekali
        }
    }, { threshold: 0.5 });

    observer.observe(aboutSection);

    // 6. Gallery Lightbox Logic
    const galleryModal = document.getElementById('gallery-modal');
    const modalImg = document.getElementById('modal-img');
    const modalCaption = document.getElementById('modal-caption');
    const galleryClose = document.getElementById('gallery-close');

    // Event delegation for opening lightbox (works for both original and cloned gallery cards)
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.gallery-card');
        if (card && card.closest('.gallery-row')) {
            const imgSrc = card.getAttribute('data-image');
            const captionText = card.getAttribute('data-caption');

            if (imgSrc) {
                modalImg.src = imgSrc;
                modalCaption.textContent = captionText || '';
                galleryModal.classList.add('active');
            }
        }
    });

    if (galleryClose) {
        galleryClose.addEventListener('click', () => {
            galleryModal.classList.remove('active');
        });
    }

    if (galleryModal) {
        galleryModal.addEventListener('click', (e) => {
            if (e.target === galleryModal) {
                galleryModal.classList.remove('active');
            }
        });
    }

    // 7. Gallery Infinite Continuous Auto-Scroll to Left & Navigation Controls
    const galleryRows = document.querySelectorAll('.gallery-row');
    const scrollButtons = document.querySelectorAll('.gallery-scroll-btn');

    galleryRows.forEach(row => {
        // Clone row cards to create an infinite seamless loop
        const originalCards = Array.from(row.children);
        originalCards.forEach(card => {
            const clone = card.cloneNode(true);
            row.appendChild(clone);
        });

        let isPaused = false;
        const speed = 0.8; // Speed of continuous scroll (pixels per frame)

        function animateScroll() {
            if (!isPaused) {
                row.scrollLeft += speed;
                const halfWidth = row.scrollWidth / 2;
                if (halfWidth > 0) {
                    if (row.scrollLeft >= halfWidth) {
                        row.scrollLeft -= halfWidth;
                    } else if (row.scrollLeft <= 0) {
                        row.scrollLeft += halfWidth;
                    }
                }
            }
            requestAnimationFrame(animateScroll);
        }

        requestAnimationFrame(animateScroll);

        // Pause scrolling on mouse hover or touch interaction for smooth reading & clicking
        row.addEventListener('mouseenter', () => { isPaused = true; });
        row.addEventListener('mouseleave', () => { isPaused = false; });
        row.addEventListener('touchstart', () => { isPaused = true; }, { passive: true });
        row.addEventListener('touchend', () => { isPaused = false; }, { passive: true });
    });

    scrollButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const rowId = btn.getAttribute('data-row-id');
            const row = document.getElementById(rowId);
            if (!row) return;
            const scrollAmount = row.clientWidth * 0.75;

            if (btn.classList.contains('btn-left')) {
                row.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            } else {
                row.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        });
    });

    // 8. Articles Preview and Modal (IFrame-based) Logic
    const articleCards = document.querySelectorAll('.articles-sidebar .article-card');
    const iframeUrlDisplay = document.getElementById('iframe-url-display');
    const articleModal = document.getElementById('article-modal');
    const articleClose = document.getElementById('article-close');
    const modalArtTag = document.getElementById('modal-art-tag');
    const modalArtDate = document.getElementById('modal-art-date');
    const modalArtTitle = document.getElementById('modal-art-title');

    function getTheme() {
        return document.documentElement.getAttribute('data-theme') || 'light';
    }

    articleCards.forEach(card => {
        card.addEventListener('click', () => {
            const url = card.getAttribute('data-article-url');
            const theme = getTheme();
            const urlWithTheme = `${url}?theme=${theme}`;

            // Check viewport layout state (if previewer is hidden via media query, we are in mobile/tablet view)
            const isMobile = window.innerWidth <= 992;

            if (isMobile) {
                // Mobile behavior: Open in Modal containing iframe
                const tag = card.querySelector('.article-tag');
                const date = card.querySelector('.article-date');
                const title = card.querySelector('.article-title');

                modalArtTag.textContent = tag.textContent;
                modalArtTag.className = 'article-modal-tag ' + tag.className.split(' ').find(c => c.startsWith('tag-'));
                modalArtDate.textContent = date.textContent;
                modalArtTitle.textContent = title.textContent;
                modalArtIframe.src = urlWithTheme;

                articleModal.classList.add('active');
            } else {
                // Desktop behavior: Load in split layout preview iframe
                articleCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');

                if (inlineIframe) {
                    inlineIframe.src = urlWithTheme;
                }
                if (iframeUrlDisplay) {
                    iframeUrlDisplay.textContent = `portofolio-ihsan.id/${url}`;
                }
            }
        });
    });

    articleClose.addEventListener('click', () => {
        articleModal.classList.remove('active');
        // Clear src to stop video/audio or release resources when closed
        if (modalArtIframe) modalArtIframe.src = '';
    });

    articleModal.addEventListener('click', (e) => {
        if (e.target === articleModal) {
            articleModal.classList.remove('active');
            if (modalArtIframe) modalArtIframe.src = '';
        }
    });

    // 9. General Keyboard Support (ESC to close modals)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            galleryModal.classList.remove('active');
            articleModal.classList.remove('active');
            if (modalArtIframe) modalArtIframe.src = '';
        }
    });

    // 10. Hero Parallax Floating Elements (Rocket & Astronaut)
    const hero = document.getElementById('hero');
    const floatElements = document.querySelectorAll('.floating-element');

    if (hero) {
        hero.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const moveX = (clientX - centerX) / 25;
            const moveY = (clientY - centerY) / 25;

            floatElements.forEach(el => {
                let speed = 0.5;
                if (el.classList.contains('rocket')) {
                    speed = 1.2;
                } else if (el.classList.contains('astronaut')) {
                    speed = -0.8; // Move opposite for depth perception
                } else if (el.classList.contains('galaxy-wrap')) {
                    speed = 0.15; // Move very slowly for deep background parallax
                } else if (el.classList.contains('star-1')) {
                    speed = 0.3;
                } else if (el.classList.contains('star-2')) {
                    speed = 0.4;
                } else if (el.classList.contains('star-3')) {
                    speed = 0.2;
                } else if (el.classList.contains('star-4')) {
                    speed = 0.6;
                }
                el.style.setProperty('--mouseX', `${moveX * speed}px`);
                el.style.setProperty('--mouseY', `${moveY * speed}px`);
            });
        });

        // Reset positions when mouse leaves the hero section
        hero.addEventListener('mouseleave', () => {
            floatElements.forEach(el => {
                el.style.setProperty('--mouseX', '0px');
                el.style.setProperty('--mouseY', '0px');
            });
        });
    }
});