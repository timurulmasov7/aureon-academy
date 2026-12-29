document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (menuBtn && navLinks) {
        const setMenuState = (isOpen) => {
            navLinks.classList.toggle('open', isOpen);
            menuBtn.setAttribute('aria-expanded', String(isOpen));
        };

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setMenuState(!navLinks.classList.contains('open'));
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) {
                setMenuState(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                setMenuState(false);
            }
        });
    }

    // EmailJS Consultation Form Integration
    const consultationForm = document.getElementById('consultationForm');
    if (consultationForm) {
        consultationForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const submitBtn = document.getElementById('submitBtn');
            const formSuccess = document.getElementById('formSuccess');
            const formError = document.getElementById('formError');
            const getValue = (id) => document.getElementById(id)?.value.trim() || '';

            if (formSuccess) formSuccess.style.display = 'none';
            if (formError) formError.style.display = 'none';

            const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = 'Sending... <i class="fas fa-spinner fa-spin"></i>';
            }

            const templateParams = {
                name: getValue('name'),
                from_name: getValue('name'),
                phone: getValue('phone'),
                course: getValue('course'),
                time: new Date().toLocaleString(),
                message: getValue('message'),
                reply_to: getValue('phone')
            };

            const notifyPromise = fetch('/api/notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: templateParams.name,
                    phone: templateParams.phone,
                    course: templateParams.course,
                    time: templateParams.time,
                    message: templateParams.message,
                }),
            }).then(async (res) => {
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.ok === false) {
                    throw new Error(`Notify failed: HTTP ${res.status}`);
                }
                return data;
            });

            const emailPromise = (typeof window.emailjs !== 'undefined' && typeof window.emailjs.send === 'function')
                ? window.emailjs.send('service_j9ctgio', 'template_eq6gmts', templateParams)
                : Promise.reject(new Error('EmailJS not loaded'));

            Promise.allSettled([emailPromise, notifyPromise]).then((results) => {
                const emailOk = results[0].status === 'fulfilled';
                const tgOk = results[1].status === 'fulfilled';

                if (emailOk) {
                    console.log('EmailJS SUCCESS!', results[0].value.status, results[0].value.text);
                } else {
                    console.log('EmailJS FAILED...', results[0].reason);
                }

                if (tgOk) {
                    console.log('Telegram notify SUCCESS!', results[1].value);
                } else {
                    console.log('Telegram notify FAILED...', results[1].reason);
                }

                if (emailOk || tgOk) {
                    if (formSuccess) formSuccess.style.display = 'block';
                    consultationForm.reset();
                } else if (formError) {
                    formError.style.display = 'block';
                }

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnText;
                }
            });
        });
    }
});