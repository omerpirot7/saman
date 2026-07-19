/*
 * سیستەمی ژمێریاری سامان - تەدبیر
 * Main Interactive JS (main.js)
 * Description: Coordinates theme switcher, sticky navigation, mobile menu, accordion drawer, and form validations.
 */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Preloader dismissal
    const preloader = document.querySelector(".preloader");
    if (preloader) {
        window.addEventListener("load", () => {
            setTimeout(() => {
                preloader.classList.add("fade-out");
            }, 300); // Soft buffer to let font load
        });
    }

    // 2. Light / Dark Theme Toggle
    const themeBtn = document.getElementById("theme-toggle");
    const currentTheme = localStorage.getItem("theme") || "light";

    // Set initial cached state
    document.documentElement.setAttribute("data-theme", currentTheme);

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            let targetTheme = "light";
            if (document.documentElement.getAttribute("data-theme") === "light") {
                targetTheme = "dark";
            }
            document.documentElement.setAttribute("data-theme", targetTheme);
            localStorage.setItem("theme", targetTheme);
        });
    }

    // 3. Sticky Header and Scroll Indicators
    const header = document.querySelector(".header");
    const backToTopBtn = document.querySelector(".back-to-top");
    const sections = document.querySelectorAll("section");
    const navLinks = document.querySelectorAll(".nav-link");

    window.addEventListener("scroll", () => {
        const scrollPos = window.scrollY;

        // Sticky Navbar state
        if (scrollPos > 50) {
            header.classList.add("sticky");
        } else {
            header.classList.remove("sticky");
        }

        // Back to Top button visibility
        if (scrollPos > 600) {
            backToTopBtn.classList.add("visible");
        } else {
            backToTopBtn.classList.remove("visible");
        }

        // Active Section Navigation Link Highlight
        let activeId = "";
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            const sectionHeight = section.offsetHeight;
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                activeId = section.getAttribute("id");
            }
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${activeId}`) {
                link.classList.add("active");
            }
        });
    });

    // 4. Back To Top Action
    if (backToTopBtn) {
        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    // 5. Mobile Navigation Menu Toggle Drawer
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");

    const setNavOpen = (isOpen) => {
        if (!navMenu) return;
        navMenu.classList.toggle("open", isOpen);
        document.body.classList.toggle("nav-open", isOpen);

        const icon = hamburger?.querySelector("i");
        if (icon) {
            icon.className = isOpen ? "fas fa-times" : "fas fa-bars";
        }
    };
    
    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            setNavOpen(!navMenu.classList.contains("open"));
        });

        // Close menu on selecting a navigation link
        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                setNavOpen(false);
            });
        });

        // Close drawer if clicking outside the menu bounds
        document.addEventListener("click", (e) => {
            if (!navMenu.contains(e.target) && !hamburger.contains(e.target) && navMenu.classList.contains("open")) {
                setNavOpen(false);
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 1024 && navMenu.classList.contains("open")) {
                setNavOpen(false);
            }
        });
    }

    // 6. FAQ Accordion Panels
    const faqItems = document.querySelectorAll(".faq-item");
    faqItems.forEach(item => {
        const headerBtn = item.querySelector(".faq-header");
        const bodyContent = item.querySelector(".faq-body");

        if (headerBtn && bodyContent) {
            headerBtn.addEventListener("click", () => {
                const isActive = item.classList.contains("active");
                
                // Collapse any currently open accordion items first (optional, standard single accordion pattern)
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove("active");
                    otherItem.querySelector(".faq-body").style.maxHeight = null;
                });

                if (!isActive) {
                    item.classList.add("active");
                    // Set max-height to the scrollHeight of the inner content block
                    bodyContent.style.maxHeight = bodyContent.scrollHeight + "px";
                }
            });
        }
    });

    // 7. Contact Form Input Validation
    const contactForm = document.getElementById("contactForm");
    const modal = document.querySelector(".form-success-modal");
    const closeModalBtn = document.getElementById("closeModal");

    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();

            let isValid = true;
            const nameInput = document.getElementById("formName");
            const emailInput = document.getElementById("formEmail");
            const messageInput = document.getElementById("formMessage");

            // Reset errors
            resetError(nameInput);
            resetError(emailInput);
            resetError(messageInput);

            // Name field validation
            if (!nameInput.value.trim()) {
                showError(nameInput, "تکایە ناوی تەواوت بنووسە");
                isValid = false;
            }

            // Email validation
            const emailValue = emailInput.value.trim();
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailValue) {
                showError(emailInput, "تکایە ناونیشانی پۆستی ئەلکترۆنی بنووسە");
                isValid = false;
            } else if (!emailPattern.test(emailValue)) {
                showError(emailInput, "تکایە پۆستێکی ئەلکترۆنی دروست بنووسە (بۆ نموونە dynamic@example.com)");
                isValid = false;
            }

            // Message validation
            if (!messageInput.value.trim()) {
                showError(messageInput, "تکایە کورتەیەک لە نامەکەت بنووسە");
                isValid = false;
            }

            if (isValid) {
                // If form is valid, trigger mock success popup modal
                if (modal) {
                    modal.style.display = "flex";
                }
                contactForm.reset();
            }
        });
    }

    // Modal dismissal controls
    if (closeModalBtn && modal) {
        closeModalBtn.addEventListener("click", () => {
            modal.style.display = "none";
        });

        window.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.style.display = "none";
            }
        });
    }

    // Validation styling handlers
    function showError(inputEl, message) {
        inputEl.classList.add("error");
        const errorEl = inputEl.nextElementSibling;
        if (errorEl && errorEl.classList.contains("error-message")) {
            errorEl.innerText = message;
            errorEl.style.display = "block";
        }
    }

    function resetError(inputEl) {
        inputEl.classList.remove("error");
        const errorEl = inputEl.nextElementSibling;
        if (errorEl && errorEl.classList.contains("error-message")) {
            errorEl.style.display = "none";
        }
    }
});

/* ===================================================
   ADVERTISING CAROUSEL CONTROLLER
   =================================================== */
(function () {
    const SLIDE_DURATION = 4500; // ms per slide

    const slides = document.querySelectorAll(".advert-slide");
    const dots   = document.querySelectorAll(".advert-dot");
    const prevBtn = document.getElementById("advertPrev");
    const nextBtn = document.getElementById("advertNext");
    const progressBar = document.getElementById("advertProgressBar");

    if (!slides.length) return;

    let current = 0;
    let timer   = null;
    let progTimer = null;

    function goTo(index) {
        // Remove active from current
        slides[current].classList.remove("active");
        dots[current].classList.remove("active");

        current = (index + slides.length) % slides.length;

        slides[current].classList.add("active");
        dots[current].classList.add("active");

        resetProgress();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAuto() {
        clearInterval(timer);
        timer = setInterval(next, SLIDE_DURATION);
    }

    function resetProgress() {
        if (progressBar) {
            progressBar.style.transition = "none";
            progressBar.style.width = "0%";
            // Force reflow
            progressBar.getBoundingClientRect();
            progressBar.style.transition = `width ${SLIDE_DURATION}ms linear`;
            progressBar.style.width = "100%";
        }
    }

    // Arrow clicks
    if (prevBtn) prevBtn.addEventListener("click", () => { goTo(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goTo(current + 1); startAuto(); });

    // Dot clicks
    dots.forEach(dot => {
        dot.addEventListener("click", () => {
            goTo(parseInt(dot.dataset.index));
            startAuto();
        });
    });

    // Pause on hover
    const carousel = document.getElementById("advertCarousel");
    if (carousel) {
        carousel.addEventListener("mouseenter", () => {
            clearInterval(timer);
            if (progressBar) progressBar.style.animationPlayState = "paused";
        });
        carousel.addEventListener("mouseleave", () => {
            startAuto();
        });
    }

    // Swipe support (touch)
    let touchStartX = 0;
    if (carousel) {
        carousel.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; }, { passive: true });
        carousel.addEventListener("touchend", e => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 40) { diff > 0 ? next() : prev(); startAuto(); }
        });
    }

    // Boot
    startAuto();
    resetProgress();
})();
