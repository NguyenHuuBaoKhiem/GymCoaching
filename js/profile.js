document.addEventListener('DOMContentLoaded', function() {
    // --- CẤU HÌNH VÀ HẰNG SỐ ---
    const RANK_THRESHOLDS = { 'BRONZE': 0, 'SILVER': 500, 'GOLD': 2000, 'PLATINUM': 5000 };
    const RANK_NAMES = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'];

    let weightChartInstance = null;
    let macroChartInstance = null; 

    // --- 1. CÁC HÀM TÍNH TOÁN ---
    function calculateBMI(weight, height) {
        if (!weight || !height) return '--';
        const h = height / 100;
        return (weight / (h * h)).toFixed(1);
    }

    function calculateBMR(weight, height, gender, age) {
        if (!weight || !height || !age) return 0;
        
        // Công thức Mifflin-St Jeor
        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr += (gender === 'male') ? 5 : -161; 
        return Math.round(bmr);
    }

    function getBMIStatus(bmi) {
        if (bmi === '--') return { status: '', className: '' };
        const val = parseFloat(bmi);
        if (val < 18.5) return { status: 'Thiếu cân', className: 'bmi-under' };
        if (val <= 24.9) return { status: 'Bình thường', className: 'bmi-normal' };
        if (val <= 29.9) return { status: 'Thừa cân', className: 'bmi-over' };
        return { status: 'Béo phì', className: 'bmi-obese' };
    }

    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.innerText = text;
    }

    // --- 2. LOGIC RANK & TIME ---
    function updateRankDisplay(totalMinutes) {
        let currentRank = 'BRONZE', progress = 0;
        for (let i = 0; i < RANK_NAMES.length; i++) {
            if (totalMinutes >= RANK_THRESHOLDS[RANK_NAMES[i]]) {
                currentRank = RANK_NAMES[i];
                if (i < RANK_NAMES.length - 1) {
                    let nextRank = RANK_NAMES[i + 1];
                    let currentRange = RANK_THRESHOLDS[nextRank] - RANK_THRESHOLDS[currentRank];
                    let achieved = totalMinutes - RANK_THRESHOLDS[currentRank];
                    progress = (achieved / currentRange) * 100;
                } else {
                    progress = 100;
                }
            }
        }

        setText('current-rank-display', currentRank);
        setText('total-login-time', `${totalMinutes} phút`);
        
        const rankEl = document.getElementById('current-rank-display');
        if(rankEl) rankEl.className = `badge ${currentRank.toLowerCase()}`;
        
        const barEl = document.getElementById('membership-progress-bar');
        if(barEl) barEl.style.width = `${Math.min(100, progress)}%`;
    }

    function startLocalTimeTracker(userData) {
    let totalTime = parseInt(userData.totalLoginTime) || 0;
    updateRankDisplay(totalTime);

    if (window.rankInterval) clearInterval(window.rankInterval);

    window.rankInterval = setInterval(() => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if(currentUser) {
            updateRankDisplay(currentUser.totalLoginTime || 0);
        }
    }, 5000); 
}

    // --- 3. HÀM CẬP NHẬT GIAO DIỆN ---
    function updateBodyStats(w, h, gender, age) {
        setText('weight-value', w + ' kg');
        setText('user-height-display', h + ' cm');
        setText('display-age', age);

        // Cập nhật giá trị vào ô input để user dễ sửa
        const inpW = document.getElementById('current-weight');
        const inpH = document.getElementById('user-height');
        const inpAge = document.getElementById('user-age');
        
        if(inpW) inpW.value = w;
        if(inpH) inpH.value = h;
        if(inpAge) inpAge.value = age;

        // BMI
        const bmi = calculateBMI(w, h);
        const status = getBMIStatus(bmi);
        setText('bmi-value', bmi);
        
        const statusEl = document.getElementById('bmi-status');
        if(statusEl) {
            statusEl.textContent = status.status ? `(${status.status})` : '';
            statusEl.className = status.className;
        }

        // BMR & TDEE
        const bmr = calculateBMR(w, h, gender, age);
        setText('bmr-value', bmr);
        
        // TDEE (Chỉ tính nếu BMR > 0)
        const tdee = bmr > 0 ? Math.round(bmr * 1.2) : 0;
        setText('tdee-value', tdee); // Hiển thị TDEE (nếu bạn đã thêm thẻ id="tdee-value" bên HTML)

        // Macro
        const p = Math.round((tdee * 0.20) / 4) || 0; 
        const c = Math.round((tdee * 0.50) / 4) || 0; 
        const f = Math.round((tdee * 0.30) / 9) || 0; 

        setText('macro-protein', p + ' g');
        setText('macro-carb', c + ' g');
        setText('macro-fat', f + ' g');

        // Vẽ biểu đồ (Nếu tất cả bằng 0 thì vẽ tượng trưng để đẹp)
        if (p === 0 && c === 0 && f === 0) {
            initMacroChart(1, 1, 1, true); // true = chế độ hiển thị giả
        } else {
            initMacroChart(p, c, f, false);
        }
    }

    // --- 4. LOAD PROFILE ---
    function loadUserProfile() {
        const dataString = localStorage.getItem('currentUser');
        if (!dataString) {
            window.location.href = 'index.html';
            return;
        }

        const user = JSON.parse(dataString);

        setText('display-user-name', user.name || user.fullName); 
        setText('user-name', `Chào mừng, ${user.name || user.fullName}!`);
        setText('user-email', user.email);
        setText('user-gender', user.gender === 'male' ? 'Nam' : (user.gender === 'female' ? 'Nữ' : 'Khác'));
        
        // --- XỬ LÝ NGÀY THAM GIA ---
        if (user.joinDate) {
    try {
        const dateObj = new Date(user.joinDate);
        
        // Kiểm tra xem ngày có hợp lệ không
        if (!isNaN(dateObj.getTime())) {
            const day = dateObj.getDate().toString().padStart(2, '0');
            const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
            const year = dateObj.getFullYear();
            setText('join-date', `${day}/${month}/${year}`);
        } else {
            setText('join-date', "Ngày không hợp lệ");
        }
        } catch (e) {
        setText('join-date', "--/--/----");
        }
        } else {
        // Nếu là tài khoản cũ chưa có joinDate, hiển thị mặc định
        setText('join-date', "Thành viên cũ"); 
    }
        // -----------------------------------------

        const weight = parseFloat(user.weight) || 0; 
        const height = parseFloat(user.height) || 0;
        const age = parseInt(user.age) || 0; 

        updateBodyStats(weight, height, user.gender, age);

        const history = user.weightHistory || [];
        initWeightHistoryChart(history); 
        
        startLocalTimeTracker(user);
        initCheckInSystem(user); 
    }

    // --- 5. XỬ LÝ NÚT LƯU ---
    const metricsForm = document.getElementById('metrics-form');

    if (metricsForm) {
        metricsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Lấy các thẻ input
            const inputWeight = document.getElementById('current-weight');
            const inputHeight = document.getElementById('user-height');
            const inputAge = document.getElementById('user-age');

            // Lấy giá trị (Nếu thẻ không tồn tại thì mặc định là 0)
            const newW = inputWeight ? parseFloat(inputWeight.value) : 0;
            const newH = inputHeight ? parseFloat(inputHeight.value) : 0;
            const newAge = inputAge ? parseInt(inputAge.value) : 0;

            if (isNaN(newW) || isNaN(newH) || isNaN(newAge)) {
                alert("Vui lòng nhập số hợp lệ!");
                return;
            }

            // Lưu vào LocalStorage
            const user = JSON.parse(localStorage.getItem('currentUser'));
            if (user) {
                user.weight = newW;
                user.height = newH;
                user.age = newAge;
                
                // Lưu lịch sử cân nặng
                if(!user.weightHistory) user.weightHistory = [];
                const today = new Date();
                const dateLabel = `${today.getDate()}/${today.getMonth()+1}`;
                
                const lastEntry = user.weightHistory[user.weightHistory.length - 1];
                if (!lastEntry || lastEntry.date !== dateLabel) {
                    user.weightHistory.push({ date: dateLabel, weight: newW });
                } else {
                    lastEntry.weight = newW;
                }

                localStorage.setItem('currentUser', JSON.stringify(user));

                // Cập nhật lại giao diện ngay lập tức
                updateBodyStats(newW, newH, user.gender, newAge);
                initWeightHistoryChart(user.weightHistory);
                
                alert("Cập nhật thông tin thành công!");
            }
        });
    }

    // --- 6. CHART JS ---
    function initWeightHistoryChart(historyData) {
        const canvas = document.getElementById('weightHistoryChart');
        if (!canvas) return;

        if (weightChartInstance) weightChartInstance.destroy();
        
        const recent = historyData.slice(-6); // Lấy 6 ngày gần nhất
        const labels = recent.length ? recent.map(i => i.date) : ['Hôm nay'];
        const data = recent.length ? recent.map(i => i.weight) : [0];
        
        const ctx = canvas.getContext('2d');
        weightChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Cân nặng (kg)',
                    data: data,
                    borderColor: '#ff6b00',
                    backgroundColor: 'rgba(255, 107, 0, 0.2)', 
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointBackgroundColor: '#fff'
                }]
            },
            options: { 
                responsive: true,
                maintainAspectRatio: false, 
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: '#333' }, ticks: { color: '#aaa' }, beginAtZero: false },
                    x: { grid: { display: false }, ticks: { color: '#aaa' } }
                }
            }
        });
    }

    function initMacroChart(p, c, f, isPlaceholder) {
        const canvas = document.getElementById('macroChart');
        if (!canvas) return;
        
        if (macroChartInstance) macroChartInstance.destroy();
        
        // Màu sắc: Nếu là dữ liệu thật thì có màu, nếu là placeholder thì màu xám nhạt
        const bgColors = isPlaceholder 
            ? ['#e0e0e0', '#e0e0e0', '#e0e0e0'] 
            : ['#36a2eb', '#ff6384', '#ffcd56'];

        const ctx = canvas.getContext('2d');
        macroChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Protein', 'Carb', 'Fat'],
                datasets: [{
                    data: [p, c, f],
                    backgroundColor: bgColors,
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: !isPlaceholder, // Tắt tooltip nếu là dữ liệu giả
                        callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw}g` }
                    }
                }
            }
        });
    }

    // --- 7. SỰ KIỆN PHỤ ---
    document.getElementById('toggle-dark-mode')?.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
    });

    document.getElementById('logoutBtn')?.addEventListener('click', function() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });

    // --- 8. HỆ THỐNG CHECK-IN & HEATMAP ---
    function initCheckInSystem(user) {
        const heatmapContainer = document.getElementById('calendar-heatmap');
        if (!heatmapContainer) return;

        // 1. Chuẩn bị dữ liệu
        if (!user.checkInHistory) user.checkInHistory = [];
        
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Số ngày trong tháng này
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        const todayStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;

        // Tính toán Streak (Chuỗi ngày liên tục)
        let streak = 0;
        let tempDate = new Date();

        while (true) {
            const dStr = `${tempDate.getFullYear()}-${(tempDate.getMonth() + 1).toString().padStart(2, '0')}-${tempDate.getDate().toString().padStart(2, '0')}`;
            if (user.checkInHistory.includes(dStr)) {
                streak++;
                tempDate.setDate(tempDate.getDate() - 1); 
            } else {
                if (dStr === todayStr) {
                    tempDate.setDate(tempDate.getDate() - 1);
                    continue;
                }
                break; 
            }
        }

        // Cập nhật số liệu thống kê 
        setText('current-streak', streak);
        setText('total-checkins', user.checkInHistory.length);
        
        // Tỉ lệ hoàn thành tháng này
        const checkedThisMonth = user.checkInHistory.filter(date => date.startsWith(`${currentYear}-${(currentMonth+1).toString().padStart(2,'0')}`)).length;
        const rate = Math.round((checkedThisMonth / today.getDate()) * 100); 
        setText('completion-rate', `${rate}%`);

        // Vẽ lịch 
        heatmapContainer.innerHTML = ''; 

        for (let i = 1; i <= daysInMonth; i++) {
            const dayDiv = document.createElement('div');
            dayDiv.classList.add('day-box');
            dayDiv.innerText = i;

            const dateString = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;

            // Kiểm tra trạng thái
            const isChecked = user.checkInHistory.includes(dateString);
            const isToday = (dateString === todayStr);

            if (isChecked) {
                dayDiv.classList.add('checked');
                dayDiv.innerHTML = '<i class="fas fa-check"></i>'; 
            } else if (isToday) {
                dayDiv.classList.add('today');
                dayDiv.title = "Bấm để Check-in!";
                dayDiv.addEventListener('click', function() {
                    handleUserCheckIn(user, todayStr);
                });
            }

            heatmapContainer.appendChild(dayDiv);
        }
    }

    function handleUserCheckIn(user, dateStr) {
        if (confirm("Xác nhận Check-in?")) {
            // Thêm ngày vào lịch sử
            user.checkInHistory.push(dateStr);
            
            // Lưu vào LocalStorage
            localStorage.setItem('currentUser', JSON.stringify(user));

            // Hiệu ứng ăn mừng nhỏ
            alert("Check-in thành công!");

            // Vẽ lại giao diện ngay lập tức
            initCheckInSystem(user);
        }
    }

    // --- 9. XỬ LÝ NÚT ĐĂNG XUẤT Ở PHẦN CÀI ĐẶT ---
    const logoutSettingsBtn = document.getElementById('logout-settings-btn');
    
    if (logoutSettingsBtn) {
        logoutSettingsBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            if (confirm("Đăng xuất?")) {
                // Xóa thông tin đăng nhập
                localStorage.removeItem('currentUser');
                
                // Hiệu ứng nhỏ trước khi chuyển trang
                setText('user-name', 'Đang đăng xuất...');
                
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 500);
            }
        });
    }

    // Chạy hàm load khi trang đã sẵn sàng
    loadUserProfile();
});

    // 10.Logic đổi mật khẩu
    const passModal = document.getElementById('passwordModal');
    const openPassBtn = document.getElementById('btn-open-changepass'); // Nút có sẵn của bạn
    const closePassBtn = document.getElementById('closePassModal');
    const passForm = document.getElementById('changePassForm');

    //  Mở Modal khi bấm nút
    if (openPassBtn) {
        openPassBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (passModal) passModal.style.display = 'block';
        });
    }

    //  Đóng Modal
    if (closePassBtn) {
        closePassBtn.addEventListener('click', () => {
            if (passModal) passModal.style.display = 'none';
        });
    }

    // Đóng khi click ra ngoài
    window.addEventListener('click', (e) => {
        if (e.target === passModal) {
            passModal.style.display = 'none';
        }
    });

    //  Xử lý khi bấm LƯU 
    if (passForm) {
        passForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const oldPass = document.getElementById('old-pass').value;
            const newPass = document.getElementById('new-pass').value;
            const confirmPass = document.getElementById('confirm-pass').value;

            // Lấy dữ liệu từ LocalStorage
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            const listUsers = JSON.parse(localStorage.getItem('listUsers')) || [];

            // --- KIỂM TRA LỖI ---
            if (!currentUser) {
                alert("Lỗi phiên đăng nhập! Vui lòng đăng nhập lại.");
                window.location.href = 'index.html';
                return;
            }

            // Kiểm tra mật khẩu cũ
            if (oldPass !== currentUser.password) {
                alert("Mật khẩu hiện tại không đúng!");
                return;
            }

            // Kiểm tra mật khẩu mới
            if (newPass.length < 1) {
                alert("Mật khẩu mới không được để trống!");
                return;
            }

            if (newPass === oldPass) {
                alert("Mật khẩu mới không được trùng với mật khẩu cũ!");
                return;
            }

            if (newPass !== confirmPass) {
                alert("Mật khẩu xác nhận không khớp!");
                return;
            }

            // CẬP NHẬT DỮ LIỆU 
            
            // Tìm và cập nhật trong danh sách tổng (listUsers)
            const userIndex = listUsers.findIndex(u => u.email === currentUser.email);
            
            if (userIndex !== -1) {
                // Cập nhật mật khẩu mới vào Database ảo
                listUsers[userIndex].password = newPass;
                localStorage.setItem('listUsers', JSON.stringify(listUsers));

                // Cập nhật user hiện tại (Để logic không bị lỗi nếu chưa logout ngay)
                currentUser.password = newPass;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));

                alert("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
                
                // Đăng xuất bắt buộc để đảm bảo an toàn
                localStorage.removeItem('currentUser');
                window.location.href = 'index.html'; 
            } else {
                alert("Lỗi hệ thống: Không tìm thấy tài khoản gốc.");
            }
        });
    }