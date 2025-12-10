document.addEventListener('DOMContentLoaded', function() {

    // --- CẤU HÌNH ---
    const CURRENT_USER_KEY = 'currentUser';
    const USERS_LIST_KEY = 'listUsers';
    
    // --- LẤY CÁC PHẦN TỬ UI ---
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    
    const loginTrigger = document.getElementById('loginTrigger');
    const signupTrigger = document.getElementById('signupTrigger');
    
    const switchToSignupBtn = document.getElementById('switch-to-signup');
    const switchToLoginBtn = document.getElementById('switch-to-login');

    const logoutBtn = document.getElementById('logoutBtn');
    const profileBtn = document.getElementById('profileBtn');
    
    const userDropdownContent = document.getElementById('userDropdownContent');
    const userIconBtn = document.getElementById('userIconBtn');
    const userIconSpan = userIconBtn ? userIconBtn.querySelector('.icon') : null;
    
    const myWorkoutsBtn = document.getElementById('myWorkoutsBtn');
    const myWorkoutsSection = document.getElementById('my-workouts');

    // --- LẤY FORM ---
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');

    // ============================================
    // 1. CÁC HÀM TIỆN ÍCH UI
    // ============================================

    // Hàm cập nhật giao diện
    const updateAuthUI = () => {
        const userJson = localStorage.getItem(CURRENT_USER_KEY);
        const user = userJson ? JSON.parse(userJson) : null;
        
        // Log trạng thái để kiểm tra
        console.log("Trạng thái đăng nhập:", user ? "Đã Log In: " + user.email : "Chưa Log In");

        if (user) {
            // ĐÃ ĐĂNG NHẬP
            const initial = user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';
            if (userIconSpan) userIconSpan.textContent = initial;

            if (userIconBtn) {
                userIconBtn.style.backgroundColor = '#ff6b00';
                userIconBtn.style.color = '#fff';
                userIconBtn.style.borderRadius = '50%';
                userIconBtn.style.width = '35px';
                userIconBtn.style.height = '35px';
                userIconBtn.style.display = 'flex';
                userIconBtn.style.justifyContent = 'center';
                userIconBtn.style.alignItems = 'center';
            }

            if(loginTrigger) loginTrigger.style.display = 'none';
            if(signupTrigger) signupTrigger.style.display = 'none';
            if(logoutBtn) logoutBtn.style.display = 'block';
            if(profileBtn) profileBtn.style.display = 'block';
            if(myWorkoutsBtn) myWorkoutsBtn.style.display = 'block';
            if(myWorkoutsSection) myWorkoutsSection.style.display = 'block';

        } else {
            // CHƯA ĐĂNG NHẬP
            if (userIconSpan) userIconSpan.textContent = '👤';
            if (userIconBtn) {
                userIconBtn.style.backgroundColor = 'transparent';
                userIconBtn.style.color = 'inherit';
                userIconBtn.style.width = 'auto';
            }

            if(loginTrigger) loginTrigger.style.display = 'block';
            if(signupTrigger) signupTrigger.style.display = 'block';
            if(logoutBtn) logoutBtn.style.display = 'none';
            if(profileBtn) profileBtn.style.display = 'none';
            if(myWorkoutsBtn) myWorkoutsBtn.style.display = 'none';
            if(myWorkoutsSection) myWorkoutsSection.style.display = 'none';
            
            if (window.location.pathname.includes('gymer-profile.html')) {
                window.location.href = 'index.html';
            }
        }
    };

    // UI: Đóng mở Dropdown
    if (userIconBtn) {
        userIconBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if(userDropdownContent) 
                userDropdownContent.style.display = userDropdownContent.style.display === 'block' ? 'none' : 'block';
        });
    }

    window.addEventListener('click', (e) => {
        if (userDropdownContent && userDropdownContent.style.display === 'block') {
            if (!userDropdownContent.contains(e.target) && !userIconBtn.contains(e.target)) {
                userDropdownContent.style.display = 'none';
            }
        }
    });

    // UI: Đóng mở Modal
    const openModal = (modal) => {
        if(userDropdownContent) userDropdownContent.style.display = 'none';
        if(modal) modal.style.display = 'block';
    }
    const closeModal = (modal) => {
        if(modal) modal.style.display = 'none';
        updateAuthUI();
    }

    if(loginTrigger) loginTrigger.onclick = (e) => { e.preventDefault(); openModal(loginModal); };
    if(signupTrigger) signupTrigger.onclick = (e) => { e.preventDefault(); openModal(signupModal); };
    
    // UI: Chuyển đổi giữa 2 modal
    if(switchToSignupBtn) {
        switchToSignupBtn.onclick = (e) => {
            e.preventDefault();
            if(loginModal) loginModal.style.display = 'none';
            if(signupModal) signupModal.style.display = 'block';
        };
    }
    if(switchToLoginBtn) {
        switchToLoginBtn.onclick = (e) => {
            e.preventDefault();
            if(signupModal) signupModal.style.display = 'none';
            if(loginModal) loginModal.style.display = 'block';
        };
    }

    window.onclick = (e) => {
        if (e.target === loginModal) closeModal(loginModal);
        if (e.target === signupModal) closeModal(signupModal);
    };

    // ============================================
    // 2. XỬ LÝ ĐĂNG KÝ (SIGN UP)
    // ============================================
    if (signupForm) {
        signupForm.onsubmit = function (e) {
            e.preventDefault();

            // Lấy input theo ID chính xác (đã sửa ở Bước 1)
            const nameEl = document.getElementById('reg-name');
            const emailEl = document.getElementById('reg-email');
            const passEl = document.getElementById('reg-pass');
            const confirmEl = document.getElementById('reg-confirm');
            const genderEl = document.getElementById('signup-gender');

            // Fallback nếu chưa sửa HTML (để code không bị lỗi chết trang)
            const fullName = nameEl ? nameEl.value.trim() : signupForm.querySelector('input[type="text"]').value.trim();
            const email = emailEl ? emailEl.value.trim() : signupForm.querySelector('input[type="email"]').value.trim();
            const password = passEl ? passEl.value : signupForm.querySelectorAll('input[type="password"]')[0].value;
            const confirmPass = confirmEl ? confirmEl.value : signupForm.querySelectorAll('input[type="password"]')[1].value;
            const gender = genderEl ? genderEl.value : "male";

            console.log("Đang đăng ký:", { fullName, email, password }); // Log kiểm tra

            // Validate
            if (!email.includes('@')) return alert("Email không hợp lệ!");
            if (password !== confirmPass) return alert("Mật khẩu xác nhận không khớp!");
            if (password.length < 1) return alert("Mật khẩu không được để trống!");

            // Check trùng
            const users = JSON.parse(localStorage.getItem(USERS_LIST_KEY)) || [];
            if (users.some(u => u.email === email)) {
                alert("Email này đã có người dùng!");
                return;
            }

            // Lưu user
            const newUser = {
                uid: 'u_' + Date.now(),
                fullName: fullName,
                email: email,
                password: password, // Lưu pass y nguyên (bao gồm dấu cách nếu có)
                gender: gender,
                checkInHistory: [],
                weightHistory: [],
                joinDate: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
            console.log("Danh sách user sau khi lưu:", users);

            alert("Đăng ký thành công! Hãy đăng nhập.");
            
            // Chuyển sang Login
            signupForm.reset();
            closeModal(signupModal);
            openModal(loginModal);
        };
    }

    // ============================================
    // 3. XỬ LÝ ĐĂNG NHẬP (LOGIN)
    // ============================================
    if (loginForm) {
        loginForm.onsubmit = function (e) {
            e.preventDefault();

            // Lấy input theo ID chính xác
            const emailEl = document.getElementById('login-input-email');
            const passEl = document.getElementById('login-input-pass');

            // Fallback
            const email = emailEl ? emailEl.value.trim() : loginForm.querySelector('input[type="email"]').value.trim();
            const password = passEl ? passEl.value : loginForm.querySelector('input[type="password"]').value;

            // Debug: In ra console để xem đang nhập cái gì
            console.log("--- DEBUG ĐĂNG NHẬP ---");
            console.log("Bạn đang nhập Email:", email);
            console.log("Bạn đang nhập Pass:", password);

            // Lấy danh sách user
            const users = JSON.parse(localStorage.getItem(USERS_LIST_KEY)) || [];
            console.log("Danh sách User trong kho:", users);

            // Tìm user
            // Lưu ý: So sánh chính xác từng ký tự
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                console.log("=> KẾT QUẢ: Đăng nhập thành công!");
                localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
                alert("Đăng nhập thành công!");
                
                loginForm.reset();
                closeModal(loginModal);
                
                if (myWorkoutsSection) {
                    myWorkoutsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } else {
                console.log("=> KẾT QUẢ: Thất bại. Không tìm thấy cặp Email/Pass này.");
                alert("Sai Email hoặc Mật khẩu! (Hãy nhấn F12 -> Console để xem chi tiết)");
            }
        };
    }

    // ============================================
    // 4. LOGOUT & KHÁC
    // ============================================
    if (logoutBtn) {
        logoutBtn.onclick = (e) => {
            e.preventDefault();
            if(confirm("Đăng xuất?")) {
                localStorage.removeItem(CURRENT_USER_KEY);
                updateAuthUI();
                alert("Đã đăng xuất.");
            }
        };
    }

    if (profileBtn) {
        profileBtn.onclick = (e) => {
            e.preventDefault();
            if(localStorage.getItem(CURRENT_USER_KEY)) {
                window.location.href = 'gymer-profile.html';
            } else {
                alert("Vui lòng đăng nhập!");
            }
        };
    }

    // Khởi chạy
    updateAuthUI();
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