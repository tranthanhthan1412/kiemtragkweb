// js/login.js
const loginForm = document.getElementById('loginForm');
const loading = document.getElementById('loading'); // Đảm bảo trong login.html có <div id="loading"></div> 

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Lấy thông tin từ form 
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // 1. Hiển thị hiệu ứng loading khi bắt đầu gọi API 
    if (loading) loading.style.display = 'block';

    try {
        // 2. Thực hiện gọi API đăng nhập theo đặc tả 
        const response = await fetch('http://252int440701.ap-1.evennode.com/252INT440701/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        // 3. Kiểm tra trạng thái phản hồi (response.ok) 
        if (response.ok) {
            // Cố gắng tìm token ở các trường phổ biến
            const actualToken = data.token || data.accessToken || (data.data && data.data.token) || (data.data && data.data.accessToken);

            if (actualToken) {
                localStorage.setItem('token', actualToken);
            } else {
                // Nếu vẫn undefined
                localStorage.setItem('token', data.token);
            }

            alert("Đăng nhập thành công! Token: " + (actualToken ? "OK" : "MISSING"));


            // Chuyển hướng sang trang danh sách sản phẩm [cite: 2, 8]
            window.location.href = 'profile.html';
        } else {
            // Trường hợp THẤT BẠI: Hiển thị lỗi từ server trả về 
            alert("Lỗi: " + (data.message || "Tài khoản hoặc mật khẩu không đúng"));
        }
    } catch (error) {
        // Xử lý lỗi kết nối mạng hoặc lỗi server không phản hồi 
        alert("Lỗi kết nối hệ thống!");
        console.error("Login Error:", error);
    } finally {
        // 4. Luôn ẩn hiệu ứng loading sau khi hoàn tất (cả khi thành công hoặc thất bại) 
        if (loading) loading.style.display = 'none';
    }
});