async function loadMessages() {
    console.log("starting message load, fetching from API...");
    const response =
        await fetch(
            "/transactions/messageHistory", {
            credentials: "include"
        });
    const data = await response.json();
    console.log("response recieved and parsed! Building table...");
    console.log(data);
    const tbody = document.querySelector("#historyTable tbody");
    console.log("table component found...");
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
                    ${new Date(
            row.Created_At
        ).toLocaleString()}
                </td>

                <td><button onclick="showDescription(${row.Id}, '${row.Description}')">Опис</button></td>
            </tr>
        `;
    });
    console.log("table finished!");
}

document.addEventListener("DOMContentLoaded", () => {
    loadMessages();
});