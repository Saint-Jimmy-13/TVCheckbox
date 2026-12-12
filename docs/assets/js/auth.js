function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
}

function showError(msg) {
    const box = document.getElementById("auth-error");
    if (!box) return;
    box.textContent = msg;
    box.classList.remove("d-none");
}

function clearError() {
    const box = document.getElementById("auth-error");
    if (box) box.classList.add("d-none");
}

document.addEventListener("DOMContentLoaded", () => {
    const toggle1 = document.getElementById("toggle-pwd");
    const toggle2 = document.getElementById("toggle-pwd2");
    if (toggle1) toggle1.addEventListener("click", () => togglePassword("pwd"));
    if (toggle2) toggle2.addEventListener("click", () => togglePassword("pwd2"));

    const quickDemoBtn = document.getElementById("quick-demo-btn");
    if (quickDemoBtn) {
        quickDemoBtn.addEventListener("click", () => {
            window.TVCheckboxDemo.loginAsDemo();
            window.location.href = "../app.html";
        });
    }

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();
            clearError();
            const username = loginForm.username.value.trim();
            const password = loginForm.password.value;
            if (!username || !password) {
                showError("Please enter both your username and password.");
                return;
            }
            const res = window.TVCheckboxDemo.login(username, password);
            if (!res.ok) {
                showError(res.error);
                return;
            }
            window.location.href = "../app.html";
        });
    }

    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
        signupForm.addEventListener("submit", (event) => {
            event.preventDefault();
            clearError();

            const fullName = signupForm["nome-cognome"].value.trim();
            const email = signupForm.email.value.trim();
            const username = signupForm.username.value.trim();
            const password = signupForm.password.value;
            const password2 = signupForm.password2.value;

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
                showError("Please enter a valid email address.");
                return;
            }
            if (!/^[a-zA-Z0-9_.-]{3,50}$/.test(username)) {
                showError("Username must be 3-50 characters (letters, numbers, ., _, -).");
                return;
            }
            if (password.length < 6 || !/[0-9]/.test(password) || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
                showError("Password must be at least 6 characters and include uppercase, lowercase, and a number.");
                return;
            }
            if (password !== password2) {
                showError("The two passwords do not match.");
                return;
            }

            const res = window.TVCheckboxDemo.signup({ fullName, email, username, password });
            if (!res.ok) {
                showError(res.error);
                return;
            }
            window.location.href = "../app.html";
        });
    }
});
