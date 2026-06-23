/*document.getElementById("userSearch").addEventListener("input", async (e) => {

    const q = e.target.value;

    const res = await fetch(`/auth/search?q=${q}`, {
        credentials: "include"
    });

    const users = await res.json();

    const box = document.getElementById("userResults");
    box.innerHTML = "";

    users.forEach(u => {

        const div = document.createElement("div");
        div.textContent = u.login;

        div.onclick = () => {
            document.getElementById("userSearch").value = u.login;
            document.getElementById("userId").value = u.id;
            box.innerHTML = "";
        };

        box.appendChild(div);
    });

});

function initPartSearch(container) {

    const searchInput =
        container.querySelector(".part-search");

    const box =
        container.querySelector(".search-res-parts");

    const hiddenId =
        container.querySelector(".part-id");

    searchInput.addEventListener(
        "input",
        async () => {

            const query =
                searchInput.value;

            const res = await fetch(`/parts/search?q=${query}`, {
                credentials: "include"
            });

            const parts = await res.json();

            box.innerHTML = "";

            parts.forEach(p => {

                const div = document.createElement("div");
                div.textContent = `${p.Part_Number} - ${p.Name}`;

                div.onclick = () => {
                    searchInput.value = div.textContent;
                    hiddenId.value = p.id;
                    box.innerHTML = "";
                };

                box.appendChild(div);
            });
        }
    );

}
document
    .querySelectorAll(".form-container")
    .forEach(initPartSearch);
*/

function initUserSearch(container) {

    const searchInput =
        container.querySelector(".user-search");

    if (!searchInput) return;

    const resultsBox =
        container.querySelector(".user-results");

    const hiddenId =
        container.querySelector(".user-id");

    searchInput.addEventListener(
        "input",
        async () => {

            const query =
                searchInput.value.trim();

            if (query.length < 2) {

                resultsBox.innerHTML = "";
                return;

            }

            const response =
                await fetch(
                    `/auth/search?q=${encodeURIComponent(query)}`,
                    {
                        credentials: "include"
                    }
                );

            const users = await response.json();

            resultsBox.innerHTML = "";

            users.forEach(user => {
                const div =
                    document.createElement("div");

                div.textContent =
                    user.Name;

                div.onclick = () => {

                    searchInput.value =
                        user.Name;

                    hiddenId.value =
                        user.Id;

                    resultsBox.innerHTML =
                        "";
                };
                resultsBox.appendChild(div);
            });
        }
    );
}

function initPartSearch(container) {

    const searchInput =
        container.querySelector(".part-search");

    if (!searchInput) return;

    const resultsBox =
        container.querySelector(".part-results");

    const hiddenId =
        container.querySelector(".part-id");

    searchInput.addEventListener(
        "input",
        async () => {

            const query =
                searchInput.value.trim();

            if (query.length < 2) {

                resultsBox.innerHTML = "";
                return;

            }

            const response =
                await fetch(
                    `/parts/search?q=${encodeURIComponent(query)}`,
                    {
                        credentials: "include"
                    }
                );

            const parts =await response.json();

            resultsBox.innerHTML = "";

            parts.forEach(part => {

                const div =
                    document.createElement("div");

                div.textContent =
                    `${part.Part_Number} - ${part.Name}`;

                div.onclick = () => {

                    searchInput.value = div.textContent;

                    hiddenId.value = part.Id;

                    resultsBox.innerHTML = "";

                };

                resultsBox.appendChild(div);

            });

        }
    );

}

function initOwnershipSearch(container) {

    const searchInput =
        container.querySelector(
            ".ownership-search"
        );

    if (!searchInput) return;

    const resultsBox =
        container.querySelector(
            ".ownership-results"
        );

    const hiddenId =
        container.querySelector(
            ".ownership-id"
        );

    searchInput.addEventListener(
        "input",
        async () => {

            const query = searchInput.value.trim();

            if (query.length < 2) {
                resultsBox.innerHTML = "";
                return;
            }

            const response =
                await fetch(
                    `/inventory/search?q=${encodeURIComponent(query)}`,
                    {
                        credentials: "include"
                    }
                );

            const ownerships = await response.json();

            resultsBox.innerHTML = "";

            ownerships.forEach(item => {

                const div = document.createElement("div");

                div.textContent =
                    `${item.Part_Number} | ${item.Name} | Qty: ${item.Quantity}| SN: ${item.Serial_Number || "-"}`;

                div.onclick = () => {
                    searchInput.value = div.textContent;

                    hiddenId.value = item.Id;
                    
                    resultsBox.innerHTML = "";
                };
                resultsBox.appendChild(div);
            });
        }
    );
}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        document
            .querySelectorAll(
                ".form-container"
            )
            .forEach(container => {

                initUserSearch(
                    container
                );

                initPartSearch(
                    container
                );

                initOwnershipSearch(
                    container
                );

            });

    }
);