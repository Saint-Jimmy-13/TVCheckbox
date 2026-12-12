document.addEventListener("DOMContentLoaded", () => {
    const signupBtn = document.getElementById("btn-signup");
    const loginBtn = document.getElementById("btn-login");

    if (signupBtn) {
        signupBtn.addEventListener("click", () => {
            window.location.href = "/auth/signup.html";
        });
    }

    if (loginBtn) {
        loginBtn.addEventListener("click", () => {
            window.location.href = "/auth/login.html";
        });
    }
});
