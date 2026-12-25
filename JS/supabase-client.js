(function (window) {
    let client;
    let activeCoursesPromise;
    const courseImageAssets = {
        "digital-marketing-spoken": {
            path: "Images/Courses/course-digital-skills-mastery.png",
            legacyFilename: "course-digital-marketing-spoken.jpg"
        },
        "marketing-spoken-bundle": {
            path: "Images/Courses/course-digital-skills-mastery.png",
            legacyFilename: "course-digital-marketing-spoken.jpg"
        },
        "graphic-design": {
            path: "Images/Courses/course-graphic-design.png",
            legacyFilename: "course-graphic-design.jpg"
        },
        "web-development": {
            path: "Images/Courses/course-web-development.png",
            legacyFilename: "course-web-development.jpg"
        },
        "ai-automation": {
            path: "Images/Courses/course-ai-automation.png",
            legacyFilename: "course-ai-automation.jpg"
        },
        "digital-marketing": {
            path: "Images/Courses/course-ai-digital-marketing.png",
            legacyFilename: "course-digital-marketing.jpg"
        },
        "data-entry-virtual-assistant": {
            path: "Images/Courses/course-data-entry-virtual-assistant.png",
            legacyFilename: "course-data-entry-virtual-assistant.jpg"
        },
        "seo-mastery": {
            path: "Images/Courses/course-seo-mastery.png",
            legacyFilename: "course-seo-mastery.jpg"
        },
        "video-editing": {
            path: "Images/Courses/course-video-editing.png",
            legacyFilename: "course-video-editing.jpg"
        }
    };

    window.resolvePureAcademySiteUrl = function (path) {
        const pagePath = window.location.pathname;
        const htmlPage = pagePath.match(/^(.*\/)HTML\/[^/]+$/i);
        const siteRootPath = htmlPage
            ? htmlPage[1]
            : pagePath.slice(0, pagePath.lastIndexOf("/") + 1);
        const siteRoot = new URL(siteRootPath, window.location.origin);
        return new URL(String(path).replace(/^\/+/, ""), siteRoot).href;
    };

    window.getPureAcademyCourseImageUrl = function (courseId, imagePath) {
        const asset = courseImageAssets[courseId];
        let path = imagePath;
        if (asset) {
            if (!path) {
                path = asset.path;
            } else {
                const currentUrl = new URL(window.resolvePureAcademySiteUrl(path));
                const filename = decodeURIComponent(currentUrl.pathname.split("/").pop()).toLowerCase();
                if (filename === asset.legacyFilename) {
                    path = asset.path;
                }
            }
        }
        if (!path) {
            return "";
        }

        const imageUrl = new URL(window.resolvePureAcademySiteUrl(path));
        if (imageUrl.protocol !== "https:" && imageUrl.protocol !== "http:") {
            throw new Error("A course image URL must use HTTP or HTTPS.");
        }
        return imageUrl.href;
    };

    window.getPureAcademySupabase = function () {
        const config = window.PURE_ACADEMY_SUPABASE_CONFIG;

        if (!window.supabase || typeof window.supabase.createClient !== "function") {
            throw new Error("Supabase could not load. Check your internet connection and reload.");
        }

        if (!config || !config.url || !config.publishableKey) {
            throw new Error("Add your Supabase project URL and publishable key in JS/supabase-config.js first.");
        }

        if (!client) {
            client = window.supabase.createClient(config.url, config.publishableKey, {
                auth: {
                    persistSession: true,
                    autoRefreshToken: true,
                    detectSessionInUrl: true
                }
            });
        }

        return client;
    };

    window.getPureAcademySession = async function () {
        const supabase = window.getPureAcademySupabase();
        const { data, error } = await supabase.auth.getSession();
        if (error) {
            throw error;
        }

        const session = data.session;
        if (!session) {
            return null;
        }

        const expiresAt = Number(session.expires_at);
        if (Number.isFinite(expiresAt) && expiresAt <= Date.now() / 1000 + 60) {
            return refreshSession(supabase);
        }
        return session;
    };

    window.withPureAcademyAuthRetry = async function (operation) {
        const supabase = window.getPureAcademySupabase();
        await window.getPureAcademySession();

        let result;
        try {
            result = await operation();
        } catch (error) {
            if (!isExpiredJwt(error)) {
                throw error;
            }
            await refreshSession(supabase);
            result = await operation();
        }

        const expiredError = findExpiredJwt(result);
        if (expiredError) {
            await refreshSession(supabase);
            result = await operation();
            const retryError = findExpiredJwt(result);
            if (retryError) {
                throw retryError;
            }
        }
        return result;
    };

    window.getPureAcademyActiveCourses = function () {
        if (!activeCoursesPromise) {
            activeCoursesPromise = window.getPureAcademySupabase()
                .from("courses")
                .select("id, title, description, price_bdt, image_path")
                .eq("active", true)
                .order("sort_order", { ascending: true })
                .order("title", { ascending: true })
                .then(function (result) {
                    if (result.error) {
                        throw result.error;
                    }
                    return result.data || [];
                })
                .catch(function (error) {
                    activeCoursesPromise = null;
                    throw error;
                });
        }

        return activeCoursesPromise;
    };

    async function refreshSession(supabase) {
        const { data, error } = await supabase.auth.refreshSession();
        if (error) {
            throw new Error(`Your sign-in could not be refreshed: ${error.message}. Check your connection or sign in again.`);
        }
        if (!data.session) {
            throw new Error("Your sign-in has expired. Please sign in again.");
        }
        return data.session;
    }

    function findExpiredJwt(result) {
        if (Array.isArray(result)) {
            for (const item of result) {
                const error = findExpiredJwt(item);
                if (error) {
                    return error;
                }
            }
            return null;
        }
        if (result && result.error) {
            return isExpiredJwt(result.error) ? result.error : null;
        }
        return isExpiredJwt(result) ? result : null;
    }

    function isExpiredJwt(error) {
        return Boolean(error && /jwt expired/i.test(error.message || String(error)));
    }
})(window);
