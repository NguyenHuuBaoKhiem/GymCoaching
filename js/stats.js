// ===============================================
// FILE: js/stats.js - Xử lý Profile & Chỉ số (Firestore R/W)
// ===============================================

function initializeProfileLogic() {
    // Chỉ chạy logic Profile nếu đang ở trang Profile
    if (!window.location.pathname.includes('gymer-profile.html')) {
        return;
    }

    // --- Khai báo các phần tử hiển thị ---
    const userNameDisplay = document.getElementById('display-user-name');
    const initialsDisplay = document.getElementById('initials');
    const joinDateDisplay = document.getElementById('join-date');
    const userEmailDisplay = document.getElementById('user-email');
    const userGenderDisplay = document.getElementById('user-gender');
    const bmiValueDisplay = document.getElementById('bmi-value');
    const bmrValueDisplay = document.getElementById('bmr-value');

    // --- Khai báo Form Cập nhật ---
    const metricsForm = document.getElementById('metrics-form');
    const currentWeightInput = document.getElementById('current-weight');
    const userHeightInput = document.getElementById('user-height');

    let unsubscribeProfileListener = null;

    // --- Hàm Tính toán BMI/BMR ---
    // BMI = cân nặng (kg) / [chiều cao (m)]^2
    const calculateBMI = (weight, height) => {
        if (!weight || !height) return { value: 0, status: 'N/A' };
        const heightM = height / 100;
        const bmi = weight / (heightM * heightM);
        const status = bmi < 18.5 ? 'Thiếu cân' :
            bmi < 24.9 ? 'Bình thường' :
                bmi < 29.9 ? 'Thừa cân' : 'Béo phì';
        return { value: bmi.toFixed(1), status: status };
    };

    // BMR (Công thức Mifflin-St Jeor)
    const calculateBMR = (weight, height, age, gender) => {
        if (!weight || !height || !age || !gender) return 0;
        let bmr;
        // BMR cho Nam: (10 * kg) + (6.25 * cm) - (5 * tuổi) + 5
        if (gender.toLowerCase() === 'male') {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
            // BMR cho Nữ: (10 * kg) + (6.25 * cm) - (5 * tuổi) - 161
        } else {
            bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
        }
        return Math.round(bmr);
    };

    // --- Lắng nghe Dữ liệu Profile (Real-time) ---
    const listenToProfileData = (uid) => {
        if (unsubscribeProfileListener) unsubscribeProfileListener();

        const profileDocRef = window.db.collection('gymerProfiles').doc(uid);

        unsubscribeProfileListener = profileDocRef.onSnapshot(docSnapshot => {
            if (docSnapshot.exists) {
                const data = docSnapshot.data();

                // Cập nhật hiển thị UI
                userNameDisplay.textContent = data.fullName || 'Thành viên mới';
                initialsDisplay.textContent = data.fullName ? data.fullName.charAt(0).toUpperCase() : 'G';
                userEmailDisplay.textContent = data.email || 'N/A';
                userGenderDisplay.textContent = data.gender || 'N/A';

                // Hiển thị ngày tham gia (Firestore Timestamp)
                if (data.joinDate && data.joinDate.toDate) {
                    joinDateDisplay.textContent = data.joinDate.toDate().toLocaleDateString('vi-VN');
                }

                // Cập nhật Form
                currentWeightInput.value = data.weight || 0;
                userHeightInput.value = data.height || 0;

                // Tính toán và hiển thị BMI/BMR (Cần thêm trường age vào profile nếu muốn tính BMR chính xác)
                const { value: bmiValue, status: bmiStatus } = calculateBMI(data.weight, data.height);
                bmiValueDisplay.innerHTML = `${bmiValue} (${bmiStatus})`;

                // Giả định tuổi là 30 cho mục đích demo BMR
                const bmrValue = calculateBMR(data.weight, data.height, 30, data.gender);
                bmrValueDisplay.textContent = bmrValue;

                currentUserData = data; // Lưu lại dữ liệu cho các logic khác (nếu cần)

            } else {
                console.error("Profile không tìm thấy trong Firestore!");
            }
        }, error => {
            console.error("Lỗi lắng nghe Profile Firestore:", error);
        });
    };

    // --- Xử lý Cập nhật Chỉ số Sức khỏe ---
    metricsForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const user = window.auth.currentUser;
        if (!user) return alert("Vui lòng đăng nhập để cập nhật.");

        const weight = parseFloat(currentWeightInput.value);
        const height = parseFloat(userHeightInput.value);

        if (isNaN(weight) || weight <= 0 || isNaN(height) || height <= 0) {
            return alert("Cân nặng và chiều cao phải là số dương.");
        }

        try {
            const profileDocRef = window.db.collection('gymerProfiles').doc(user.uid);
            await profileDocRef.update({
                weight: weight,
                height: height,
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });

            alert("Cập nhật chỉ số thành công!");
            // onSnapshot sẽ tự động cập nhật UI, bao gồm cả BMI/BMR
        } catch (error) {
            console.error("Lỗi cập nhật Firestore:", error);
            alert("Lỗi khi lưu dữ liệu.");
        }
    });

    // --- Lắng nghe Auth State để bắt đầu load Profile ---
    // Vì index.html đã có listener, ta dùng nó để kích hoạt
    const originalAuthChange = window.onAuthStatusChange;
    window.onAuthStatusChange = (user) => {
        if (originalAuthChange) originalAuthChange(user); // Đảm bảo login.js vẫn chạy

        if (user && !user.isAnonymous) {
            listenToProfileData(user.uid);
        } else {
            // Nếu đăng xuất khỏi trang profile, chuyển hướng về trang chủ (Đã có trong login.js)
            if (unsubscribeProfileListener) {
                unsubscribeProfileListener();
                unsubscribeProfileListener = null;
            }
        }
    };
}

// Khởi tạo logic khi DOM đã sẵn sàng
document.addEventListener('DOMContentLoaded', initializeProfileLogic);