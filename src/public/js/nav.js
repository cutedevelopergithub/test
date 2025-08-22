const themeBtn = document.querySelector('.theme-btn');
const themeToggle = document.querySelector('#theme-toggle');

const lightTheme = {
    primaryBg: "#FFFFFF",
    secondaryBg: "rgb(255, 255, 253)",
    textPrimary: "#000000",
    shadow: "0px 4px 15px rgba(0, 0, 0, 0.07)"
};

const darkTheme = {
    primaryBg: "#1B222B", // No change to primary color
    secondaryBg: "#272D36",
    textPrimary: "#DDDEDF",
    shadow: "0px 4px 15px rgba(255, 255, 255, 0)"
};

// Function to set a cookie
function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        let date = new Date();
        date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + value + "; path=/" + expires;
}

// Function to get a cookie value
function getCookie(name) {
    let match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? match[2] : null;
}

// Apply theme based on preference
function applyTheme(isDarkMode) {
    const theme = isDarkMode ? darkTheme : lightTheme;

    document.querySelectorAll(".primary , body").forEach(el => {
        el.style.backgroundColor = theme.primaryBg;
        el.style.color = theme.textPrimary;
    });

    document.querySelectorAll(".secondary").forEach(el => {
        el.style.backgroundColor = theme.secondaryBg;
        el.style.color = theme.textPrimary;
        el.style.boxShadow = theme.shadow;
    });

    document.querySelectorAll("*").forEach(el => {
        el.style.color = theme.textPrimary;
    });

    const logo = document.getElementById("img-logo");
    const dImg = document.getElementById("d-img");
    const lightLogo = "/logo.png";
    const darkLogo = "/D-logo.png";
    const logoWidth = isDarkMode ? 180 : 250;

    if (logo) {
        logo.setAttribute("src", isDarkMode ? darkLogo : lightLogo);
        logo.setAttribute("width", logoWidth);
    }

    if (dImg) {
        dImg.setAttribute("src", isDarkMode ? darkLogo : lightLogo);
        dImg.setAttribute("width", logoWidth);
    }

    // Update button icon
    themeToggle.classList.toggle("fa-moon", !isDarkMode);
    themeToggle.classList.toggle("fa-sun", isDarkMode);

    // Save the preference in cookies
    setCookie("theme", isDarkMode ? "dark" : "light", 365);
}

// On page load, check for a saved theme in cookies
document.addEventListener("DOMContentLoaded", function () {
    const savedTheme = getCookie("theme") || "light"; // Default to light theme
    const isDarkMode = savedTheme === "dark";

    applyTheme(isDarkMode);

    // Ensure the button state matches the applied theme
    if (isDarkMode && !document.body.classList.contains("dark-theme")) {
        themeBtn.click(); // Simulate a click to fix icon state
    }
});

// Toggle theme on button click
themeBtn.addEventListener("click", () => {
    const isDarkMode = document.body.classList.toggle("dark-theme");

    applyTheme(isDarkMode);
});
