/**
 * ============================================
 * KLINIK FISIOTERAPI AJENG - JAVASCRIPT
 * ============================================
 * 
 * FITUR:
 * 1. Mobile Menu Toggle (Hamburger)
 * 2. Smooth Scrolling
 * 3. Scroll to Top Button
 * 4. Scroll Animations (Fade-in effects)
 * 5. Navbar Active Link Detection
 * 6. Lazy Load Check
 * ============================================
 */

// ============================================
// === UTILITY FUNCTIONS
// ============================================

/**
 * Debounce function - mencegah event listener terlalu sering dipanggil
 * @param {Function} func - Function yang akan di-execute
 * @param {number} delay - Delay dalam ms
 * @returns {Function}
 */
function debounce(func, delay = 250) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * Throttle function - membatasi eksekusi function dalam interval tertentu
 * @param {Function} func - Function yang akan di-execute
 * @param {number} limit - Interval limit dalam ms
 * @returns {Function}
 */
function throttle(func, limit = 100) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Check apakah elemen visibility di viewport
 * @param {HTMLElement} el - Element yang akan dicek
 * @param {number} offset - Offset dari viewport (default: 0)
 * @returns {boolean}
 */
function isElementInViewport(el, offset = 0) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top <= (window.innerHeight || document.documentElement.clientHeight) - offset &&
        rect.bottom >= 0
    );
}

// ============================================
// === MOBILE MENU TOGGLE
// ============================================

/**
 * Initialize Mobile Menu Toggle
 * - Toggle hamburger menu pada mobile
 * - Close menu saat link diklik
 */
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle menu saat hamburger diklik
    if (hamburger) {
        hamburger.addEventListener('click', function () {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Close menu saat nav link diklik
    navLinks.forEach(link => {
        link.addEventListener('click', function () {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Close menu saat resize ke desktop
    window.addEventListener('resize', debounce(function () {
        if (window.innerWidth > 768) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    }, 250));
}

// ============================================
// === SCROLL TO TOP FUNCTIONALITY
// ============================================

/**
 * Initialize Scroll to Top Button
 * - Tampilkan/sembunyikan button sesuai scroll position
 * - Smooth scroll ke top saat button diklik
 */
function initScrollToTop() {
    const scrollToTopBtn = document.getElementById('scrollToTop');

    if (!scrollToTopBtn) return;

    // Show/hide button saat scroll
    window.addEventListener('scroll', throttle(function () {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.classList.add('visible');
        } else {
            scrollToTopBtn.classList.remove('visible');
        }
    }, 100));

    // Smooth scroll to top
    scrollToTopBtn.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ============================================
// === SMOOTH SCROLLING
// ============================================

/**
 * Initialize Smooth Scrolling
 * - Smooth scroll untuk semua anchor links
 */
function initSmoothScrolling() {
    // Smooth scrolling untuk browser yang tidak support scroll-behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            // Skip jika href hanya "#"
            if (href === '#') {
                e.preventDefault();
                return;
            }

            const targetElement = document.querySelector(href);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================
// === SCROLL ANIMATIONS (Fade-in on Scroll)
// ============================================

/**
 * Initialize Scroll Animations
 * - Trigger fade-in animations saat elemen masuk viewport
 * - Menggunakan Intersection Observer API
 */
function initScrollAnimations() {
    // Elemen yang akan di-animate
    const animateElements = [
        '.service-card',
        '.advantage-card',
        '.testimonial-card',
        '.profile-card',
        '.schedule-card',
        '.contact-info-card'
    ];

    const elementsToAnimate = document.querySelectorAll(
        animateElements.join(', ')
    );

    // Intersection Observer Options
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    // Intersection Observer Callback
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add fade-in animation dengan delay
                entry.target.style.animation = `fade-in-up 0.6s ease-out forwards`;
                entry.target.style.animationDelay = `${index * 0.1}s`;
                
                // Stop observing setelah animated
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe semua elemen
    elementsToAnimate.forEach(el => {
        observer.observe(el);
    });
}

// ============================================
// === TESTIMONIAL CAROUSEL (Swipe & Panah)
// ============================================

/**
 * Initialize Testimonial Carousel
 */
function initTestimonialCarousel() {
    const carousel = document.querySelector('.testimonials-grid');
    const prevBtn = document.querySelector('.carousel-control.prev');
    const nextBtn = document.querySelector('.carousel-control.next');

    if (!carousel) return;

    const getScrollDistance = () => {
        const card = carousel.querySelector('.testimonial-card');
        if (!card) return 300;
        const style = window.getComputedStyle(carousel);
        const gap = parseInt(style.getPropertyValue('gap')) || 16;
        return card.getBoundingClientRect().width + gap;
    };

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            carousel.scrollBy({
                left: getScrollDistance(),
                behavior: 'smooth'
            });
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            carousel.scrollBy({
                left: -getScrollDistance(),
                behavior: 'smooth'
            });
        });
    }

    // Swipe support (touch)
    let startX = 0;
    let scrollLeft = 0;

    carousel.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        startX = touch.pageX - carousel.offsetLeft;
        scrollLeft = carousel.scrollLeft;
        carousel.classList.add('is-dragging');
    });

    carousel.addEventListener('touchmove', (e) => {
        if (!carousel.classList.contains('is-dragging')) return;
        const touch = e.touches[0];
        const x = touch.pageX - carousel.offsetLeft;
        const walk = (x - startX) * 1.1;
        carousel.scrollLeft = scrollLeft - walk;
    });

    carousel.addEventListener('touchend', () => {
        carousel.classList.remove('is-dragging');
    });
}

// ============================================
// === APPOINTMENT FORM HANDLING

function initAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('userName').value.trim();
        const date = document.getElementById('appointmentDate').value;
        const time = document.getElementById('appointmentTime').value;
        const complaint = document.getElementById('complaint').value.trim();

        if (!name || !date || !time || !complaint) {
            alert('Silakan isi semua kolom sebelum membuat janji.');
            return;
        }

        const message = `Halo Mbak Ajeng, saya ingin membuat janji fisioterapi.%0A` +
            `Nama: ${name}%0A` +
            `Tanggal: ${date}%0A` +
            `Jam: ${time}%0A` +
            `Keluhan: ${complaint}`;

        const waNumber = '6282257452681';
        const url = `https://wa.me/${waNumber}?text=${message}`;

        window.open(url, '_blank');
    });
}

// ============================================
// === NAVBAR ACTIVE LINK HIGHLIGHTING
// ============================================

/**
 * Initialize Navbar Active Link Detection
 * - Highlight nav link yang active berdasarkan scroll position
 */
function initNavbarActiveLink() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', throttle(function () {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === current) {
                link.classList.add('active');
            }
        });
    }, 100));
}

// ============================================
// === NAVBAR SCROLL EFFECT
// ============================================

/**
 * Add shadow effect ke navbar saat scroll
 * Membuat navbar terlihat lebih "melayang" saat user scroll
 */
function initNavbarScrollEffect() {
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', throttle(function () {
        if (window.pageYOffset > 50) {
            navbar.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = 'var(--shadow-md)';
        }
    }, 100));
}

// ============================================
// === COUNTER ANIMATION
// ============================================

/**
 * Animate counters (angka statistik)
 * - Animate dari 0 ke angka target saat elemen visible
 */
function initCounterAnimation() {
    const statNumbers = document.querySelectorAll('.stat-number');

    const animateCounter = (element) => {
        const target = parseInt(element.textContent);
        let current = 0;
        const increment = target / 50; // Durasi animasi
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target + (element.textContent.includes('+') ? '+' : 
                                                element.textContent.includes('%') ? '%' : '');
                clearInterval(timer);
            } else {
                const displayValue = Math.floor(current);
                const suffix = element.textContent.slice(-1).match(/[+%]/) ? 
                             element.textContent.slice(-1) : '';
                element.textContent = displayValue + suffix;
            }
        }, 20);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                entry.target.classList.add('animated');
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(num => observer.observe(num));
}

// ============================================
// === FORM HANDLING (Future Implementation)
// ============================================

/**
 * Initialize Form Validation
 * - Bisa digunakan untuk form di masa depan
 */
function initFormHandling() {
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            // Form handling logic di sini
            console.log('Form submitted:', this);
        });
    });
}

// ============================================
// === ACCESSIBILITY ENHANCEMENTS
// ============================================

/**
 * Add accessibility features
 * - Keyboard navigation support
 */
function initAccessibility() {
    // Tab key support untuk buttons dan links
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            // Close mobile menu saat ESC key ditekan
            const hamburger = document.getElementById('hamburger');
            const navMenu = document.querySelector('.nav-menu');
            
            if (hamburger && hamburger.classList.contains('active')) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        }
    });
}

// ============================================
// === PAGE LOAD ANIMATIONS
// ============================================

/**
 * Animate page elements saat page load
 */
function initPageLoadAnimations() {
    const heroText = document.querySelector('.hero-text');
    const heroImage = document.querySelector('.hero-image');

    if (heroText) {
        heroText.classList.add('fade-in-up');
    }

    if (heroImage) {
        heroImage.classList.add('fade-in-right');
    }
}

// ============================================
// === LAZY LOADING (Images Future)
// ============================================

/**
 * Initialize Lazy Loading untuk images
 * - Untuk optimasi performa di masa depan
 */
function initLazyLoading() {
    // Jika browser support Intersection Observer
    if ('IntersectionObserver' in window) {
        const images = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }
}

// ============================================
// === PREVENT COMMON ISSUES
// ============================================

/**
 * Prevent double-click zoom on mobile
 */
function preventDoubleClickZoom() {
    let lastTouchEnd = 0;
    
    document.addEventListener('touchend', function (event) {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}

// ============================================
// === INITIALIZATION
// ============================================

/**
 * Main Initialization Function
 * - Call semua init functions saat DOM ready
 */
function initializeApp() {
    // Wait for DOM to be fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
        return;
    }

    console.log('🚀 Klinik Fisioterapi Ajeng - Initializing Application');

    // Initialize semua fitur
    initMobileMenu();
    initScrollToTop();
    initSmoothScrolling();
    initScrollAnimations();
    initTestimonialCarousel();
    initNavbarActiveLink();
    initNavbarScrollEffect();
    initCounterAnimation();
    initFormHandling();
    initAppointmentForm();
    initAccessibility();
    initPageLoadAnimations();
    initLazyLoading();
    preventDoubleClickZoom();

    console.log('✅ Application initialized successfully');

    // Log untuk development
    if (process.env.NODE_ENV !== 'production') {
        console.log('ℹ️ Development mode enabled');
    }
}

// ============================================
// === DOCUMENT READY
// ============================================

// Initialize app
initializeApp();

// ============================================
// === UTILITY: Add Active Class CSS
// ============================================

// Tambahkan style untuk active nav link jika belum ada
const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: var(--color-primary);
    }
    
    .nav-link.active::after {
        width: 100%;
    }
    
    img.lazy {
        opacity: 0;
        transition: opacity 0.3s ease-in-out;
    }
    
    img.lazy.loaded {
        opacity: 1;
    }
    
    /* Prevent layout shift on scroll */
    html {
        scroll-padding-top: 80px;
    }
`;
document.head.appendChild(style);

// ============================================
// === END OF JAVASCRIPT
// ============================================

console.log('💙 Klinik Fisioterapi Ajeng - Dibuat dengan penuh profesionalisme');
