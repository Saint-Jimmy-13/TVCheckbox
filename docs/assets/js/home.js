document.addEventListener("DOMContentLoaded", () => {
    const signupBtn = document.getElementById("btn-signup");
    const loginBtn = document.getElementById("btn-login");
    const demoBtn = document.getElementById("btn-demo");

    if (signupBtn) {
        signupBtn.addEventListener("click", () => {
            window.location.href = "./auth/signup.html";
        });
    }

    if (loginBtn) {
        loginBtn.addEventListener("click", () => {
            window.location.href = "./auth/login.html";
        });
    }

    if (demoBtn) {
        demoBtn.addEventListener("click", () => {
            window.TVCheckboxDemo.loginAsDemo();
            window.location.href = "./app.html";
        });
    }
});
