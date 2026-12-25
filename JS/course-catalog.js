(function (window, document) {
    const courseDetails = {
        "digital-marketing-spoken": {
            type: "Bundle",
            weeks: 20,
            skills: "Digital Marketing, Spoken English, Social Media, Communication",
            important: [
                "Build digital marketing and spoken English skills together.",
                "Plan content for a clear audience and campaign goal.",
                "Practice communicating marketing ideas with confidence."
            ]
        },
        "graphic-design": {
            type: "Live",
            weeks: 12,
            skills: "Graphic Design, Photoshop, Illustrator, Branding",
            originalPrice: 25000,
            important: [
                "Learn visual design fundamentals: layout, color, and typography.",
                "Create logos, banners, and social posts with Photoshop and Illustrator.",
                "Practice turning a brief into polished visual content."
            ]
        },
        "web-development": {
            type: "Live",
            weeks: 16,
            skills: "HTML, CSS, JavaScript, WordPress",
            important: [
                "Build responsive websites with HTML, CSS, JavaScript, and WordPress.",
                "Create layouts that work across phone and desktop screens.",
                "Practice planning, building, and improving a website."
            ]
        },
        "ai-automation": {
            type: "Live",
            weeks: 16,
            skills: "AI, Python, Automation, Workflows",
            title: "AI Automation Engineering",
            description: "Build AI agents and automation workflows with Python through practical projects.",
            originalPrice: 25000,
            important: [
                "Learn automation fundamentals with Python.",
                "Build AI agents and practical automation workflows.",
                "Practice automating useful, everyday work processes."
            ]
        },
        "digital-marketing": {
            type: "Live",
            weeks: 12,
            skills: "AI Marketing, SEO, Social Media, Ads",
            important: [
                "Use AI tools to support marketing research and content planning.",
                "Learn practical SEO, social media, and advertising fundamentals.",
                "Create campaign ideas with a clear audience and goal."
            ]
        },
        "marketing-spoken-bundle": {
            type: "Bundle",
            weeks: 20,
            skills: "Digital Marketing, Spoken English, Social Media, Communication",
            important: [
                "Build digital marketing and spoken English skills together.",
                "Plan content for a clear audience and campaign goal.",
                "Practice communicating marketing ideas with confidence."
            ]
        },
        "data-entry-virtual-assistant": {
            type: "Industrial training",
            weeks: 8,
            skills: "Excel, Google Workspace, Data Entry, Client Support",
            important: [
                "Organize information and work confidently with spreadsheets.",
                "Use Google Workspace for everyday support tasks.",
                "Practice accurate data handling and professional client support."
            ]
        },
        "seo-mastery": {
            type: "Recorded",
            weeks: 8,
            skills: "Keyword Research, Technical SEO, On-Page SEO, Link Building",
            important: [
                "Research keywords and understand search intent.",
                "Learn technical and on-page SEO fundamentals.",
                "Explore link building and ways to improve search visibility."
            ]
        },
        "video-editing": {
            type: "Recorded",
            weeks: 10,
            skills: "Video Editing, Premiere Pro, CapCut, Mobile Apps",
            originalPrice: 25000,
            important: [
                "Edit videos with Premiere Pro, CapCut, and mobile apps.",
                "Shape a story with clean cuts, pacing, sound, and captions.",
                "Prepare engaging videos for online platforms."
            ]
        }
    };

    const catalog = document.querySelector("[data-course-list]");
    const courseCards = document.querySelectorAll("[data-course-id]");
    if (!catalog && !courseCards.length) {
        return;
    }

    if (catalog) {
        catalog.querySelectorAll(".course-card").forEach(function (card) {
            enhanceCourseCard(card, card.id);
        });
    }

    document.addEventListener("click", function (event) {
        const trigger = event.target.closest(".course-details-trigger");
        if (trigger) {
            openCourseDetails(trigger.dataset.courseId);
        }

        const closeButton = event.target.closest("[data-course-details-close]");
        if (closeButton) {
            document.getElementById("course-details-dialog").close();
        }
    });

    const detailsDialog = document.getElementById("course-details-dialog");
    if (detailsDialog) {
        detailsDialog.addEventListener("click", function (event) {
            if (event.target === detailsDialog) {
                detailsDialog.close();
            }
        });
    }

    if (catalog) {
        window.addEventListener("hashchange", openCourseDetailsFromHash);
        openCourseDetailsFromHash();
    }

    loadCourses();

    async function loadCourses() {
        try {
            const courses = await window.getPureAcademyActiveCourses();
            if (catalog) {
                renderCatalog(courses);
                openCourseDetailsFromHash();
            }
            document.querySelectorAll("[data-course-count]").forEach(function (element) {
                element.textContent = String(courses.length);
            });

            const byId = new Map(courses.map(function (course) {
                return [course.id, course];
            }));
            courseCards.forEach(function (card) {
                const course = byId.get(card.dataset.courseId);
                if (course) {
                    updateCard(card, course);
                } else {
                    card.hidden = true;
                }
            });
        } catch (error) {
            window.showSiteDataStatus(`Course list could not be loaded: ${error.message}`);
            openCourseDetailsFromHash();
        }
    }

    function renderCatalog(courses) {
        const fragment = document.createDocumentFragment();
        courses.forEach(function (course) {
            const card = document.createElement("article");
            card.className = "card course-card";
            card.id = course.id;

            const imageUrl = window.getPureAcademyCourseImageUrl(course.id, course.image_path);
            if (imageUrl) {
                const image = document.createElement("img");
                image.className = "course-card-image";
                image.src = imageUrl;
                image.alt = course.title;
                image.loading = "lazy";
                image.decoding = "async";
                card.appendChild(image);
            }

            const content = document.createElement("div");
            content.className = "course-card-content";

            const title = document.createElement("h2");
            title.textContent = course.title;
            content.appendChild(title);

            const description = document.createElement("p");
            description.textContent = course.description;
            content.appendChild(description);

            const price = document.createElement("p");
            price.className = "course-price";
            price.textContent = formatPrice(course.price_bdt);
            content.appendChild(price);

            const enrollLink = document.createElement("a");
            enrollLink.className = "button course-enroll-link";
            enrollLink.href = `Enroll.html?course=${encodeURIComponent(course.id)}`;
            enrollLink.textContent = "Enroll";
            content.appendChild(enrollLink);

            card.appendChild(content);
            enhanceCourseCard(card, course.id);
            fragment.appendChild(card);
        });
        catalog.replaceChildren(fragment);
    }

    function enhanceCourseCard(card, courseId) {
        const detail = courseDetails[courseId];
        if (!detail) {
            return;
        }

        const content = card.querySelector(".course-card-content");
        if (!content) {
            return;
        }

        let badge = content.querySelector(".course-type-badge");
        if (!badge) {
            badge = document.createElement("span");
            badge.className = "course-type-badge";
            content.insertBefore(badge, content.firstChild);
        }
        badge.textContent = detail.type;
        badge.dataset.courseType = detail.type.toLowerCase().replace(/\s+/g, "-");

        let description = content.querySelector(":scope > p:not(.course-price)");
        if (!description) {
            description = document.createElement("p");
            const title = content.querySelector("h2");
            content.insertBefore(description, title ? title.nextSibling : null);
        }

        let duration = content.querySelector(".course-duration");
        if (!duration) {
            duration = document.createElement("p");
            duration.className = "course-duration";
            description.insertAdjacentElement("afterend", duration);
        }
        duration.textContent = `${detail.weeks} weeks`;

        let price = content.querySelector(".course-price");
        if (!price) {
            price = document.createElement("p");
            price.className = "course-price";
            content.appendChild(price);
        }

        const currentPrice = price.querySelector(".course-current-price") || document.createElement("span");
        currentPrice.className = "course-current-price";
        const existingPrice = price.textContent.trim();
        if (!currentPrice.textContent && existingPrice) {
            currentPrice.textContent = existingPrice;
        }
        price.replaceChildren();
        if (detail.originalPrice) {
            const originalPrice = document.createElement("del");
            originalPrice.className = "course-original-price";
            originalPrice.textContent = formatPrice(detail.originalPrice);
            price.appendChild(originalPrice);
        }
        price.appendChild(currentPrice);

        let footer = content.querySelector(".course-card-footer");
        if (!footer) {
            footer = document.createElement("div");
            footer.className = "course-card-footer";
            content.appendChild(footer);
        }
        if (price.parentElement !== footer) {
            footer.insertBefore(price, footer.firstChild);
        }

        let actions = footer.querySelector(".course-card-actions");
        if (!actions) {
            actions = document.createElement("div");
            actions.className = "course-card-actions";
            footer.appendChild(actions);
        }

        let enrollLink = content.querySelector(".course-enroll-link") || content.querySelector('a[href*="Enroll.html?course="]');
        if (enrollLink) {
            enrollLink.classList.add("course-enroll-link");
            if (enrollLink.parentElement !== actions) {
                actions.appendChild(enrollLink);
            }
        }

        if (!actions.querySelector(".course-details-trigger")) {
            const detailsButton = document.createElement("button");
            detailsButton.type = "button";
            detailsButton.className = "button secondary course-details-trigger";
            detailsButton.dataset.courseId = courseId;
            detailsButton.textContent = "Course Details";
            actions.insertBefore(detailsButton, actions.firstChild);
        }
    }

    function openCourseDetails(courseId) {
        const detail = courseDetails[courseId];
        const card = document.getElementById(courseId);
        const dialog = document.getElementById("course-details-dialog");
        if (!detail || !card || !dialog) {
            return;
        }

        const title = card.querySelector(".course-card-content h2");
        const description = card.querySelector(".course-card-content > p:not(.course-price):not(.course-duration)");
        const price = card.querySelector(".course-current-price");
        const enrollLink = card.querySelector(".course-enroll-link");

        dialog.querySelector(".course-details-title").textContent = detail.title || (title ? title.textContent : "");
        dialog.querySelector(".course-details-description").textContent = detail.description || (description ? description.textContent : "");
        dialog.querySelector(".course-details-type").textContent = detail.type;
        dialog.querySelector(".course-details-type").dataset.courseType = detail.type.toLowerCase().replace(/\s+/g, "-");
        dialog.querySelector(".course-details-skills-value").textContent = detail.skills;
        dialog.querySelector(".course-details-duration-value").textContent = `${detail.weeks} weeks`;
        dialog.querySelector(".course-details-current-price").textContent = price ? price.textContent : "";

        const originalPrice = dialog.querySelector(".course-details-original-price");
        originalPrice.hidden = !detail.originalPrice;
        originalPrice.textContent = detail.originalPrice ? formatPrice(detail.originalPrice) : "";

        const points = dialog.querySelector(".course-details-points");
        points.replaceChildren();
        detail.important.forEach(function (item) {
            const listItem = document.createElement("li");
            listItem.textContent = item;
            points.appendChild(listItem);
        });

        const modalEnroll = dialog.querySelector(".course-details-enroll");
        modalEnroll.href = enrollLink ? enrollLink.href : `Enroll.html?course=${encodeURIComponent(courseId)}`;
        if (!dialog.open) {
            dialog.showModal();
        }
    }

    function openCourseDetailsFromHash() {
        const courseId = window.location.hash.slice(1);
        if (courseId) {
            openCourseDetails(courseId);
        }
    }

    function updateCard(card, course) {
        card.hidden = false;
        const image = card.querySelector("img");
        if (image) {
            const imageUrl = window.getPureAcademyCourseImageUrl(course.id, course.image_path);
            if (imageUrl) {
                image.src = imageUrl;
                image.alt = course.title;
                image.hidden = false;
            } else {
                image.hidden = true;
            }
        }

        const title = card.querySelector(".top-course-content h3");
        if (title) {
            title.textContent = course.title;
        }

        const description = card.querySelector(".top-course-content > p:not(.course-price)");
        if (description) {
            description.textContent = course.description;
        }

        const price = card.querySelector(".course-price");
        if (price) {
            price.textContent = formatPrice(course.price_bdt);
        }

        const enrollLink = card.querySelector(".course-card-actions .button:not(.secondary)");
        if (enrollLink) {
            enrollLink.href = `HTML/Enroll.html?course=${encodeURIComponent(course.id)}`;
        }
    }

    function formatPrice(price) {
        return `৳ ${new Intl.NumberFormat("en-US").format(price)}`;
    }
})(window, document);
