// Universal utility to handle loading state
const handleLoading = (loadingElement, isLoading) => {
    loadingElement.style.display = isLoading ? 'inline-block' : 'none';
};

// Universal utility to handle logging messages
const logMessage = (logElement, message, type = 'info') => {
    logElement.textContent = message;
    logElement.style.color = {
        success: 'green',
        error: 'red',
        info: 'black',
    }[type] || 'black'; // Fallback to black if type is unknown
};

// Disable button during processing
const disableButton = (button) => {
    button.disabled = true;
};

// Enable button after processing
const enableButton = (button) => {
    button.disabled = false;
};

document.addEventListener('DOMContentLoaded', async function () {
    // User Details Form
    const userDetailsForm = document.getElementById('user-details-form');
    const updateButton = document.getElementById('update-button');
    const updateLoad = updateButton.querySelector('#loading');
    console.log(updateLoad)

    // Change Password Form
    const changePasswordForm = document.getElementById('change-password-form');
    const changePasswordButton = changePasswordForm.querySelector('button[type="submit"]');
    const changePasswordLoad = changePasswordButton.querySelector('#loading');

    // Profile Image Upload Form
    const profileImgForm = document.getElementById('profile-img-form');
    const uploadButton = document.getElementById('upload-button');
    const uploadLoad = uploadButton.querySelector('#loading');

    // Initial Original Values for User Details Form
    const inputs = userDetailsForm.querySelectorAll('input:not([readonly])');
    inputs.forEach(input => {
        input.dataset.original = input.value;
    });

    // Check Form Changes for User Details Form
    userDetailsForm.addEventListener('input', function () {
        let isChanged = false;
        inputs.forEach(input => {
            if (input.value !== input.dataset.original) {
                isChanged = true;
            }
        });
        updateButton.disabled = !isChanged; // Enable button if changes are detected
    });

    // Submit User Details Form
    userDetailsForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        disableButton(updateButton);
        handleLoading(updateLoad, true);

        const formData = {
            name: userDetailsForm['user-name'].value,
            number: userDetailsForm['user-number'].value,
            email: userDetailsForm['user-email'].value,
        };

        try {
            const response = await fetch('/me', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const result = await response.json();
            logMessage(document.getElementById('user-response-message'), result.message, result.success ? 'success' : 'error');

            if (result.success) {
                // Update original values after successful submission
                inputs.forEach(input => {
                    input.dataset.original = input.value;
                });
                updateButton.disabled = true; // Disable the button after successful update
            }
        } catch (error) {
            logMessage(document.getElementById('user-response-message'), 'An error occurred. Please try again.', 'error');
        } finally {
            enableButton(updateButton);
            handleLoading(updateLoad, false);
        }
    });

    // Submit Change Password Form
    changePasswordForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        disableButton(changePasswordButton);
        handleLoading(changePasswordLoad, true);

        const formData = {
            currentPassword: changePasswordForm['current-password'].value,
            newPassword: changePasswordForm['new-password'].value,
            confirmPassword: changePasswordForm['confirm-password'].value,
        };

        try {
            const response = await fetch('/me/change-pass', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const result = await response.json();
            logMessage(document.getElementById('password-response-message'), result.message, result.success ? 'success' : 'error');
        } catch (error) {
            logMessage(document.getElementById('password-response-message'), 'An error occurred. Please try again.', 'error');
        } finally {
            enableButton(changePasswordButton);
            handleLoading(changePasswordLoad, false);
        }
    });

    // Submit Profile Image Upload Form
    profileImgForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        disableButton(uploadButton);
        handleLoading(uploadLoad, true);

        const fileInput = profileImgForm['fileToUpload'];
        const file = fileInput.files[0];

        if (!file) {
            logMessage(document.getElementById('profile-img-response-message'), 'Please select a file.', 'error');
            enableButton(uploadButton);
            handleLoading(uploadLoad, false);
            return;
        }

        if (file.size > 2 * 1024 * 1024) { // 2MB limit
            logMessage(document.getElementById('profile-img-response-message'), 'File size must be less than 2MB.', 'error');
            enableButton(uploadButton);
            handleLoading(uploadLoad, false);
            return;
        }

        const formData = new FormData();
        formData.append('fileToUpload', file);

        try {
            const response = await fetch('/me/upload', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const result = await response.json();
            logMessage(document.getElementById('profile-img-response-message'), result.message, result.success ? 'success' : 'error');

            if (result.success && result.profileImgUrl) {
                document.getElementById('profile-img').src = result.profileImgUrl;
            }
        } catch (error) {
            logMessage(document.getElementById('profile-img-response-message'), 'An error occurred. Please try again.', 'error');
        } finally {
            enableButton(uploadButton);
            handleLoading(uploadLoad, false);
        }
    });
});