const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "index.html";
}

async function loadDashboard() {
  showLoading();

  try {
    const res = await instance.get("/users/me");
    document.getElementById("welcome").innerText = `Welcome, ${res.data.email}`;
  } catch (err) {
    alert("Cannot load dashboard");
  }

  hideLoading();
}

loadDashboard();