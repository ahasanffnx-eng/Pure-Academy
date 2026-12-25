/* Home page extras, built only from content already on the page. */
(function () {
    const hero = document.querySelector(".home-page .hero");
    if (!hero) return;

    const names = [...new Set([...document.querySelectorAll(".top-course-content h3")].map(h => h.textContent.trim()))];
    const marquee = document.createElement("div");
    marquee.className = "pa-marquee";
    marquee.setAttribute("aria-hidden", "true");
    const track = document.createElement("div");
    names.concat(names).forEach(name => {
        const span = document.createElement("span");
        span.textContent = name;
        track.appendChild(span);
    });
    marquee.appendChild(track);

    const ways = document.createElement("nav");
    ways.className = "page-shell pa-ways";
    ways.setAttribute("aria-label", "Ways to learn");
    [["bundle-title", "fa-gift", "Bundle Courses"], ["live-courses-title", "fa-tower-broadcast", "Live Courses"],
     ["industrial-title", "fa-industry", "Industrial Attachment"], ["mentors-title", "fa-chalkboard-user", "Our Mentors"]]
        .forEach(([id, icon, label]) => {
            ways.insertAdjacentHTML("beforeend", `<a class="card" href="#${id}"><i class="fa-solid ${icon}" aria-hidden="true"></i><h3>${label}</h3></a>`);
        });
    hero.after(marquee, ways);
    document.querySelectorAll("[id$='-title']").forEach(h => { h.style.scrollMarginTop = "110px"; });

    // A "0 Success Stories" tile hurts trust; it returns once the number is set above 0.
    const stories = document.querySelector('[data-cms-key="stats.stories_value"]');
    if (stories) {
        const card = stories.closest(".stat-card");
        const sync = () => { card.hidden = stories.textContent.trim() === "0"; };
        new MutationObserver(sync).observe(stories, { childList: true, characterData: true, subtree: true });
        sync();
    }
})();
