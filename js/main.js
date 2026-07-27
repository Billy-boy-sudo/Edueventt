// main.js – Fonctionnalités globales (menu, compteur, newsletter, FAQ, contact)

document.addEventListener('DOMContentLoaded', () => {

    // ========== MENU BURGER ==========
    const burgerMenu = document.getElementById('burger-menu');
    const mainNav = document.getElementById('main-nav');

    if (burgerMenu && mainNav) {
        burgerMenu.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            burgerMenu.classList.toggle('toggle');
        });

        const navLinks = mainNav.querySelectorAll('.nav-links a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('active');
                burgerMenu.classList.remove('toggle');
            });
        });
    }

    // ========== COMPTEUR DE STATISTIQUES ANIMÉ ==========
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length > 0) {
        const observerOptions = { threshold: 0.5 };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const stat = entry.target;
                    const target = +stat.getAttribute('data-target');
                    const duration = 2000;
                    const step = target / (duration / 16);
                    let current = 0;

                    const updateCounter = () => {
                        current += step;
                        if (current < target) {
                            stat.textContent = Math.ceil(current);
                            requestAnimationFrame(updateCounter);
                        } else {
                            stat.textContent = target;
                        }
                    };
                    updateCounter();
                    observer.unobserve(stat);
                }
            });
        }, observerOptions);

        statNumbers.forEach(stat => observer.observe(stat));
    }

    // ========== VALIDATION NEWSLETTER ==========
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        const emailInput = document.getElementById('newsletter-email');
        const messageEl = document.getElementById('newsletter-message');

        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(email)) {
                messageEl.textContent = 'Veuillez entrer une adresse email valide.';
                messageEl.style.color = '#d32f2f';
                return;
            }

            const subscribers = JSON.parse(localStorage.getItem('eduSubscribers')) || [];
            if (subscribers.includes(email)) {
                messageEl.textContent = 'Vous êtes déjà abonné !';
                messageEl.style.color = '#ff9800';
            } else {
                subscribers.push(email);
                localStorage.setItem('eduSubscribers', JSON.stringify(subscribers));
                messageEl.textContent = 'Merci ! Vous êtes maintenant abonné à notre newsletter.';
                messageEl.style.color = '#2e7d32';
                emailInput.value = '';
            }
        });
    }

    // ========== FAQ ACCORDÉON ==========
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    if (accordionHeaders.length > 0) {
        accordionHeaders.forEach(header => {
            header.addEventListener('click', function() {
                const item = this.parentElement;
                document.querySelectorAll('.accordion-item.open').forEach(openItem => {
                    if (openItem !== item) {
                        openItem.classList.remove('open');
                        openItem.querySelector('.accordion-header').classList.remove('active');
                    }
                });
                item.classList.toggle('open');
                this.classList.toggle('active');
            });
        });
    }

    // ========== VALIDATION FORMULAIRE DE CONTACT ==========
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const nameInput = document.getElementById('contact-name');
        const emailInput = document.getElementById('contact-email');
        const subjectInput = document.getElementById('contact-subject');
        const messageInput = document.getElementById('contact-message');
        const nameError = document.getElementById('contact-name-error');
        const emailError = document.getElementById('contact-email-error');
        const subjectError = document.getElementById('contact-subject-error');
        const messageError = document.getElementById('contact-message-error');
        const globalSuccess = document.getElementById('contact-global-success');

        function validateContactForm() {
            let valid = true;
            [nameError, emailError, subjectError, messageError].forEach(el => el.textContent = '');
            globalSuccess.textContent = '';

            if (nameInput.value.trim() === '') {
                nameError.textContent = 'Le nom est requis.';
                valid = false;
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value.trim())) {
                emailError.textContent = 'Veuillez entrer un email valide.';
                valid = false;
            }
            if (subjectInput.value.trim() === '') {
                subjectError.textContent = 'Le sujet est requis.';
                valid = false;
            }
            if (messageInput.value.trim() === '') {
                messageError.textContent = 'Le message ne peut pas être vide.';
                valid = false;
            }
            return valid;
        }

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (validateContactForm()) {
                globalSuccess.textContent = 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.';
                contactForm.reset();
                setTimeout(() => {
                    globalSuccess.textContent = '';
                }, 5000);
            }
        });
    }
});