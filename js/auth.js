document.addEventListener('DOMContentLoaded', () => {
    console.log("Script Linked Successfully");

    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    // 1. Logic for Login Page
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            alert("Logging in..."); // If you don't see this, the button ID is wrong
            handleAuth(e, 'login');
        });
    }

    // 2. Logic for Signup Page
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            alert("Creating account..."); 
            handleAuth(e, 'register');
        });
    }

    // 3. Logic for Protected Pages (Dashboard, etc.)
    if (document.getElementById('display-email')) {
        checkLoginStatus();
    }
});

async function handleAuth(e, action) {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const nameField = document.getElementById('fullname');
    const name = nameField ? nameField.value : "";

    try {
        const response = await fetch('auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, email, password, name })
        });

        const result = await response.json();

        if (result.status === 'success') {
            if (action === 'login') {
                window.location.href = 'dashboard.html'; // Goes to your dashboard
            } else {
                alert("Signup successful! Please sign in.");
                window.location.href = 'login.html';
            }
        } else {
            alert("Error from Database: " + result.message);
        }
    } catch (error) {
        alert("System Error: Can't connect to server. Is XAMPP running?");
        console.error(error);
    }
}

async function checkLoginStatus() {
    try {
        const response = await fetch('session_info.php');
        const data = await response.json();
        if (data.logged_in) {
            document.getElementById('display-email').innerText = data.email;
            document.getElementById('display-name').innerText = data.name;
        } else {
            window.location.href = 'login.html';
        }
    } catch (err) {
        console.log("Not logged in");
    }
}

// Put this inside your DOMContentLoaded listener in auth.js
const togglePassword = document.querySelector('#togglePassword');
const password = document.querySelector('#password');

if (togglePassword) {
    togglePassword.addEventListener('click', function() {
        // 1. Toggle the type attribute
        const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
        password.setAttribute('type', type);

        // 2. Toggle the icon (eye vs eye-slash)
        this.classList.toggle('fa-eye');
        this.classList.toggle('fa-eye-slash');
        
        // Optional: add a little bounce effect
        this.style.transform = 'translateY(-50%) scale(1.2)';
        setTimeout(() => {
            this.style.transform = 'translateY(-50%) scale(1)';
        }, 100);
    });
}