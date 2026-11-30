
const API = "https://skillbridge-ai-1-qjch.onrender.com";

// =================================
// 1. WELCOME MESSAGE
// =================================

function showMessage() {
    alert("Welcome to SkillBridge AI! Your journey starts here.");
}

// =================================
// 2. USER REGISTRATION
// =================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const userData = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        const message = document.getElementById("message");

        try {
            const response = await fetch(`${API}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();

            message.innerText =
                result.message || "Registration completed.";

            if (response.ok) {
                registerForm.reset();
            }

        } catch (error) {
            message.innerText = "Unable to connect to the server.";
        }
    });
}

// =================================
// 3. USER LOGIN
// =================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const userData = {
            email: email,
            password: password
        };

        const message = document.getElementById("message");

        try {
            const response = await fetch(`${API}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();

            if (response.ok) {

                // Save user details, role, and token
                const loggedInUser = {
                    user_id: result.user_id,
                    name: result.name,
                    email: result.email,
                    role: result.role,
                    access_token: result.access_token
                };

                sessionStorage.setItem(
                    "loggedInUser",
                    JSON.stringify(loggedInUser)
                );

                message.innerText = "Login successful! Redirecting...";

                setTimeout(function() {
                    if (result.role === "admin") {
                        window.location.href = "admin.html";
                    } else {
                        window.location.href = "dashboard.html";
                    }
                }, 1000);

            } else {
                message.innerText =
                    result.message || "Invalid email or password.";
            }

        } catch (error) {
            message.innerText = "Unable to connect to the server.";
        }
    });
}
