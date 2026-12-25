/* Courses page: search box and category tabs.
   Categories follow the home page sections; edit the lists below to change them. */
(function () {
    const list = document.querySelector('[data-course-list="catalog"]');
    const search = document.getElementById("course-search");
    if (!list || !search) return;

    const groups = {
        live: ["digital-marketing", "ai-automation", "web-development", "graphic-design"],
        recorded: ["seo-mastery", "video-editing"],
        training: ["data-entry-virtual-assistant"],
        bundle: ["digital-marketing-spoken", "marketing-spoken-bundle"]
    };
    let type = "all";
    const empty = document.createElement("p");
    empty.className = "pa-empty";
    empty.textContent = "No courses found. Try another search or choose All.";
    empty.setAttribute("role", "status");
    list.after(empty);

    function apply() {
        const query = search.value.trim().toLowerCase();
        let shown = 0;
        list.querySelectorAll(".course-card").forEach(card => {
            const match = card.textContent.toLowerCase().includes(query) && (type === "all" || groups[type].includes(card.id));
            card.hidden = !match;
            if (match) shown++;
        });
        empty.hidden = shown > 0;
    }

    search.addEventListener("input", apply);
    document.querySelectorAll(".course-tab").forEach(tab => tab.addEventListener("click", () => {
        type = tab.dataset.courseType;
        document.querySelectorAll(".course-tab").forEach(other => other.classList.toggle("is-active", other === tab));
        apply();
    }));
    new MutationObserver(apply).observe(list, { childList: true });
    apply();
})();
