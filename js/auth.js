// ─────────────────────────────────────────────
//  HELPER: Render user info into the navbar
// ─────────────────────────────────────────────
function renderUserToNavbar(user) {
  const nameEl = document.getElementById("nav-fullname");
  const avatarEl = document.getElementById("nav-avatar");
  const initialsEl = document.getElementById("nav-initials");

  if (!user) return;

  const displayName = user.fullname || user.name || "Người dùng";

  // ── Name ──────────────────────────────────
  if (nameEl) nameEl.innerText = displayName;

  // ── Avatar or Initials ────────────────────
  const savedAvatar = localStorage.getItem("userAvatar") || user.avatar || "";
  const hasAvatar =
    savedAvatar && savedAvatar.trim() !== "" && savedAvatar !== "x";

  if (avatarEl) {
    if (hasAvatar) {
      avatarEl.src = savedAvatar;
      avatarEl.style.display = "inline-block";
      if (initialsEl) initialsEl.style.display = "none";
    } else {
      avatarEl.style.display = "none";
      if (initialsEl) {
        const parts = displayName.trim().split(" ");
        const initials =
          parts.length >= 2
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : displayName.substring(0, 2).toUpperCase();
        initialsEl.innerText = initials;
        initialsEl.style.display = "flex";
      }
    }
  }
}

// ─────────────────────────────────────────────
//  Fetch from API → update localStorage → re-render
// ─────────────────────────────────────────────
async function loadNavbarUserInfo(token) {
  // 1. Render from cache first (instant, no flicker)
  const cached = localStorage.getItem("currentUser");
  if (cached) {
    try {
      renderUserToNavbar(JSON.parse(cached));
    } catch (e) {}
  }

  // 2. Fetch fresh data from API
  try {
    const response = await fetch(
      "http://252int440701.ap-1.evennode.com/252INT440701/users/me",
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    if (response.ok) {
      const result = await response.json();
      const user = result.data || result;

      // Merge with any locally-saved overrides (name, avatar)
      const localUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
      const merged = Object.assign({}, user, {
        fullname: localUser.fullname || user.fullname || user.name,
        avatar: localStorage.getItem("userAvatar") || user.avatar || "",
      });

      localStorage.setItem("currentUser", JSON.stringify(merged));
      renderUserToNavbar(merged);
    }
  } catch (e) {
    /* silently ignore network errors */
  }
}

// ─────────────────────────────────────────────
//  DOMContentLoaded – Auth guard + render
// ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");
  const path = window.location.pathname;
  const isLoginPage =
    path.includes("index.html") || path === "/" || path.endsWith("/");

  if (!token && !isLoginPage) {
    window.location.href = "index.html";
  } else if (token && isLoginPage) {
    window.location.href = "products.html";
  } else if (token && !isLoginPage) {
    loadNavbarUserInfo(token);
  }
});

// ─────────────────────────────────────────────
//  Logout – clear ALL user data
// ─────────────────────────────────────────────
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("userAvatar");
  window.location.href = "index.html";
}

// ─────────────────────────────────────────────
//  Login
// ─────────────────────────────────────────────
async function login() {
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;

  if (!user || !pass) {
    alert("Vui lòng nhập đủ tài khoản và mật khẩu!");
    return;
  }

  try {
    const response = await fetch(
      "http://252int440701.ap-1.evennode.com/252INT440701/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass }),
      },
    );

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("token", data.token);
      // Clear stale user cache on new login
      localStorage.removeItem("currentUser");
      localStorage.removeItem("userAvatar");
      window.location.href = "products.html";
    } else {
      alert("Lỗi: " + (data.message || "Tài khoản hoặc mật khẩu không đúng!"));
    }
  } catch (error) {
    console.error("Lỗi kết nối:", error);
    alert("Không thể kết nối đến máy chủ!");
  }
}
