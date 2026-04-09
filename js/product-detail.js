async function loadDetail() {
    const id = localStorage.getItem("productId");
  
    const res = await instance.post("/products/detail", { id });
  
    document.getElementById("name").innerText = res.data.name;
    document.getElementById("price").innerText = res.data.price;
    document.getElementById("desc").innerText = res.data.description;
  }
  
  loadDetail();