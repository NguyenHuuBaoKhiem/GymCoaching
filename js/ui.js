// ===============================================
// FILE: js/ui.js - Xử lý UI/UX chung (Theme, Lang, Modals UI) - SAFE VERSION
// ===============================================

(function () {
    const DEBUG = true; // bật false để tắt log

    function log(...args) { if (DEBUG) console.log('[UI]', ...args); }

    function initializeUIControls(uiElements) {
        const {
            userIconBtn, userDropdownContent,
            themeToggleBtn, langToggleBtn,
            closes,
            loginModal, signupModal, roleSelectionModal
        } = uiElements || {};

        // Safety guards: nếu element không tồn tại thì không crash
        if (!userIconBtn) log('userIconBtn not found');
        if (!userDropdownContent) log('userDropdownContent not found');

        /* ======== LOGIC DARK/LIGHT MODE & LANGUAGE SWITCH ======== */
        let currentLang = localStorage.getItem('language') || 'en';
        const savedTheme = localStorage.getItem('theme') || 'dark';

        function toggleTheme() {
            document.body.classList.toggle('light-mode');
            document.body.classList.toggle('dark-mode');
            const isDarkMode = document.body.classList.contains('dark-mode');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
            if (themeToggleBtn) themeToggleBtn.textContent = isDarkMode ? '🌙' : '☀️';
        }

        function toggleLanguageButton() {
            const newLang = currentLang === 'en' ? 'vn' : 'en';
            if (langToggleBtn) langToggleBtn.textContent = newLang.toUpperCase();
            currentLang = newLang;
            localStorage.setItem('language', newLang);
        }

        if (savedTheme === 'light') {
            document.body.classList.remove('dark-mode');
            document.body.classList.add('light-mode');
            if (themeToggleBtn) themeToggleBtn.textContent = '☀️';
        } else {
            document.body.classList.add('dark-mode');
            if (themeToggleBtn) themeToggleBtn.textContent = '🌙';
        }

        if (langToggleBtn) langToggleBtn.textContent = currentLang.toUpperCase();
        if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
        if (langToggleBtn) langToggleBtn.addEventListener('click', toggleLanguageButton);

        /* ======== USER DROPDOWN & MODAL UI CONTROL ======== */

        // Logic Dropdown (Click Icon)
        if (userIconBtn && userDropdownContent) {
            userIconBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // prevent window outer handler from closing immediately
                userDropdownContent.classList.toggle('show');
                log('userIcon clicked, dropdown show=', userDropdownContent.classList.contains('show'));
            });
        }

        // Đóng Dropdown khi click ra ngoài (an toàn, không ghi đè handler khác)
        window.addEventListener('click', (e) => {
            try {
                if (!userIconBtn || !userDropdownContent) return;
                if (!userIconBtn.contains(e.target) && !userDropdownContent.contains(e.target)) {
                    if (userDropdownContent.classList.contains('show')) {
                        userDropdownContent.classList.remove('show');
                        log('clicked outside -> dropdown closed');
                    }
                }
            } catch (err) {
                console.error('[UI] error in outside click handler', err);
            }
        });

        // Đóng Modal (nút X)
        if (closes && closes.forEach) {
            closes.forEach(close => {
                if (!close) return;
                close.addEventListener('click', () => {
                    if (loginModal) loginModal.style.display = 'none';
                    if (signupModal) signupModal.style.display = 'none';
                    if (roleSelectionModal) roleSelectionModal.style.display = 'none';
                    log('modal closed by X');
                });
            });
        }

        // Đóng Modal (click ra ngoài) - dùng addEventListener để không ghi đè
        window.addEventListener('click', function (event) {
            try {
                if (loginModal && event.target === loginModal) {
                    loginModal.style.display = 'none';
                    log('loginModal closed by outside click');
                }
                if (signupModal && event.target === signupModal) {
                    signupModal.style.display = 'none';
                    log('signupModal closed by outside click');
                }
                if (roleSelectionModal && event.target === roleSelectionModal) {
                    roleSelectionModal.style.display = 'none';
                    log('roleSelectionModal closed by outside click');
                }
            } catch (err) {
                console.error('[UI] error in modal outside click handler', err);
            }
        });

        // Prevent accidental global preventDefault in other files:
        // (This is a defensive helper: if some other code tries to call e.preventDefault() on window click globally,
        // it won't stop our dropdown from toggling because we use stopPropagation on the icon click.)
    }

    // Export to global so script.js can call it if needed
    window.initializeUIControls = initializeUIControls;
})();
