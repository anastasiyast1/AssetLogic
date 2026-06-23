async function loadTransactions(isMine) {
    let response;

    if (isMine) {
        response =
            await fetch(
                "/transactions/myHistory", {
                credentials: "include"
            });
    } else {
        response =
            await fetch(
                "/transactions/history", {
                credentials: "include"
            });
    }
    const data = await response.json();

    const tbody = document.querySelector("#historyTable tbody");

    tbody.innerHTML = "";

    data.forEach(row => {
        tbody.innerHTML += `
            <tr>
                <td>${row.Id}</td>

                <td>${row.SenderName || ""}</td>

                <td>${row.ReceiverName || ""}</td>

                <td>${row.Part_Number}</td>

                <td>${row.Serial_Number || ""}</td>

                <td>${row.Quantity}</td>

                <td>${row.Type}</td>

                <td>
                    ${new Date(row.Created_At).toLocaleString(
                        "uk-UA",
                        { timeZone: "Europe/Kyiv" }   
                    )}
                </td>

                
                <td><button onclick="showDescription(${row.Id}, '${row.Description}')">Опис</button></td>
            </tr>
        `;
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadTransactions(false);
});
