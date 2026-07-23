/*
 * سیستەمی ژمێریاری سامان - تەدبیر
 * Testimonial Slider / Carousel (slider.js)
 * Description: High-performance, touch-supportive testimonials carousel.
 */

document.addEventListener("DOMContentLoaded", () => {
    const sliderContainer = document.querySelector(".slider-container");
    const sliderWrapper = document.querySelector(".slider-wrapper");
    const dotsContainer = document.querySelector(".slider-dots");

    if (!sliderContainer || !sliderWrapper) return;

    const slides = Array.from(sliderWrapper.children);
    if (slides.length === 0) return;

    let currentIndex = 0;
    let autoPlayInterval = null;
    const autoPlayDelay = 5000; // 5 seconds
    const slideGap = 20; // Matches CSS margin gaps
    const getSlideDirection = () => (
        document.documentElement.getAttribute("dir") === "rtl" ? 1 : -1
    );

    // 1. Generate Navigation Dots dynamically based on screen size
    const getSlidesPerPage = () => {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    };

    const setupDots = () => {
        dotsContainer.innerHTML = "";
        const visibleSlidesCount = getSlidesPerPage();
        const dotsCount = Math.max(1, slides.length - visibleSlidesCount + 1);

        for (let i = 0; i < dotsCount; i++) {
            const dot = document.createElement("button");
            dot.classList.add("slider-dot");
            if (i === 0) dot.classList.add("active");
            dot.setAttribute("aria-label", `Slide page ${i + 1}`);
            dot.addEventListener("click", () => {
                goToSlide(i);
                resetAutoPlay();
            });
            dotsContainer.appendChild(dot);
        }
    };

    // 2. Main translation animation handler (supports RTL coordinate bounds)
    const goToSlide = (index) => {
        const itemsPerPage = getSlidesPerPage();
        const maxIndex = slides.length - itemsPerPage;
        currentIndex = Math.max(0, Math.min(index, maxIndex));

        // Get slide width from first child
        const slideWidth = slides[0].getBoundingClientRect().width;

        // Calculate translation (with margin spacing gaps accounted for)
        // In RTL document layouts, sliding left requires positive translation in standard CSS,
        // but modern browsers resolve translateX based on document direction.
        // Flipped translate mapping maintains absolute cross-device parity:
        const moveAmount = currentIndex * (slideWidth + slideGap);
        const direction = getSlideDirection();

        sliderWrapper.style.transform = `translateX(${direction * moveAmount}px)`;

        // Highlight active dot
        const dots = dotsContainer.querySelectorAll(".slider-dot");
        dots.forEach((dot, idx) => {
            if (idx === currentIndex) {
                dot.classList.add("active");
            } else {
                dot.classList.remove("active");
            }
        });
    };

    // 3. Autoplay Loop management
    const startAutoPlay = () => {
        autoPlayInterval = setInterval(() => {
            const itemsPerPage = getSlidesPerPage();
            const maxIndex = slides.length - itemsPerPage;

            if (currentIndex >= maxIndex) {
                goToSlide(0); // Cycle back
            } else {
                goToSlide(currentIndex + 1);
            }
        }, autoPlayDelay);
    };

    const stopAutoPlay = () => {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
    };

    const resetAutoPlay = () => {
        stopAutoPlay();
        startAutoPlay();
    };

    // Pause slider on hover
    sliderContainer.addEventListener("mouseenter", stopAutoPlay);
    sliderContainer.addEventListener("mouseleave", startAutoPlay);

    // 4. Drag & Swipe Interactivity for Mobile
    let startX = 0;
    let isDragging = false;
    let currentTranslate = 0;

    sliderWrapper.addEventListener("touchstart", (e) => {
        isDragging = true;
        startX = e.touches[0].clientX;
        stopAutoPlay();
    }, { passive: true });

    sliderWrapper.addEventListener("touchend", (e) => {
        if (!isDragging) return;
        isDragging = false;
        const endX = e.changedTouches[0].clientX;
        const diffX = endX - startX;

        // Swiping threshold: 50px
        if (diffX > 50) {
            // Swipe right -> moves wrapper right -> show previous card in RTL
            goToSlide(currentIndex - 1);
        } else if (diffX < -50) {
            // Swipe left -> moves wrapper left -> show next card in RTL
            goToSlide(currentIndex + 1);
        }
        startAutoPlay();
    }, { passive: true });

    // Handle viewport resize events gracefully
    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            currentIndex = 0;
            setupDots();
            goToSlide(0);
        }, 100);
    });

    // Start UI initialization
    setupDots();
    startAutoPlay();
});

document.addEventListener("DOMContentLoaded", () => {
    const previewCarousel = document.getElementById("previewCarousel");
    const previewTrack = document.getElementById("previewCarouselTrack");
    const previewDots = document.getElementById("previewCarouselDots");

    if (!previewCarousel || !previewTrack || !previewDots) return;

    const slides = Array.from(previewTrack.children);
    if (slides.length === 0) return;

    let currentIndex = 0;
    let isAnimating = false;
    let autoPlayInterval = null;
    const autoPlayDelay = 4000;
    const transitionMs = 650;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const clearMotionClasses = (slide) => {
        slide.classList.remove(
            "is-leaving-next",
            "is-leaving-prev",
            "is-enter-next",
            "is-enter-prev"
        );
    };

    const updateDots = () => {
        const dots = previewDots.querySelectorAll(".preview-carousel-dot");
        dots.forEach((dot, slideIndex) => {
            dot.classList.toggle("active", slideIndex === currentIndex);
        });
    };

    const goToSlide = (index, options = {}) => {
        const { instant = false } = options;
        const nextIndex = (index + slides.length) % slides.length;
        if (nextIndex === currentIndex && !instant) return;
        if (isAnimating && !instant) return;

        const prevIndex = currentIndex;
        const length = slides.length;
        const forwardSteps = (nextIndex - prevIndex + length) % length;
        const backwardSteps = (prevIndex - nextIndex + length) % length;
        const goingNext = forwardSteps <= backwardSteps;
        const leaveClass = goingNext ? "is-leaving-next" : "is-leaving-prev";
        const enterClass = goingNext ? "is-enter-next" : "is-enter-prev";

        if (instant || motionQuery.matches || prevIndex === nextIndex) {
            slides.forEach((slide, slideIndex) => {
                clearMotionClasses(slide);
                slide.classList.toggle("active", slideIndex === nextIndex);
            });
            currentIndex = nextIndex;
            updateDots();
            return;
        }

        isAnimating = true;
        const currentSlide = slides[prevIndex];
        const nextSlide = slides[nextIndex];

        clearMotionClasses(currentSlide);
        clearMotionClasses(nextSlide);

        nextSlide.classList.add(enterClass);
        // Force reflow so the enter offset applies before animating in
        void nextSlide.offsetWidth;

        currentSlide.classList.remove("active");
        currentSlide.classList.add(leaveClass);

        nextSlide.classList.add("active");
        nextSlide.classList.remove(enterClass);

        currentIndex = nextIndex;
        updateDots();

        window.setTimeout(() => {
            clearMotionClasses(currentSlide);
            clearMotionClasses(nextSlide);
            isAnimating = false;
        }, transitionMs);
    };

    const buildDots = () => {
        previewDots.innerHTML = "";
        slides.forEach((_, index) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "preview-carousel-dot";
            dot.setAttribute("aria-label", `Preview slide ${index + 1}`);
            dot.addEventListener("click", () => {
                goToSlide(index);
                restartAutoplay();
            });
            previewDots.appendChild(dot);
        });
    };

    const startAutoplay = () => {
        stopAutoplay();
        autoPlayInterval = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, autoPlayDelay);
    };

    const stopAutoplay = () => {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    };

    const restartAutoplay = () => {
        startAutoplay();
    };

    previewCarousel.addEventListener("mouseenter", stopAutoplay);
    previewCarousel.addEventListener("mouseleave", startAutoplay);

    buildDots();
    goToSlide(0, { instant: true });
    startAutoplay();
});
