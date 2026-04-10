// js/products.js
document.addEventListener("DOMContentLoaded", async () => {
  const productContainer = document.getElementById("product-list");
  const loading = document.getElementById("loading");
  const token = localStorage.getItem("token"); // Lấy Token để xác thực

  // 1. Hiển thị hiệu ứng Loading
  if (loading) loading.style.display = "block";
  productContainer.innerHTML = "";

  try {
    // 2. Gọi API lấy danh sách sản phẩm
    const response = await fetch(
      "http://252int440701.ap-1.evennode.com/252INT440701/products",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`, // Yêu cầu Token trong Header
          "Content-Type": "application/json",
        },
      },
    );

    const result = await response.json();
    const products = result.data || result || [];

    if (response.ok) {
      console.log("Products list:", products); // Debugging
      // 3. Hiển thị dữ liệu dưới dạng lưới
      products.forEach((item) => {
        const pid = item.id || item._id; // Fallback for _id
        const productHtml = `
                  <div class="product-item">
                      <img src="${item.image}" alt="${item.name}" style="width:100%; height:auto;">
                      <h3>${item.name}</h3>
                      <p>Giá: ${item.price ? item.price.toLocaleString() : "Liên hệ"} VNĐ</p>
                      <a href="product-details.html?id=${pid}" class="btn-detail">Xem chi tiết</a>
                  </div>
              `;
        productContainer.innerHTML += productHtml;
      });
    } else {
      productContainer.innerHTML =
        "<p>Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.</p>";
    }
  } catch (error) {
    console.error("Lỗi kết nối API:", error);
    productContainer.innerHTML = "<p>Lỗi kết nối hệ thống!</p>";
  } finally {
    // 4. Ẩn hiệu ứng Loading sau khi hoàn tất
    if (loading) loading.style.display = "none";
  }
});
