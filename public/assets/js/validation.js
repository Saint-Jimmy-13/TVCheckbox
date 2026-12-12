function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) {
        return;
    }
    input.type = input.type === "password" ? "text" : "password";
}

function registrationForm() {
    const form = document.signinform;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const usernameRegex = /^[a-zA-Z0-9_.-]{3,50}$/;

    if (!emailRegex.test(form.email.value.trim())) {
        alert("Please enter a valid email address.");
        return false;
    }
    if (!usernameRegex.test(form.username.value.trim())) {
        alert("Username must be 3-50 characters (letters, numbers, ., _, -).");
        return false;
    }
    if (form.password.value.length < 6) {
        alert("Password must be at least 6 characters long.");
        return false;
    }
    if (!/[0-9]/.test(form.password.value)) {
        alert("Password must contain at least one number (0-9).");
        return false;
    }
    if (!/[a-z]/.test(form.password.value)) {
        alert("Password must contain at least one lowercase letter.");
        return false;
    }
    if (!/[A-Z]/.test(form.password.value)) {
        alert("Password must contain at least one uppercase letter.");
        return false;
    }
    if (form.password.value !== form.password2.value) {
        alert("The two passwords do not match.");
        return false;
    }
    return true;
}

function logForm() {
    const form = document.loginform;
    if (!form.username.value.trim()) {
        alert("Please enter your username.");
        return false;
    }
    if (!form.password.value) {
        alert("Please enter your password.");
        return false;
    }
    return true;
}
