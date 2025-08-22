import express from "express";
import path from "path";
import favicon from "serve-favicon";
import { env } from "./env.config.mjs";
import ejs from "ejs";
import session from "express-session";
import bodyParser from "body-parser";
import fs from "fs"; // To check if favicon exists
import "./src/db/conn.js";
import { checkAuth } from "./src/middlewares/auth.mjs";
import "./src/routes/admin/firstUser.mjs";
const app = express();
const __dirname = path.resolve();

// Middleware to serve static files
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "/src/public")));

app.use(
  session({
    secret: "test_secret",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

// Serve favicon (check if it exists)
const faviconPath = path.join(__dirname, "/src/public", "favicon.ico");
if (fs.existsSync(faviconPath)) {
  app.use(favicon(faviconPath));
} else {
  console.warn("Favicon not found at:", faviconPath);
}

// Set EJS as the templating engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/src/views"));

app.get("/no-service", (req, res) => {
  res.render("unl");
});

// Importing files for routes
import login from "./src/routes/login.mjs";
import forgotPassword from "./src/routes/forgotpass.mjs";
import logout from "./src/routes/logout.mjs";
import dashboard from "./src/routes/users/dashboard.mjs";
import stats from "./src/routes/users/stats.mjs";
import profile from "./src/routes/users/profile.mjs";
import users from "./src/routes/admin/users.mjs";
import universalChanges from "./src/routes/admin/universal-change.mjs";
import addUser from "./src/routes/admin/newUser.mjs";

// Public Routes
app.use("/auth", login);
app.use("/forgotpass", forgotPassword);
app.use("/logout", logout);

app.get("/privacy-policy", (req, res) => {
  res.render("pandp");
});

// Protected Routes for Normal User
app.use("/", checkAuth(), dashboard);
app.use("/reports", checkAuth(), stats);
app.use("/profile", checkAuth(), profile);
app.use("/stats", checkAuth(), stats);

// Protected Routes for Admin-Partner

// Protected Routes for Admin User
app.use("/add-user", checkAuth(), addUser);
app.use("/users", checkAuth(), users);
app.use("/universal-changes", checkAuth("admin"), universalChanges);

// Handle 404 - Page Not Found
app.use((req, res) => {
  res.status(404).render("404", {
    title: "Page Not Found",
    message: "The page you are looking for does not exist.",
    backUrl: "/",
  });
});

// Error-handling middleware
app.use((err, req, res, next) => {
  console.error("Error stack:", err.stack);
  res.status(500).render("error", {
    title: "Server Error",
    message: "Something went wrong on the server.",
    backUrl: "/",
  });
});

// Start the server
const PORT = env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
