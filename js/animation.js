/*
 * سیستەمی ژمێریاری سامان - تەدبیر
 * Scroll Reveal & Counters Animation (animation.js)
 * Description: Implements IntersectionObserver to trigger animations and count-up stats.
 */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Scroll Reveal Animation Trigger
    const revealElements = document.querySelectorAll(".reveal");

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target); // Animate only once
            }
        });
    };

    const revealOptions = {
        root: null, // Viewport
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: "0px 0px -50px 0px" // Slight offset from bottom
    };

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(revealCallback, revealOptions);
        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        // Fallback for browsers that don't support IntersectionObserver
        revealElements.forEach(element => {
            element.classList.add("visible");
        });
    }

    // 2. Animated Stats Counters
    const statCounters = document.querySelectorAll(".stat-number");
    
    const animateCounters = () => {
        statCounters.forEach(counter => {
            const target = parseInt(counter.getAttribute("data-target"), 10);
            const prefix = counter.getAttribute("data-prefix") || "";
            const suffix = counter.getAttribute("data-suffix") || "";
            const duration = 2000; // Total animation duration in ms
            const stepTime = 30; // Time interval between steps in ms
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    counter.innerText = prefix + target + suffix;
                    clearInterval(timer);
                } else {
                    counter.innerText = prefix + Math.floor(current) + suffix;
                }
            }, stepTime);
        });
    };

    // Trigger counters only when they enter viewport
    const statsSection = document.querySelector(".stats");
    if (statsSection) {
        const statsCallback = (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    observer.unobserve(entry.target); // Run once
                }
            });
        };

        if ("IntersectionObserver" in window) {
            const statsObserver = new IntersectionObserver(statsCallback, { threshold: 0.2 });
            statsObserver.observe(statsSection);
        } else {
            animateCounters(); // Fallback
        }
    }
});
