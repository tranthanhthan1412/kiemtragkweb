const token = localStorage.getItem('token');
const API_UPDATE = 'http://252int440701.ap-1.evennode.com/252INT440701/users/update-profile';
const API_ME = 'http://252int440701.ap-1.evennode.com/252INT440701/users/me';

// 1. Tải thông tin cá nhân
async function fetchUserProfile() {
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await fetch(API_ME, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const user = await response.json();
            // Đổ dữ liệu hiển thị
            document.getElementById('email-display').innerText = user.email;
            document.getElementById('nav-fullname').innerText = user.fullname;
            document.getElementById('avatar-display').src = user.avatar || 'https://via.placeholder.com/150';

            // Đổ dữ liệu vào ô nhập
            document.getElementById('phone-input').value = user.phone || "";
            document.getElementById('avatar-input').value = user.avatar || "";
        } else {
            alert("Lỗi tải profile: Máy chủ từ chối token (Lỗi 401/403). Đang chuyển về trang chủ...");
            // Nếu token sai/hết hạn thì đẩy ra login
            localStorage.removeItem('token');
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error("Lỗi:", error);
    }
}

// 2. Cập nhật thông tin (Yêu cầu Token + 3 tham số)
async function updateProfile() {
    const email = document.getElementById('email-display').innerText;
    const phone = document.getElementById('phone-input').value;
    const avatar = document.getElementById('avatar-input').value;

    if (email === "---") return alert("Đang tải dữ liệu, vui lòng đợi!");

    try {
        const response = await fetch(API_UPDATE, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`, // Token bắt buộc
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, phone, avatar }) // Gửi đủ tham số
        });

        if (response.ok) {
            alert("✅ Cập nhật thành công!");
            fetchUserProfile(); // Cập nhật lại giao diện
        } else {
            alert("❌ Lỗi: Cập nhật thất bại. Kiểm tra lại phiên đăng nhập.");
        }
    } catch (error) {
        alert("⚠️ Không thể kết nối đến máy chủ.");
    }
}

document.addEventListener('DOMContentLoaded', fetchUserProfile);