// Завантаження списку номенклатури
async function loadParts(query = "") {
    let url = "/parts";

    if (query.trim() !== "") {
        url += `/search?q=${encodeURIComponent(query)}`;
    } else {
        url += `/get`;
    }
    const response = await fetch(url, {
        credentials: "include"
    });

    const parts = await response.json();

    const tbody = document.querySelector("#partsTable tbody");

    const me = CURRENT_USER.user;

    const isAdmin = me.type === "Administrator";

    tbody.innerHTML = "";

    parts.forEach(part => {

        let actions = "";

        if (isAdmin) {

            actions = `
                <td class="admin-only">    
                    <button onclick="editPart(${part.Id})">
                        Редагувати
                    </button>

                    <button onclick="deletePart(${part.Id})">
                        Видалити
                    </button>
                </td>
            `;
        }

        const row = document.createElement("tr");
        let hasSN;
        if (part.Must_Have_SN) {
            hasSN = "Так";
        } else {
            hasSN = "Ні"
        }

        row.innerHTML = `
            <td>${part.Id}</td>
            <td>${part.Part_Number}</td>
            <td>${part.Name}</td>
            <td>${part.Must_have_SN ? "Так" : "Ні"}</td>
            ${actions}
        `;

        tbody.appendChild(row);
    });
}

async function editPart(id) {
    const partNumber = prompt("Артикульний номер");

    const name = prompt("Назва");

    await fetch(
        `/parts/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type":
                    "application/json"
            },

            credentials: "include",

            body: JSON.stringify({ partNumber, name })
        }
    );
    loadParts();
}

async function deletePart(id) {
    if (!confirm("Видалити номенклатуру?")) {
        return;
    }
    await fetch(
        `/parts/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );
    loadParts();
}

async function search() {
    const query = document.querySelector(".part-search").value;
    loadParts(query);
}

document.addEventListener("DOMContentLoaded", () => {
    loadParts();
});

// Адміністративна функція створення одиниці номенклатури
document
    .getElementById("partForm")
    .addEventListener("submit", async (e) => {

        e.preventDefault();

        const data = {
            partNumber: document.getElementById("partNumber").value,
            name: document.getElementById("name").value,
            mustHaveSN: document.getElementById("hasSN").checked
        };

        const response = await fetch("/parts/create", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        alert(result.message);
        loadParts();
    });