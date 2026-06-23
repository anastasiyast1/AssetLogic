
checkAuth();
let CURRENT_USER = null;

// Вихід
async function logout() {
    const response = fetch("/auth/logout")
    window.location.href = "/auth.html";
}

// Перевірка авторизації
async function checkAuth() {
    const response = await fetch("/auth/me", {
        credentials: "include"
    });
    CURRENT_USER = await response.json();
    checkAdminForms(CURRENT_USER);
    if (response.status === 401) {
        window.location.href = "/auth.html";
    }
}
// Вимкнення адміністративних панелей керування для звичайних працівників
async function checkAdminForms(data) {
    try {
        if (!data.user || data.user.type !== "Administrator") {
            const adminControls = document.querySelectorAll(".admin-only");
            adminControls.forEach(element => {
                element.style.display = "none";
            });
        }
    } catch (error) {
        return
    }
}

async function showDescription(id, description) {
    alert(id + "\n==========Опис==========\n" + description);
}

// Перемикання бокової панелі
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("collapsed");
    document.getElementById("content").classList.toggle("expanded");
}
