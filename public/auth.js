var loginForm = document.getElementById('loginForm');
var registerForm = document.getElementById('registerForm');


// Перемикання між формами
if (new URL(location.href).searchParams.get("auth") == 0) {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
}

function changeAuth() {

    if (loginForm.classList.contains('hidden')) {

        // Показати авторизацію
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');

    } else {

        // Показати реєстрацію
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    }
}

// =======================
// РЕЄСТРАЦІЯ
// =======================

registerForm.addEventListener("submit", async function (event) {

    // Заборонити перезавантаження сторінки
    event.preventDefault();

    // Отримати дані з форми
    const login = registerForm.login.value.trim();
    const password = registerForm.password.value.trim();
    const passwordConf = registerForm.passwordConf.value.trim();
    const sysPassword = registerForm.sysPassword.value.trim();

    // Перевірка полів
    if (!login || !password || !passwordConf) {
        alert("Заповніть усі поля");
        return;
    }

    // Перевірка паролів
    if (password !== passwordConf) {
        alert("Паролі не співпадають");
        return;
    }

    try {

        // Відправка POST-запиту
        const response = await fetch("/auth/register", {

            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                login: login,
                password: password,
                sysPassword: sysPassword
            })

        });

        // Отримати відповідь сервера
        const data = await response.json();

        // Успішна реєстрація
        if (data.success) {

            alert("Реєстрація успішна");

            // Очистити форму
            registerForm.reset();

            // Переключити на логін
            changeAuth();

        } else {

            alert(data.message);
        }

    } catch (error) {

        console.error(error);

        alert("Помилка підключення до сервера");
    }

});


// =======================
// АВТОРИЗАЦІЯ
// =======================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const login = loginForm.login.value.trim();
    const password = loginForm.password.value.trim();

    if (!login || !password) {
        alert("Заповніть усі поля");
        return;
    }

    try {

        const response = await fetch("/auth/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                login: login,
                password: password
            })

        });

        const data = await response.json();

        // Успішний вхід
        if (data.success) {

            //alert("Вхід успішний");

            // Перехід на головну сторінку
            window.location.href = "main.html";

        } else {

            alert(data.message);
        }

    } catch (error) {

        console.error(error);

        alert("Помилка підключення до сервера");
    }

});