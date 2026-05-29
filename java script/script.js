// ═══════════════════════════════════════════════════════
// Tatanga Solutions — script.js
// Scroll effects, mobile menu, animations, contact form
// ═══════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {

    // ── DOM SELECTORS ── 
    const header = document.getElementById('header');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    const footerYearEl = document.getElementById('footer-year');

    // ── HEADER SCROLL EFFECT ──
    let lastScroll = 0;
    const handleScroll = () => {
        const currentScroll = window.scrollY;
        if (header) {
            if (currentScroll > 80) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
        lastScroll = currentScroll;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check

    // ── MOBILE MENU TOGGLE ──
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = !mobileMenu.classList.contains('hidden');
            if (isOpen) {
                mobileMenu.classList.add('hidden');
                mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
            } else {
                mobileMenu.classList.remove('hidden');
                mobileMenuBtn.innerHTML = '<i class="fas fa-times"></i>';
            }
        });

        // Close menu when a link is clicked
        mobileMenu.addEventListener('click', (e) => {
            if (e.target.tagName === 'A') {
                mobileMenu.classList.add('hidden');
                mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    }

    // ── SMOOTH SCROLL FOR ANCHOR LINKS ──
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const headerOffset = header ? header.offsetHeight : 0;
                const elementPosition = target.getBoundingClientRect().top + window.scrollY;
                window.scrollTo({
                    top: elementPosition - headerOffset,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ── INTERSECTION OBSERVER — SCROLL REVEAL ──
    const revealElements = () => {
        // Select all key elements to animate on scroll
        const targets = document.querySelectorAll(
            '.service-card, .contact-info-card, .contact-form-card, .trust-point, .about-image-wrapper, .floating-stat-card, .map-embed, .section-badge, .section-divider, .trust-badge, #about .order-1, #services .text-center, #contact .text-center, .footer-section .grid > div'
        );

        // Track which elements are currently being staggered per intersection event
        const observer = new IntersectionObserver((entries) => {
            let delay = 0;
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, delay);
                    delay += 80;
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -40px 0px'
        });

        targets.forEach(el => {
            el.classList.add('reveal');
            observer.observe(el);
        });
    };
    revealElements();

    // ── CONTACT FORM HANDLER ──
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get form data
            const formData = {
                name: document.getElementById('form-name')?.value,
                phone: document.getElementById('form-phone')?.value,
                email: document.getElementById('form-email')?.value,
                service: document.getElementById('form-service')?.value,
                message: document.getElementById('form-message')?.value,
            };

            // Log for now (in production, send to server)
            console.log('📩 New quote request:', formData);

            // Show success message
            contactForm.classList.add('hidden');
            if (formSuccess) formSuccess.classList.remove('hidden');

            // Reset after delay
            setTimeout(() => {
                contactForm.reset();
                contactForm.classList.remove('hidden');
                if (formSuccess) formSuccess.classList.add('hidden');
            }, 5000);
        });
    }

    // ── FOOTER YEAR ──
    if (footerYearEl) {
        footerYearEl.textContent = new Date().getFullYear();
    }

    // ── ACTIVE NAV LINK HIGHLIGHT ──
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const highlightNav = () => {
        const scrollPos = window.scrollY + 200;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('text-red-400');
                    link.classList.add('text-gray-300');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('text-red-400');
                        link.classList.remove('text-gray-300');
                    }
                });
            }
        });
    };
    window.addEventListener('scroll', highlightNav, { passive: true });

    // ── HERO SLIDESHOW ──
    const slides = document.querySelectorAll('.hero-slide');
    const dotsContainer = document.getElementById('slideshow-dots');
    const prevBtn = document.querySelector('.slideshow-prev');
    const nextBtn = document.querySelector('.slideshow-next');
    const progressBar = document.querySelector('.slideshow-progress-bar');
    let currentSlide = 0;
    let slideInterval = null;
    let isTransitioning = false;
    const SLIDE_DURATION = 8000; // 8 seconds

    if (slides.length > 0 && dotsContainer) {
        // Generate dots
        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('slideshow-dot');
            if (index === 0) dot.classList.add('active');
            dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
            dot.addEventListener('click', () => {
                goToSlide(index, index > currentSlide ? 'next' : 'prev');
                startAutoPlay();
            });
            dotsContainer.appendChild(dot);
        });

        const dots = dotsContainer.querySelectorAll('.slideshow-dot');

        // Set initial state — first slide active, all others offscreen right
        slides.forEach((slide, i) => {
            if (i === 0) {
                slide.classList.add('active');
                slide.style.transform = 'translateX(0)';
            } else {
                slide.style.transform = 'translateX(100%)';
            }
        });

        function goToSlide(index, direction = 'next') {
            if (isTransitioning || index === currentSlide) return;
            isTransitioning = true;

            const outgoing = slides[currentSlide];
            const incoming = slides[index];

            // Position the incoming slide offscreen (no transition)
            incoming.style.transition = 'none';
            incoming.style.transform = direction === 'next' ? 'translateX(100%)' : 'translateX(-100%)';

            // Force reflow
            incoming.offsetHeight;

            // Re-enable transitions on incoming
            incoming.style.transition = '';

            // Double rAF ensures browser has painted the offscreen position
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    // Slide outgoing away
                    outgoing.style.transform = direction === 'next' ? 'translateX(-100%)' : 'translateX(100%)';
                    outgoing.classList.remove('active');

                    // Slide incoming into view
                    incoming.style.transform = 'translateX(0)';
                    incoming.classList.add('active');

                    // Update dots
                    dots[currentSlide].classList.remove('active');
                    dots[index].classList.add('active');

                    currentSlide = index;

                    // Restart progress bar
                    restartProgressBar();

                    // Unlock after transition
                    setTimeout(() => {
                        isTransitioning = false;
                    }, 900);
                });
            });
        }

        function nextSlide() {
            goToSlide((currentSlide + 1) % slides.length, 'next');
        }

        function prevSlide() {
            goToSlide((currentSlide - 1 + slides.length) % slides.length, 'prev');
        }

        function restartProgressBar() {
            if (progressBar) {
                progressBar.style.animation = 'none';
                progressBar.offsetHeight;
                progressBar.style.animation = 'progressFill 8s linear forwards';
            }
        }

        function startAutoPlay() {
            stopAutoPlay();
            slideInterval = setInterval(nextSlide, SLIDE_DURATION);
            restartProgressBar();
        }

        function stopAutoPlay() {
            if (slideInterval) {
                clearInterval(slideInterval);
                slideInterval = null;
            }
        }

        // Arrow buttons
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                startAutoPlay();
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                startAutoPlay();
            });
        }

        // Pause on hover (DJI-style)
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.addEventListener('mouseenter', () => {
                stopAutoPlay();
                if (progressBar) progressBar.style.animationPlayState = 'paused';
            });
            heroSection.addEventListener('mouseleave', () => {
                startAutoPlay();
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                prevSlide();
                startAutoPlay();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
                startAutoPlay();
            }
        });

        // Start auto-play
        startAutoPlay();
    }

    // ── COUNTER ANIMATION ──
    const animateCounters = () => {
        const counters = document.querySelectorAll('[data-counter]');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-counter'));
            const duration = 2000;
            const start = 0;
            const step = target / (duration / 16);
            let current = start;

            const update = () => {
                current += step;
                if (current >= target) {
                    counter.textContent = target;
                } else {
                    counter.textContent = Math.floor(current);
                    requestAnimationFrame(update);
                }
            };
            update();
        });
    };

    // Trigger counters when about section is visible
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        counterObserver.observe(aboutSection);
    }

});