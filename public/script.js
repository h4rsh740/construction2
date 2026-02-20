document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('hero-lightpass');
    const context = canvas.getContext('2d');

    canvas.width = 1920;
    canvas.height = 1080;

    const frameCount = 80;

    // Format the index to perfectly match filename pattern: Generate_a_3d_1080p_202602201254_000.jpg
    const currentFrame = index => (
        `Generate_a_3d_1080p_202602201254_000/Generate_a_3d_1080p_202602201254_${index.toString().padStart(3, '0')}.jpg`
    );

    const images = [];
    const imageSeq = {
        frame: 0
    };

    // Build image objects for each frame
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);
        // When an image loads, if it's the current frame we need to display, render it immediately
        img.onload = () => {
            if (imageSeq.frame === i) {
                render();
            }
        };
    }

    if (images[0].complete) {
        render();
    }

    function render() {
        const img = images[imageSeq.frame];

        // Only draw and clear if the image is actually ready
        if (img && img.complete) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, 0, 0);
        }
    }

    // Scroll Animation Logic
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateAnimationOnScroll();
                ticking = false;
            });
            ticking = true;
        }
    });

    function updateAnimationOnScroll() {
        const html = document.documentElement;
        // Calculate scroll progress percentage
        const scrollTop = html.scrollTop;
        const maxScrollTop = html.scrollHeight - window.innerHeight;
        const scrollFraction = scrollTop / maxScrollTop;

        // Calculate corresponding frame
        const frameIndex = Math.min(
            frameCount - 1,
            Math.floor(scrollFraction * frameCount)
        );

        // Only render if frame changed
        if (imageSeq.frame !== frameIndex) {
            imageSeq.frame = frameIndex;
            render();
        }
    }

    // Intersection Observer for revealing cards
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        rootMargin: '0px',
        threshold: 0.15
    });

    document.querySelectorAll('.content-card').forEach((card) => {
        observer.observe(card);
    });

    // Handle Form Submission with Backend
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const msgBox = document.getElementById('form-msg');
            const submitBtn = contactForm.querySelector('button');
            const originalBtnText = submitBtn.textContent;

            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: document.getElementById('name').value,
                        email: document.getElementById('email').value,
                        message: document.getElementById('message').value
                    })
                });

                const result = await response.json();

                msgBox.textContent = result.message || 'Message sent successfully!';
                msgBox.className = 'msg-box success';
                contactForm.reset();
            } catch (err) {
                msgBox.textContent = 'An error occurred. Please try again.';
                msgBox.className = 'msg-box error';
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    // Handle window resize for canvas drawing adjustment
    window.addEventListener('resize', () => {
        render();
    });
});
