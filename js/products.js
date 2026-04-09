// js/products.js
document.addEventListener('DOMContentLoaded', async () => {
  const productContainer = document.getElementById('product-list');
  const loading = document.getElementById('loading');
  const token = localStorage.getItem('token'); // Lấy Token để xác thực [cite: 30]

  // 1. Hiển thị hiệu ứng Loading 
  if (loading) loading.style.display = 'block';
  productContainer.innerHTML = '';

  try {
      // 2. Gọi API lấy danh sách sản phẩm [cite: 30]
      const response = await fetch('http://252int440701.ap-1.evennode.com/252INT440701/products', {
          method: 'GET',
          headers: {
              'Authorization': `Bearer ${token}`, // Yêu cầu Token trong Header [cite: 30]
              'Content-Type': 'application/json'
          }
      });

      const products = await response.json();

      if (response.ok) {
          // 3. Hiển thị dữ liệu dưới dạng lưới 
          products.forEach(item => {
              const productHtml = `
                  <div class="product-item">
                      <img src="${item.image}" alt="${item.name}" style="width:100%; height:auto;">
                      <h3>${item.name}</h3>
                      <p>Giá: ${item.price.toLocaleString()} VNĐ</p>
                      <a href="product-details.html?id=${item.id}" class="btn-detail">Xem chi tiết</a>
                  </div>
              `;
              productContainer.innerHTML += productHtml;
          });
      } else {
          productContainer.innerHTML = '<p>Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.</p>';
      }
  } catch (error) {
      console.error('Lỗi kết nối API:', error);
      productContainer.innerHTML = '<p>Lỗi kết nối hệ thống!</p>';
  } finally {
      // 4. Ẩn hiệu ứng Loading sau khi hoàn tất 
      if (loading) loading.style.display = 'none';
  }
});