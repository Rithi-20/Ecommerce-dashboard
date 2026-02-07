console.log("auth.js loaded");
function signup() {
    const role = document.getElementById("role").value;
    if (!role) {
        alert("Please select a role");
        return;
    }
    fetch('http://localhost:5000/api/users/register', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            role: role
        })
    }).then(() => {
        alert("Registration Successful");
        window.location = "login.html";
    });
}

function login() {
    fetch('http://localhost:5000/api/users/login', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        })
    }).then(res => res.json()).then(data => {
        if (data.status === "success") {
            localStorage.setItem("username", data.name);
            localStorage.setItem("user_id", data.id);
            localStorage.setItem("token", data.token);
            window.location = "dashboard.html";
        } else {
            alert("Invalid Login");
        }
    });
}


