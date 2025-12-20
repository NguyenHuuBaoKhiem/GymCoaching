document.addEventListener('DOMContentLoaded', () => {

    /* ======================================= */
    /* ======== 1. KHAI BÁO TẤT CẢ CÁC BIẾN UI ======== */
    /* ======================================= */

    const sections = document.querySelectorAll('section[id]');
    const menuLinks = document.querySelectorAll('.menu a');
    const userIconBtn = document.getElementById('userIconBtn');
    const userDropdownContent = document.getElementById('userDropdownContent');

    // Logic Modal
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const closes = document.querySelectorAll('.close');

    // Nút kích hoạt từ Dropdown & NavBar
    const loginTrigger = document.getElementById('loginTrigger');
    const signupTrigger = document.getElementById('signupTrigger');
    const logoutBtn = document.getElementById('logoutBtn');
    const profileBtn = document.getElementById('profileBtn');

    // Nút chuyển đổi trong Modal
    const switchToSignup = document.getElementById('switchToSignup');
    const switchToLogin = document.getElementById('switchToLogin');

    // Biến cho Dark/Light & Language
    const themeToggleBtn = document.getElementById('themeToggle');
    const langToggleBtn = document.getElementById('langToggle');

    const roleSelectionModal = null;


    /* ======================================= */
    /* ======== 2. KHỞI TẠO CÁC LOGIC TÁCH RIÊNG ======== */
    /* ======================================= */

    // 2.1. Khởi tạo Logic UI (Theme, Lang, Dropdown, Modal UI)
    const uiElements = {
        userIconBtn, userDropdownContent,
        themeToggleBtn, langToggleBtn,
        closes,
        loginModal, signupModal, roleSelectionModal
    };
    if (typeof initializeUIControls === 'function') {
        initializeUIControls(uiElements);
    }

    // 2.2. Khởi tạo Logic XÁC THỰC (Đăng nhập/ký/xuất)
    const authElements = {
        loginModal, signupModal,
        loginTrigger, signupTrigger, logoutBtn, profileBtn,
        switchToSignup, switchToLogin,
        userDropdownContent,
        roleSelectionModal: null
    };
    if (typeof initializeAuthLogic === 'function') {
        initializeAuthLogic(authElements);
    }

    // 2.3. KHỞI TẠO LOGIC PROFILE (CHỈ CHẠY TRÊN TRANG PROFILE)
    // Kiểm tra xem chúng ta có đang ở trang Profile hay không (dựa vào ID của Section chính)
    if (document.getElementById('profile-dashboard') && typeof updateProfileData === 'function') {
        // Hàm này được định nghĩa trong js/profile.js
        console.log('Đang ở trang Profile. Khởi tạo dữ liệu người dùng...');
        updateProfileData();
    }


    /* ======================================= */
    /* ======== 3. SMOOTH SCROLL, ACTIVE MENU & ANIMATION (CHỈ DÙNG TRÊN INDEX.HTML) ======== */
    /* ======================================= */

    // Chỉ thực hiện các logic Scroll/Animation này trên trang chủ (index.html)
    // để tránh xung đột với trang Profile.
    if (!document.getElementById('profile-dashboard')) {

        // Smooth scrolling
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            if (anchor.id !== 'loginTrigger' && anchor.id !== 'signupTrigger' && anchor.id !== 'logoutBtn' && anchor.id !== 'profileBtn' && !anchor.closest('.modal')) {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });
            }
        });

        // Xử lý khi chuyển từ trang khác (nếu có)
        const hash = window.location.hash;
        if (hash && document.querySelector(hash)) {
            setTimeout(() => {
                const targetElement = document.querySelector(hash);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            }, 50);
        }

        // Highlight active menu
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                if (window.scrollY >= sectionTop - window.innerHeight / 3) {
                    current = section.getAttribute('id');
                }
            });

            menuLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });

        // Animation khi scroll
        const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    entry.target.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.card, .goal').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });

    }

    // Logging cho nút bấm (giữ lại ở cuối DOMContentLoaded)
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function (e) {
            console.log('Button clicked:', this.textContent);
        });
    });
}); 

// ===============================================
// BỘ ĐẾM THỜI GIAN HOẠT ĐỘNG 
// ===============================================
setInterval(() => {
    // 1. Lấy user hiện tại
    const userJson = localStorage.getItem('currentUser');
    
    if (userJson) {
        const user = JSON.parse(userJson);
        
        // 2. Khởi tạo nếu chưa có
        if (!user.totalLoginTime) user.totalLoginTime = 0;

        // 3. Cộng thêm 1 phút
        user.totalLoginTime = parseInt(user.totalLoginTime) + 1;

        // 4. Lưu ngược lại vào localStorage
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        const listUsers = JSON.parse(localStorage.getItem('listUsers')) || [];
        const userIndex = listUsers.findIndex(u => u.email === user.email);
        if (userIndex !== -1) {
            listUsers[userIndex].totalLoginTime = user.totalLoginTime;
            localStorage.setItem('listUsers', JSON.stringify(listUsers));
        }
    }
}, 60000); 