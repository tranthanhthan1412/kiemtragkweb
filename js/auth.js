// js/auth.js
document.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem('token');
    const path = window.location.pathname;
    const isLoginPage = path.includes('index.html') || path === '/' || path.endsWith('/');

    // Nếu chưa đăng nhập mà vào trang khác login -> Đẩy ra login
    if (!token && !isLoginPage) {
        window.location.href = 'index.html';
    }
    // Nếu đã đăng nhập mà vào login -> Vào products
    else if (token && isLoginPage) {
        window.location.href = 'products.html';
    }
});

// Hàm Đăng xuất
function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// HÀM ĐĂNG NHẬP CHÍNH (Cần kiểm tra kỹ tên biến)
async function login() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (!user || !pass) {
        alert("Vui lòng nhập đủ tài khoản và mật khẩu!");
        return;
    }

    try {
        const response = await fetch('http://252int440701.ap-1.evennode.com/252INT440701/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username: user, password: pass })
        });

        const data = await response.json();

        if (response.ok) {
            // Lưu token vào localStorage
            localStorage.setItem('token', data.token);
            alert("Đăng nhập thành công!");
            window.location.href = 'products.html';
        } else {
            alert("Lỗi: " + (data.message || "Tài khoản hoặc mật khẩu không đúng!"));
        }
    } catch (error) {
        console.error("Lỗi kết nối:", error);
        alert("Không thể kết nối đến máy chủ!");
    }
}