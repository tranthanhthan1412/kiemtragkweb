// js/product-detail.js
document.addEventListener('DOMContentLoaded', async () => {
    const loading = document.getElementById('loading');
    const token = localStorage.getItem('token');

    // Lấy id sản phẩm từ URL (VD: ?id=1)
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId || productId === "undefined") {
        alert("Không tìm thấy mã sản phẩm. Quay lại trang chủ...");
        window.location.href = "products.html";
        return;
    }

    if (!token) {
        alert("Bạn cần đăng nhập để xem chi tiết sản phẩm.");
        window.location.href = "index.html";
        return;
    }

    if (loading) loading.style.display = 'block';

    try {
        const response = await fetch('http://252int440701.ap-1.evennode.com/252INT440701//products/detail', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`, // Yêu cầu Token trong Header
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: productId }) // Use string id
        });
        console.log("Requesting product detail for ID:", productId); // Debugging

        if (response.ok) {
            const resData = await response.json();
            console.log("Full API Response:", resData); // Debugging
            
            let product = resData.data || resData;
            
            // If the response is an array, take the first element
            if (Array.isArray(product)) {
                console.log("Product data is an array, taking first element.");
                product = product[0];
            }

            console.log("Parsed Product Object:", product);
            if (product) console.log("Product Keys:", Object.keys(product));

            if (!product || typeof product !== 'object') {
                alert("Không thể tìm thấy dữ liệu sản phẩm hợp lệ.");
                return;
            }

            // Hiển thị dữ liệu lên giao diện
            document.getElementById("name").innerText = product.name || product.ten || product.title || "Chưa có tên";
            
            // Safety check for price
            if (product.price !== undefined && product.price !== null) {
                document.getElementById("price").innerText = "Giá: " + product.price.toLocaleString() + " VNĐ";
            } else {
                document.getElementById("price").innerText = "Giá: Liên hệ";
            }

            document.getElementById("desc").innerText = product.description || "Chưa có mô tả";
            if (product.image) {
                document.getElementById("image").src = product.image;
            }
        } else {
            alert("Lỗi không thể tải chi tiết sản phẩm. Vui lòng kiểm tra lại quyền đăng nhập.");
        }
    } catch (error) {
        console.error("Lỗi:", error);
        alert("Lỗi kết nối máy chủ khi lấy chi tiết sản phẩm.");
    } finally {
        if (loading) loading.style.display = 'none';
    }
});