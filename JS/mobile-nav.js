(function (window, document) {
    if (window.innerWidth <= 700 && !document.querySelector(".mobile-tabbar")) {
        const tabbar = document.createElement("nav");
        tabbar.className = "mobile-tabbar";
        tabbar.setAttribute("aria-label", "Mobile navigation");
        const isNested = window.location.pathname.includes("/HTML/");
        const homePrefix = isNested ? "../" : "./";
        const sectionPrefix = isNested ? "" : "./HTML/";
        tabbar.innerHTML =
            '<a href="' + homePrefix + 'index.html" data-tab="home"><i class="fa-solid fa-house"></i><span>Home</span></a>' +
            '<a href="' + sectionPrefix + 'Courses.html" data-tab="courses"><i class="fa-solid fa-newspaper"></i><span>Courses</span></a>' +
            '<a href="' + sectionPrefix + 'Services.html" data-tab="services"><i class="fa-solid fa-layer-group"></i><span>Services</span></a>' +
            '<a href="' + sectionPrefix + 'About.html" data-tab="about"><i class="fa-solid fa-circle-info"></i><span>About</span></a>' +
            '<a href="' + sectionPrefix + 'Student-Dashboard.html#profile" data-tab="profile"><i class="fa-solid fa-user"></i><span>Profile</span></a>';
        document.body.appendChild(tabbar);

        const path = window.location.pathname.toLowerCase();
        tabbar.querySelectorAll("a").forEach(function (link) {
            if ((path.endsWith("/index.html") || path.endsWith("/")) && link.dataset.tab === "home") link.classList.add("active");
            if (path.includes("/courses.html") && link.dataset.tab === "courses") link.classList.add("active");
            if (path.includes("/services.html") && link.dataset.tab === "services") link.classList.add("active");
            if (path.includes("/about.html") && link.dataset.tab === "about") link.classList.add("active");
            if ((path.includes("/student-dashboard.html") && window.location.hash === "#profile" ||
                path.includes("/student-information.html")) && link.dataset.tab === "profile") link.classList.add("active");
        });
    }

    const intro = document.querySelector(".site-intro");
    if (intro && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.setTimeout(function () { intro.remove(); }, 1650);
    } else if (intro) {
        intro.remove();
    }

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        document.querySelectorAll(".top-course-card, .stat-card, .step-card, .card, .hero-copy, .course-slider").forEach(function (element, index) {
            element.classList.add("reveal");
            element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
            revealObserver.observe(element);
        });
    }
    const navbar = document.querySelector(".navbar");
    const header = navbar && navbar.closest(".header");
    const toggle = navbar && navbar.querySelector(".mobile-nav-toggle");
    const navigation = navbar && navbar.querySelector(".nav-menu");
    const cta = navbar && navbar.querySelector(".nav-cta");

    if (!navbar || !toggle || !navigation) {
        return;
    }

    const icon = toggle.querySelector("i");

    function setMenuOpen(isOpen) {
        navbar.classList.toggle("is-open", isOpen);
        if (header) {
            header.classList.toggle("is-menu-open", isOpen);
        }
        document.body.classList.toggle("mobile-nav-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

        if (icon) {
            icon.classList.toggle("fa-bars", !isOpen);
            icon.classList.toggle("fa-xmark", isOpen);
        }
    }

    toggle.addEventListener("click", function () {
        setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    navigation.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            setMenuOpen(false);
        }
    });

    if (cta) {
        cta.addEventListener("click", function () {
            setMenuOpen(false);
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
            setMenuOpen(false);
            toggle.focus();
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 700 && toggle.getAttribute("aria-expanded") === "true") {
            setMenuOpen(false);
        }
    });
})(window, document);
