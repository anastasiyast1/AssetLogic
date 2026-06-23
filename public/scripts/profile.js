async function loadProfile() {

    const res = await fetch("/auth/getProfile", {
        credentials: "include"
    });

    const data = await res.json();

    document.getElementById("name").value = data.Name || "";
    document.getElementById("phone").value = data.Phone || "";
    document.getElementById("email").value = data.Email || "";
    document.getElementById("address").value = data.Adress || "";
}

async function saveProfile() {

    const data = {
        name: document.getElementById("name").value,
        phone: document.getElementById("phone").value,
        email: document.getElementById("email").value,
        address: document.getElementById("address").value
    };
    const res = await fetch("/auth/profile", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data)
    });

    const result = await res.json();

    if (!res.ok) {
        alert(result.message || "Помилка");
        return;
    }

    alert("Профіль збережено");
    loadAllProfiles();
}

async function loadAllProfiles() {

    const response = await fetch("/auth/allProfiles", {
        credentials: "include"
    });

    const profiles = await response.json();

    const tbody = document.querySelector("#profilesTable tbody");

    tbody.innerHTML = "";

    profiles.forEach(profile => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${profile.Id}</td>
            <td>${profile.Name ?? "-"}</td>
            <td>${profile.Phone ?? "-"}</td>
            <td>${profile.Email ?? "-"}</td>
            <td>${profile.Adress ?? "-"}</td>
        `;

        tbody.appendChild(row);
    });
    checkAuth();
}
document.addEventListener("DOMContentLoaded", () => {
    loadAllProfiles();
    loadProfile();
});
document
    .getElementById("saveProfileBtn")
    .addEventListener("click", saveProfile);
