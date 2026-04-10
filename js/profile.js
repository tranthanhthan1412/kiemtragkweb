// js/profile.js

const token = localStorage.getItem("token");
const API_UPDATE =
  "http://252int440701.ap-1.evennode.com/252INT440701/users/update-profile";
const API_ME = "http://252int440701.ap-1.evennode.com/252INT440701/users/me";

// ─────────────────────────────────────────────
//  Toast helper
// ─────────────────────────────────────────────
function showToast(message, type = "success") {
  const toast = document.getElementById("profile-toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = "profile-toast profile-toast--" + type + " show";
  setTimeout(() => toast.classList.remove("show"), 3500);
}

// ─────────────────────────────────────────────
//  1. Load profile
// ─────────────────────────────────────────────
async function fetchUserProfile() {
  if (!token) {
    window.location.href = "index.html";
    return;
  }

  const cached = localStorage.getItem("currentUser");
  if (cached) {
    try {
      const user = JSON.parse(cached);
      populateForm(user);
      const savedAvatar =
        localStorage.getItem("userAvatar") || user.avatar || "";
      if (savedAvatar && savedAvatar !== "x") {
        document.getElementById("avatar-display").src = savedAvatar;
        document.getElementById("avatar-input").value = savedAvatar;
      }
    } catch (e) {}
  }

  try {
    const response = await fetch(API_ME, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const result = await response.json();
      const user = result.data || result;

      // Preserve local overrides (name, avatar) over API data
      const localUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
      const merged = Object.assign({}, user, {
        fullname: localUser.fullname || user.fullname || user.name || "",
        avatar: localStorage.getItem("userAvatar") || user.avatar || "",
      });

      localStorage.setItem("currentUser", JSON.stringify(merged));
      populateForm(merged);
      renderProfileAvatar(merged.avatar);
    } else {
      showToast("Lỗi tải hồ sơ: Phiên đăng nhập hết hạn!", "error");
      setTimeout(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
        localStorage.removeItem("userAvatar");
        window.location.href = "index.html";
      }, 2000);
    }
  } catch (error) {
    console.error("Lỗi:", error);
    showToast("Không thể kết nối máy chủ, đang dùng dữ liệu cục bộ.", "error");
  }
}

function populateForm(user) {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val || "";
  };
  setVal("fullname-input", user.fullname || user.name);
  setVal("email-input", user.email);
  setVal("phone-input", user.phone);
  setVal(
    "avatar-input",
    localStorage.getItem("userAvatar") || user.avatar || "",
  );

  const nameDisplay = document.getElementById("profile-name-display");
  if (nameDisplay)
    nameDisplay.textContent = user.fullname || user.name || "Người dùng";

  const emailDisplay = document.getElementById("email-display");
  if (emailDisplay) emailDisplay.textContent = user.email || "---";
}

function renderProfileAvatar(src) {
  const img = document.getElementById("avatar-display");
  if (!img) return;
  if (src && src.trim() !== "" && src !== "x") {
    img.src = src;
  }
}

// ─────────────────────────────────────────────
//  2. Update profile
// ─────────────────────────────────────────────
async function updateProfile() {
  const loading = document.getElementById("loading");
  const saveBtn = document.getElementById("btn-save");
  if (loading) loading.style.display = "block";
  if (saveBtn) saveBtn.disabled = true;

  const fullname = document.getElementById("fullname-input").value.trim();
  const email = document.getElementById("email-input").value.trim();
  const phone = document.getElementById("phone-input").value.trim();
  const avatar = document.getElementById("avatar-input").value;

  if (!email) {
    if (loading) loading.style.display = "none";
    if (saveBtn) saveBtn.disabled = false;
    showToast("Vui lòng điền tối thiểu thông tin Email!", "error");
    return;
  }

  // ── Update localStorage immediately (optimistic) ──────────────────
  const localUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
  const updatedUser = Object.assign({}, localUser, { fullname, email, phone });
  localStorage.setItem("currentUser", JSON.stringify(updatedUser));
  if (avatar) localStorage.setItem("userAvatar", avatar);

  // Update navbar right now
  if (typeof renderUserToNavbar === "function") renderUserToNavbar(updatedUser);

  // Update displayed name on profile page
  const nameDisplay = document.getElementById("profile-name-display");
  if (nameDisplay) nameDisplay.textContent = fullname || "Người dùng";

  // ── Push to API ───────────────────────────────────────────────────
  try {
    const response = await fetch(API_UPDATE, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, phone, avatar }),
    });

    if (response.ok) {
      showToast("✅ Cập nhật thành công!", "success");
    } else {
      // API failed but local data already saved – inform user
      showToast(
        "⚠️ Lưu cục bộ thành công nhưng đồng bộ máy chủ thất bại.",
        "error",
      );
    }
  } catch (error) {
    showToast("⚠️ Không thể kết nối máy chủ. Dữ liệu đã lưu cục bộ.", "error");
  } finally {
    if (loading) loading.style.display = "none";
    if (saveBtn) saveBtn.disabled = false;
  }
}

// ─────────────────────────────────────────────
//  3. Avatar preview
// ─────────────────────────────────────────────
function previewAvatar(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const MAX = 300;
      let w = img.width,
        h = img.height;
      if (w > h) {
        if (w > MAX) {
          h = Math.round((h * MAX) / w);
          w = MAX;
        }
      } else {
        if (h > MAX) {
          w = Math.round((w * MAX) / h);
          h = MAX;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);

      const base64 = canvas.toDataURL("image/jpeg", 0.75);

      // Preview immediately
      document.getElementById("avatar-display").src = base64;
      document.getElementById("avatar-input").value = base64;

      // Update navbar avatar instantly
      const navAvatar = document.getElementById("nav-avatar");
      if (navAvatar) {
        navAvatar.src = base64;
        navAvatar.style.display = "inline-block";
      }
      const navInitials = document.getElementById("nav-initials");
      if (navInitials) navInitials.style.display = "none";

      // Persist to localStorage immediately
      localStorage.setItem("userAvatar", base64);
      const localUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
      localUser.avatar = base64;
      localStorage.setItem("currentUser", JSON.stringify(localUser));

      showToast("Ảnh đại diện đã được cập nhật!", "success");
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

document.addEventListener("DOMContentLoaded", fetchUserProfile);
