document.addEventListener("DOMContentLoaded", () => {
    const sendOtpButton = document.querySelector("#fp .input-box button");
    const submitButton = document.querySelector("#forgot-pass-btn");
    const emailOrNumberInput = document.querySelector("#fp-id");
    const otpInput = document.querySelector("#otp");
    const newPasswordInput = document.querySelector("#fp input[type='password']");
    const confirmPasswordInput = document.querySelector("#fp input[placeholder='Confirm Password']");
    const logForgotSpan = document.querySelector("#log-forgot");

    let otpSent = false;

    // Utility function to display messages
    const displayMessage = (message, isSuccess = false) => {
        logForgotSpan.textContent = message;
        logForgotSpan.style.color = isSuccess ? "green" : "red";
    };

    // Utility function to show loading state
    const setLoadingState = (button, isLoading) => {
        if (isLoading) {
            button.disabled = true;
            button.textContent = "Loading...";
        } else {
            button.disabled = false;
            button.textContent = button.dataset.originalText;
        }
    };

    // Function to sanitize input
    const sanitizeInput = (value) => {
        const div = document.createElement("div");
        div.textContent = value;
        return div.innerHTML;
    };

    // Function to validate form
    const validateForm = () => {
        const emailOrNumber = emailOrNumberInput.value.trim();
        const otp = otpInput.value.trim();
        const newPassword = newPasswordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        const isEmailOrNumberFilled = emailOrNumber !== "";
        const isOtpFilled = otp !== "";
        const isNewPasswordFilled = newPassword !== "";
        const isConfirmPasswordFilled = confirmPassword !== "";
        const isPasswordMatched = newPassword === confirmPassword;

        // Disable submit button if any field is empty or passwords don't match
        const isValid = otpSent && isEmailOrNumberFilled && isOtpFilled && isNewPasswordFilled && isConfirmPasswordFilled && isPasswordMatched;
        submitButton.disabled = !isValid;

        if (!isEmailOrNumberFilled) {
            displayMessage("Email or number cannot be empty.");
        } else if (otpSent && !isOtpFilled) {
            displayMessage("OTP cannot be empty.");
        } else if (otpSent && (!isNewPasswordFilled || !isConfirmPasswordFilled)) {
            displayMessage("Password fields cannot be empty.");
        } else if (otpSent && !isPasswordMatched) {
            displayMessage("Passwords do not match.");
        } else {
            logForgotSpan.innerHTML = ""; // Clear error message if valid
        }
    };

    // Store original button text
    [sendOtpButton, submitButton].forEach(button => {
        button.dataset.originalText = button.textContent;
    });

    // Live check for confirm password
    confirmPasswordInput.addEventListener("input", () => {
        confirmPasswordInput.value = sanitizeInput(confirmPasswordInput.value);
        confirmPasswordInput.style.borderBottom = confirmPasswordInput.value === newPasswordInput.value ? "2px solid green" : "2px solid red";
        validateForm();
    });

    // Validate other fields on input
    [emailOrNumberInput, otpInput, newPasswordInput, confirmPasswordInput].forEach(input => {
        input.addEventListener("input", () => {
            input.value = sanitizeInput(input.value);
            validateForm();
        });
    });

    // Send OTP button click event
    sendOtpButton.addEventListener("click", async () => {
        const emailOrNumber = sanitizeInput(emailOrNumberInput.value.trim());
        if (!emailOrNumber) {
            displayMessage("Please enter your email or number.", false);
            return;
        }

        setLoadingState(sendOtpButton, true);

        try {
            const response = await fetch("/forgotpass/send-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ emailOrNumber })
            });

            const result = await response.json();
            if (result.success) {
                displayMessage(result.message, true);
                otpSent = true;
                validateForm();
            } else {
                displayMessage(result.message || "Failed to send OTP.");
            }
        } catch (error) {
            console.error("Error sending OTP:", error);
            displayMessage("An error occurred while sending OTP. Please try again.");
        } finally {
            setLoadingState(sendOtpButton, false);
        }
    });

    // Submit button click event
    submitButton.addEventListener("click", async (event) => {
        event.preventDefault();

        const otp = sanitizeInput(otpInput.value.trim());
        const newPassword = sanitizeInput(newPasswordInput.value.trim());

        if (!otp || !newPassword) {
            displayMessage("All fields are required.");
            return;
        }

        setLoadingState(submitButton, true);

        try {
            const response = await fetch("/forgotpass", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ emailOrNumberInput, otp, newPassword })
            });

            const result = await response.json();
            if (result.success) {
                displayMessage("Password reset successfully!", true);
                setTimeout(() => window.location.href = "/login", 2000); // Redirect to login page after 2 seconds
            } else {
                displayMessage(result.message || "Failed to reset password.");
            }
        } catch (error) {
            console.error("Error resetting password:", error);
            displayMessage("An error occurred while resetting your password. Please try again.");
        } finally {
            setLoadingState(submitButton, false);
        }
    });

    // Switch to login form
    document.getElementById("login-switch").addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById("login-register").style.maxHeight = "40vh";
        document.getElementById("fp").classList.add("hide-form");
        document.getElementById("login").classList.remove("hide-form");
        document.getElementById("form-name").innerHTML = "<h1><span style='color: white;'>Login</span>/Enter</h1>";
        document.title = "Login"
    });

    // Switch to forgot password form
    document.getElementById("forgot-switch").addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById("login-register").style.maxHeight = "50vh";
        document.getElementById("login").classList.add("hide-form");
        document.getElementById("fp").classList.remove("hide-form");
        document.getElementById("form-name").innerHTML = "<h1><span style='color: white;'>Forgot</span>/Password</h1>";
        document.title = 'Forgot Password';
    });
});