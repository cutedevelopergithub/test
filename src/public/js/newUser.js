// Utility function to allow only numeric and decimal values
function validateNumericInput(input) {
    input.value = input.value.replace(/[^0-9.]/g, ''); // Remove non-numeric characters except '.'
    if ((input.value.match(/\./g) || []).length > 1) {
        input.value = input.value.substring(0, input.value.lastIndexOf('.')); // Ensure only one decimal point
    }
}

// Universal utility to handle logging messages
const logMessage = (logElement, message, type = 'info') => {
    logElement.textContent = message;
    logElement.style.color = type === 'success' ? 'green' : type === 'error' ? 'red' : 'black';
};

async function handleAddUser(event) {
    event.preventDefault();

    const submitButton = document.getElementById("submit-button");
    submitButton.disabled = true; // Disable the button on submission

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value;
    let price = parseFloat(document.getElementById("price").value) || 0;
    const slug = document.getElementById("slug").value.trim();
    const assignedLink = document.getElementById("assignedLink").value.trim();
    const offer = document.getElementById("offer").value.trim();

    const logLogin = document.getElementById("log-user");
    const requiredFields = { name, email, password, role, slug, assignedLink };
    
    for (const [key, value] of Object.entries(requiredFields)) {
        if (!value) {
            logMessage(logLogin, `${key.charAt(0).toUpperCase() + key.slice(1)} is required.`, 'error');
            submitButton.disabled = false;
            return;
        }
    }

    if (!/^[a-zA-Z\s]+$/.test(name)) {
        logMessage(logLogin, "Name must only contain alphabets and spaces.", 'error');
        submitButton.disabled = false;
        return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
        logMessage(logLogin, "Please provide a valid email address.", 'error');
        submitButton.disabled = false;
        return;
    }

    if (password.length < 8) {
        logMessage(logLogin, "Password must be at least 8 characters long.", 'error');
        submitButton.disabled = false;
        return;
    }

    if (!['user', 'admin' , 'partner'].includes(role)) {
        logMessage(logLogin, "Invalid role selected.", 'error');
        submitButton.disabled = false;
        return;
    }

    if (price < 0 || price >= 0.13) {  // Check if price is less than $0.13
        logMessage(logLogin, "Price must be a positive number less than $0.13.", 'error');
        submitButton.disabled = false;
        return;
    }

    if (!/^https?:\/\//.test(assignedLink)) {
        logMessage(logLogin, "Please provide a valid URL.", 'error');
        submitButton.disabled = false;
        return;
    }

    price = Number(price);

    const formData = {
        name,
        email,
        password,
        role,
        price,
        slug,
        assignedLink,
        offer
    };

    try {
        const response = await fetch('/add-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            logMessage(logLogin, data.message || "User added successfully!", 'success');
        } else {
            logMessage(logLogin, data.message || "Failed to add user.", 'error');
        }
    } catch (error) {
        logMessage(logLogin, "An error occurred: " + error.message, 'error');
    } finally {
        submitButton.disabled = false;
    }
}