document.getElementById("assignBtn").addEventListener("click", async () => {

    const data = {
        userId: document.querySelector(".assign-form .user-id").value,
        partId: document.querySelector(".assign-form .part-id").value,
        quantity: document.getElementById("quantity").value,
        serialNumber: document.getElementById("serialNumber").value
    };

    const res = await fetch("/inventory/set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data)
    });

    const result = await res.json();
    alert(result.message);
    clearForm("assignForm");
    loadOwnerships();
});

async function createOrder() {

    const partId =
        document.getElementById("partId-order").value;

    const quantity =
        parseInt(
            document.getElementById("quantity-order").value
        );

    const description =
        document.getElementById("description-order").value;

    if (!partId) {

        alert("Оберіть номенклатуру");
        return;

    }

    if (!quantity || quantity <= 0) {

        alert("Вкажіть коректну кількість");
        return;

    }

    try {

        const response = await fetch(
            "/transactions/order",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    partId,
                    quantity,
                    description
                })
            }
        );

        const result =
            await response.json();
        if (!response.ok) {
            alert(
                result.message ||
                "Помилка створення замовлення"
            );
            return;
        }

        alert("Замовлення створено");
        clearForm("orderForm");
    } catch (error) {
        console.error(error);
        alert(
            "Не вдалося зв'язатися із сервером"
        );
    }
}

function showForm(formId) {

    document
        .querySelectorAll(".operation-form")
        .forEach(f => {

            f.style.display = "none";

        });

    document
        .getElementById(formId)
        .style.display = "block";
}

document.getElementById("orderTab").onclick = () => showForm("orderForm");

document.getElementById("transferTab").onclick = () => showForm("transferForm");

document.getElementById("writeOffTab").onclick = () => showForm("writeOffForm");
 
document.addEventListener("DOMContentLoaded", () => {
    loadOwnerships();
});

document
    .getElementById("transferBtn")
    .addEventListener("click", async () => {

        const data = {

            ownershipId:
                document.querySelector(".transfer-form .ownership-id").value,

            toUserId:
                document.querySelector(".transfer-form .user-id").value,

            quantity:
                parseInt(
                    document.getElementById("transferQuantity").value
                ),

            description:
                document.getElementById("transferDescription").value

        };

        const res =
            await fetch("/transactions/transfer", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(data)
            });

        const result =
            await res.json();

        if (!res.ok) {
            alert(result.message);
            return;
        }

        alert("Відправлено");
        clearForm("transferForm");
        loadOwnerships();
    });

document
    .getElementById("writeOffBtn")
    .addEventListener("click", async () => {
        const data = {
            ownershipId:
                document.querySelector(".writeoff-form .ownership-id").value,

            quantity:
                parseInt(
                    document.getElementById("writeOffQuantity").value
                ),

            description:
                document.getElementById("writeOffDescription").value
        };

        const res =
            await fetch("/transactions/writeoff", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(data)
            });

        const result =
            await res.json();

        if (!res.ok) {
            alert(result.message);
            return;
        }

        alert("Списано");
        clearForm("writeOffForm");
        loadOwnerships();
    });

async function loadOwnerships() {
    const response = await fetch(
        "/inventory/",
        {
            credentials: "include"
        }
    );

    const data = await response.json();

    const tbody = document.querySelector(
        "#ownershipTable tbody"
    );

    tbody.innerHTML = "";

    const me = CURRENT_USER.user;

    const isAdmin = me.type === "Administrator";

    data.filter(item => item.Quantity > 0)
        .forEach(item => {

        let actions = "";

        if (isAdmin) {

            actions = `
                <td>    
                    <button onclick="editOwnership(${item.Id})">
                        Редагувати
                    </button>

                    <button onclick="deleteOwnership(${item.Id})">
                        Видалити
                    </button>
                </td>
            `;
        }
        tbody.innerHTML += `
            <tr>
                <td>${item.Id}</td>

                <td>${item.UserName}</td>

                <td>${item.Part_Number}</td>

                <td>${item.PartName}</td>

                <td>${item.Quantity}</td>

                <td>
                    ${item.Serial_Number || "-"}
                </td>
                    ${actions}
            </tr>
        `;
    });
}

async function deleteOwnership(id) {
    if (!confirm("Видалити запис?")) {
        return;
    }
    await fetch(
        `/inventory/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );
    loadOwnerships();
}

async function editOwnership(id) {
    const quantity = prompt("Нова кількість");

    const serialNumber = prompt("Серійний номер");

    await fetch(
        `/inventory/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type":
                    "application/json"
            },

            credentials: "include",

            body: JSON.stringify({ quantity, serialNumber })
        }
    );
    loadOwnerships();
}

function clearForm(formId) {

    const form = document.getElementById(formId);

    form.querySelectorAll(
            "input, textarea, select"
        ).forEach(element => {
            switch (element.type) {
                case "checkbox":
                    element.checked = false;
                    break;

                case "number":
                    element.value = 1;
                    break;

                default:
                    element.value = "";
            }
        });
}

document
    .getElementById("createOrderBtn")
    .addEventListener("click", createOrder);

