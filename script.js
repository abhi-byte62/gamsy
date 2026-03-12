document.addEventListener('DOMContentLoaded', () => {

    // Force page to scroll to top on refresh
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // --- Custom Cursor Logic ---
    const cursor = document.getElementById('cursor');
    const interactables = document.querySelectorAll('.interactable, a, button');

    // Move cursor smoothly using requestAnimationFrame
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true }); // passive flag improves performance

    function animateCursor() {
        // Linear interpolation for buttery smoothness
        cursorX += (mouseX - cursorX) * 0.4;
        cursorY += (mouseY - cursorY) * 0.4;
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
        requestAnimationFrame(animateCursor);
    }

    animateCursor();

    // Hover effects for cursor
    interactables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('w-12', 'h-12', 'bg-blood/20', 'border-blood', 'backdrop-blur-sm');
            cursor.classList.remove('w-8', 'h-8');
            cursor.firstElementChild.classList.add('scale-150');
        });

        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('w-12', 'h-12', 'bg-blood/20', 'border-blood', 'backdrop-blur-sm');
            cursor.classList.add('w-8', 'h-8');
            cursor.firstElementChild.classList.remove('scale-150');
        });
    });

    // Click effect for cursor
    document.addEventListener('mousedown', () => {
        cursor.classList.add('scale-75');
    });

    document.addEventListener('mouseup', () => {
        cursor.classList.remove('scale-75');
    });


    // --- Scroll Reveal Logic ---
    const revealElements = document.querySelectorAll('.reveal-element');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Reveal only once
            }
        });
    }, {
        root: null,
        threshold: 0.1,
        rootMargin: "0px 0px 0px 0px"
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // --- Navbar Background on Scroll (Throttled) ---
    const navbar = document.getElementById('navbar');
    let isScrolling = false;

    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            window.requestAnimationFrame(() => {
                if (window.scrollY > 50) {
                    navbar.classList.add('bg-dark');
                    navbar.classList.remove('bg-dark/80');
                } else {
                    navbar.classList.add('bg-dark/80');
                    navbar.classList.remove('bg-dark');
                }
                isScrolling = false;
            });
            isScrolling = true;
        }
    }, { passive: true });

    // --- Faction Cards Hover Logic ---
    const fractionCards = document.querySelectorAll('.faction-card');

    fractionCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            fractionCards.forEach(c => {
                if (c !== card) c.style.opacity = '0.3';
            });
        });

        card.addEventListener('mouseleave', () => {
            fractionCards.forEach(c => c.style.opacity = '1');
        });
    });

    // --- Fire Particle System ---
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d', { alpha: true });
        let width, height;
        let particles = [];

        function initCanvas() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        class FireParticle {
            constructor() {
                this.reset();
                this.y = Math.random() * height; // Initial random spawn
            }

            reset() {
                this.x = Math.random() * width;
                this.y = height + Math.random() * 50;
                this.size = Math.random() * 3 + 1.5;
                // Faster upward movement for fire
                this.speedY = Math.random() * -2 - 1.5;
                this.speedX = (Math.random() - 0.5) * 0.8;
                this.life = Math.random() * 80 + 40;
                this.maxLife = this.life;
                this.opacity = Math.random() * 0.8 + 0.2;

                // Fire colors: Red, Orange, Yellow
                const type = Math.random();
                if (type > 0.7) {
                    this.r = 255; this.g = 69; this.b = 0; // OrangeRed
                } else if (type > 0.4) {
                    this.r = 255; this.g = 140; this.b = 0; // DarkOrange
                } else if (type > 0.1) {
                    this.r = 211; this.g = 47; this.b = 47; // Blood Red
                } else {
                    this.r = 255; this.g = 215; this.b = 0; // Gold/Yellow
                }
            }

            update() {
                this.y += this.speedY;
                this.x += this.speedX + Math.sin(this.y * 0.015) * 0.5; // Wavier motion
                this.life--;

                // Shrink as it burns out
                if (this.size > 0.1) this.size -= 0.02;

                if (this.life <= 0 || this.y < -10) {
                    this.reset();
                }
            }

            draw() {
                // Fade out based on remaining life
                const currentOpacity = this.opacity * (this.life / this.maxLife);
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${this.r}, ${this.g}, ${this.b}, ${currentOpacity})`;
                ctx.shadowBlur = 10;
                ctx.shadowColor = `rgb(${this.r}, ${this.g}, ${this.b})`;
                ctx.fill();
            }
        }

        function createParticles() {
            particles = [];
            // Strictly cap max particles to 60 to prevent lag, while keeping it dense enough
            const count = Math.min(Math.floor(width / 20), 60);
            for (let i = 0; i < count; i++) {
                particles.push(new FireParticle());
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }

            requestAnimationFrame(animateParticles);
        }

        window.addEventListener('resize', () => {
            initCanvas();
            createParticles();
        });

        initCanvas();
        createParticles();
        animateParticles();
    }

});
