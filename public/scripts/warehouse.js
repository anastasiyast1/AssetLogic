document.addEventListener("DOMContentLoaded", async (e) => {
    loadWarehouses();
});
document.getElementById("createWarehouse")
    .addEventListener("click", async (e) => {
        e.preventDefault();
        const data = {
            userId: document.querySelector(".user-id").value,
            name: document.getElementById("warehouseName").value,
        };

        const response = await fetch("/warehouse/create", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        alert(result.message);
        loadWarehouses();
    });

async function loadWarehouses() {
    const response = await fetch("/warehouse/", {
        credentials: "include"
    });

    const warehouses = await response.json();

    const tbody = document.querySelector("#warehouseTable tbody");

    tbody.innerHTML = "";

    warehouses.forEach(warehouse => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${warehouse.Id}</td>
            <td>${warehouse.UserName}</td>
            <td>${warehouse.Name}</td>
            <td>${warehouse.Adress}</td>
            <td class="admin-only">
                <button onclick="editWarehouse(${warehouse.Id})">
                    Редагувати
                </button>

                <button onclick="deleteWarehouse(${warehouse.Id})">
                    Видалити
                </button>
            </td>
        `;

        tbody.appendChild(row);
    });
    checkAuth();
}

async function editWarehouse(id) {
    const userId = prompt("Id завідувача складу");

    const name = prompt("Назва");

    await fetch(
        `/warehouse/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type":
                    "application/json"
            },

            credentials: "include",

            body: JSON.stringify({ userId, name })
        }
    );
    loadWarehouses();
}

async function deleteWarehouse(id) {
    if (!confirm("Видалити склад?")) {
        return;
    }
    await fetch(
        `/warehouse/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );
    loadWarehouses();
}

