const authContainer = document.getElementById("auth-container");
const signUpButton = document.getElementById("sign-up-btn");
const signInButton = document.getElementById("sign-in-btn");
const signInForm = document.getElementById("sign-in-form");
const signUpForm = document.getElementById("sign-up-form");
const signupConfirmationDialog = document.getElementById("signup-confirmation-dialog");
const signupConfirmationEmail = document.getElementById("signup-confirmation-email");
const signupConfirmationClose = document.getElementById("signup-confirmation-close");
const leftPanel = document.querySelector(".left-panel");
const rightPanel = document.querySelector(".right-panel");
const profileStoragePrefix = "pureAcademy.studentProfile.";
const pendingStudentIdKey = "pureAcademy.pendingStudentId";
const adminDestinations = [
    "Ahasan/Admin.html",
    "Ahasan/Admin-Courses.html",
    "Ahasan/Admin-Lessons.html",
    "Ahasan/Admin-Payments.html",
    "Ahasan/Admin-Payment-Methods.html",
    "Ahasan/Admin-Students.html",
    "Ahasan/Admin-Messages.html",
    "Ahasan/Admin-Mentors.html"
];
const isAdminLogin = adminDestinations.includes(new URLSearchParams(window.location.search).get("next"));

if (isAdminLogin) {
    authContainer.classList.add("admin-login-mode");
    const loginTitle = document.getElementById("login-title");
    loginTitle.removeAttribute("data-cms-key");
    loginTitle.textContent = "Admin sign in";
    document.querySelector("#sign-in-form .form-intro").textContent =
        "Sign in with the Supabase account authorized for the Admin Panel.";
}

signUpButton.addEventListener("click", function () {
    authContainer.classList.add("sign-up-mode");
    signInForm.inert = true;
    signInForm.setAttribute("aria-hidden", "true");
    signUpForm.inert = false;
    signUpForm.setAttribute("aria-hidden", "false");
    leftPanel.inert = true;
    leftPanel.setAttribute("aria-hidden", "true");
    rightPanel.inert = false;
    rightPanel.setAttribute("aria-hidden", "false");
    document.getElementById("signup-name").focus({ preventScroll: true });
});

signInButton.addEventListener("click", function () {
    authContainer.classList.remove("sign-up-mode");
    signInForm.inert = false;
    signInForm.setAttribute("aria-hidden", "false");
    signUpForm.inert = true;
    signUpForm.setAttribute("aria-hidden", "true");
    leftPanel.inert = false;
    leftPanel.setAttribute("aria-hidden", "false");
    rightPanel.inert = true;
    rightPanel.setAttribute("aria-hidden", "true");
    document.getElementById("login-email").focus({ preventScroll: true });
});

signInForm.addEventListener("submit", function (event) {
    event.preventDefault();
    authenticateStudent(event.currentTarget);
});

signUpForm.addEventListener("submit", function (event) {
    event.preventDefault();
    registerStudent(event.currentTarget);
});

signupConfirmationClose.addEventListener("click", function () {
    signupConfirmationDialog.close();
});

handleAuthCallback();

async function authenticateStudent(form) {
    const status = document.getElementById("login-status");
    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);

    submitButton.disabled = true;
    status.textContent = "Signing in...";

    try {
        const client = window.getPureAcademySupabase();
        const { data, error } = await client.auth.signInWithPassword({
            email: formData.get("email"),
            password: formData.get("password")
        });

        if (error) {
            status.textContent = `Unable to sign in: ${error.message}`;
            return;
        }

        if (!data.user) {
            status.textContent = "The account service did not return a student account. Please try again.";
            return;
        }

        localStorage.setItem(pendingStudentIdKey, data.user.id);
        window.location.assign(getPostAuthDestination("Student-Dashboard.html"));
    } catch (error) {
        status.textContent = `Unable to sign in: ${error.message}`;
    } finally {
        submitButton.disabled = false;
    }
}

async function registerStudent(form) {
    const status = document.getElementById("signup-status");
    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const studentName = formData.get("name").trim();
    const email = formData.get("email").trim();

    submitButton.disabled = true;
    status.textContent = "Creating your account...";

    try {
        const client = window.getPureAcademySupabase();
        const options = {
            data: {
                full_name: studentName
            }
        };
        if (window.location.protocol === "http:" || window.location.protocol === "https:") {
            const redirectUrl = new URL(window.location.href);
            redirectUrl.search = "";
            redirectUrl.hash = "";
            options.emailRedirectTo = redirectUrl.href;
        } else {
            throw new Error("Open this site through localhost or its HTTPS deployment before creating an account.");
        }

        const { data, error } = await client.auth.signUp({
            email,
            password: formData.get("password"),
            options
        });

        if (error) {
            status.textContent = `Unable to create account: ${error.message}`;
            return;
        }

        if (!data.user) {
            status.textContent = "The account service did not return a student account. Please try again.";
            return;
        }

        localStorage.setItem(`${profileStoragePrefix}${data.user.id}`, JSON.stringify({
            user_id: data.user.id,
            student_name: studentName,
            email: data.user.email || email
        }));
        if (data.session) {
            localStorage.setItem(pendingStudentIdKey, data.user.id);
            window.location.assign(getPostAuthDestination("Student-Information.html"));
            return;
        }

        localStorage.removeItem(pendingStudentIdKey);
        status.textContent = "Confirmation email sent. Check your inbox to activate your account.";
        signupConfirmationEmail.textContent = data.user.email || email;
        if (!signupConfirmationDialog.open) {
            signupConfirmationDialog.showModal();
        }
    } catch (error) {
        status.textContent = `Unable to create account: ${error.message}`;
    } finally {
        submitButton.disabled = false;
    }

}

async function handleAuthCallback() {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
    const callbackError = url.searchParams.get("error_description") ||
        hashParams.get("error_description") ||
        url.searchParams.get("error") ||
        hashParams.get("error");
    const hasCallback = url.searchParams.has("code") ||
        url.searchParams.has("token_hash") ||
        hashParams.has("access_token") ||
        Boolean(callbackError);

    if (callbackError) {
        document.getElementById("login-status").textContent =
            `Email confirmation could not be completed: ${callbackError}`;
        return;
    }
    if (!hasCallback) {
        return;
    }

    const status = document.getElementById("login-status");
    status.textContent = "Verifying your email...";

    try {
        const { data, error } = await window.getPureAcademySupabase().auth.getSession();
        if (error) {
            throw error;
        }
        if (!data.session) {
            status.textContent = "This confirmation link may have expired. Request a new email, then try again.";
            return;
        }

        status.textContent = "Email confirmed. Opening your student information...";
        window.location.replace(new URL("Student-Information.html", window.location.href).href);
    } catch (error) {
        status.textContent = `Email confirmation could not be completed: ${error.message}`;
    }
}

function getPostAuthDestination(fallback) {
    const destination = new URLSearchParams(window.location.search).get("next");
    return [...adminDestinations, "Student-Dashboard.html", "Student-Information.html"].includes(destination)
        ? destination
        : fallback;
}
