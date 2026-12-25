const slider = document.querySelector(".course-slider");
const sliderImage = document.querySelector("#slider-image");
const dotContainer = document.querySelector(".slider-dots");
const previousButton = document.querySelector(".slider-button.previous");
const nextButton = document.querySelector(".slider-button.next");

let slides = [
    { image: "./Images/Courses/course-ai-automation.png", title: "AI Automation Engineering" },
    { image: "./Images/Courses/course-ai-digital-marketing.png", title: "AI-Powered Digital Marketing" },
    { image: "./Images/Courses/course-web-development.png", title: "Web Design & Development" },
    { image: "./Images/Courses/course-digital-skills-mastery.png", title: "Digital Skills Mastery" },
    { image: "./Images/Courses/course-data-entry-virtual-assistant.png", title: "Data Entry & Virtual Assistant" }
];

let activeSlide = 0;
let sliderAutoplayTimer = null;
let isSliderVisible = false;
const sliderReducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

previousButton.addEventListener("click", () => showSlide(activeSlide - 1));
nextButton.addEventListener("click", () => showSlide(activeSlide + 1));
dotContainer.addEventListener("click", function (event) {
    const dot = event.target.closest(".slider-dot");
    if (dot) {
        showSlide(Number(dot.dataset.index));
    }
});

function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    const slide = slides[activeSlide];

    slider.classList.add("is-changing");
    sliderImage.src = slide.image;
    sliderImage.alt = slide.title;

    dotContainer.querySelectorAll(".slider-dot").forEach(function (dot, dotIndex) {
        const isActive = dotIndex === activeSlide;
        dot.classList.toggle("active", isActive);
        if (isActive) {
            dot.setAttribute("aria-current", "true");
        } else {
            dot.removeAttribute("aria-current");
        }
    });

    window.setTimeout(() => {
        slider.classList.remove("is-changing");
    }, 180);
}

function renderDots() {
    const fragment = document.createDocumentFragment();
    slides.forEach(function (slide, index) {
        const dot = document.createElement("button");
        dot.className = `slider-dot${index === activeSlide ? " active" : ""}`;
        dot.type = "button";
        dot.dataset.index = String(index);
        dot.setAttribute("aria-label", `Show ${slide.title}`);
        if (index === activeSlide) {
            dot.setAttribute("aria-current", "true");
        }
        fragment.appendChild(dot);
    });
    dotContainer.replaceChildren(fragment);
}

async function loadCourseSlides() {
    try {
        const courses = await window.getPureAcademyActiveCourses();
        const databaseSlides = courses
            .map(function (course) {
                return {
                    image: window.getPureAcademyCourseImageUrl(course.id, course.image_path),
                    title: course.title
                };
            })
            .filter(function (slide) {
                return slide.image;
            });

        if (!databaseSlides.length) {
            throw new Error("No active courses with images were found.");
        }
        slides = databaseSlides;
        activeSlide = 0;
        renderDots();
        showSlide(activeSlide);
    } catch (error) {
        if (window.showSiteDataStatus) {
            window.showSiteDataStatus(`Featured courses could not be loaded: ${error.message}`);
        }
    }
}

function updateSliderAutoplay() {
    const shouldAutoplay = isSliderVisible && !document.hidden && !sliderReducedMotionPreference.matches;

    if (shouldAutoplay && sliderAutoplayTimer === null) {
        sliderAutoplayTimer = window.setInterval(() => showSlide(activeSlide + 1), 4000);
    } else if (!shouldAutoplay && sliderAutoplayTimer !== null) {
        window.clearInterval(sliderAutoplayTimer);
        sliderAutoplayTimer = null;
    }
}

if ("IntersectionObserver" in window) {
    const sliderObserver = new IntersectionObserver(([entry]) => {
        isSliderVisible = entry.isIntersecting;
        updateSliderAutoplay();
    });
    sliderObserver.observe(slider);
} else {
    isSliderVisible = true;
    updateSliderAutoplay();
}

document.addEventListener("visibilitychange", updateSliderAutoplay);
sliderReducedMotionPreference.addEventListener("change", updateSliderAutoplay);
document.addEventListener("DOMContentLoaded", loadCourseSlides);
