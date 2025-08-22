const logLogin = document.getElementById('log-login');
const loading = document.getElementById('loading'); // Ensure loading element is properly initialized

// Universal utility to handle loading state
const handleLoading = (loadingElement, isLoading) => {
    loadingElement.style.display = isLoading ? 'inline-block' : 'none';
};

// Universal utility to handle logging messages
const logMessage = (logElement, message, type = 'info') => {
    logElement.textContent = message;
    logElement.style.color = {
        success: 'yellowgreen',
        error: 'red',
        info: 'black',
    }[type] || 'black'; // Fallback to black if type is unknown
};

// Utility to sanitize inputs
const sanitizeInput = (input) => {
    const element = document.createElement('div');
    element.textContent = input;
    return element.innerHTML
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

// Utility to validate inputs against a stricter pattern
const validateInput = (input) => {
    const validPattern = /^[a-zA-Z0-9@_.-]+$/; // Only allow alphanumeric, '@', '_', '.', and '-'
    return validPattern.test(input);
};

const loginButton = document.getElementById('login-button');
const userIdField = document.getElementById('login-uid');
const passwordField = document.getElementById('login-password');

loginButton.addEventListener('click', async (event) => {
    event.preventDefault();

    // Start loading
    handleLoading(loading, true);
    logMessage(logLogin, ''); // Clear any existing messages

    // Validate inputs
    const userId = userIdField.value.trim();
    const password = passwordField.value.trim();

    if (!userId || !password) {
        logMessage(logLogin, 'Both fields are required.', 'error');
        handleLoading(loading, false);
        return;
    }

    if (!validateInput(userId) || !validateInput(password)) {
        logMessage(logLogin, 'Invalid characters detected in input.', 'error');
        handleLoading(loading, false);
        return;
    }

    // Sanitize inputs
    const sanitizedUserId = sanitizeInput(userId);
    const sanitizedPassword = sanitizeInput(password);

    const data = {
        id: sanitizedUserId,
        password: sanitizedPassword,
    };

    try {
        const response = await fetch('/auth', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (response.ok) {
            logMessage(logLogin, 'Auth successful!', 'success'); // Success message in green
            setTimeout(() => {
                window.location.href = '/';
            }, 600);
        } else {
            logMessage(logLogin, result.message || 'Auth failed. Please try again.', 'error'); // Error message in red
        }
    } catch (error) {
        logMessage(logLogin, 'An error occurred. Please try again later.', 'error');
    } finally {
        // Stop loading
        handleLoading(loading, false);
    }
});