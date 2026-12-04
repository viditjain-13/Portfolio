const root = document.documentElement;
root.classList.add("js-enabled");

const THEME_KEY = "portfolio-theme";
const themeColors = { dark: "#0a1224", light: "#f5f7fc" };
const themeToggle = document.getElementById("theme-toggle");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function getSavedTheme() {
    try {
        return localStorage.getItem(THEME_KEY);
    } catch (error) {
        return null;
    }
}

function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        return;
    }
}

function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
    if (themeColorMeta) {
        themeColorMeta.setAttribute("content", themeColors[theme]);
    }
}

applyTheme(getSavedTheme() === "light" ? "light" : "dark");

themeToggle.addEventListener("click", function () {
    const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
});

const navToggle = document.getElementById("nav-toggle");
const siteNav = document.getElementById("site-nav");

function setMenu(isOpen) {
    siteNav.classList.toggle("open", isOpen);
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

navToggle.addEventListener("click", function () {
    setMenu(!siteNav.classList.contains("open"));
});

siteNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
        setMenu(false);
    });
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && siteNav.classList.contains("open")) {
        setMenu(false);
        navToggle.focus();
    }
});

document.addEventListener("click", function (event) {
    const clickedOutside = !siteNav.contains(event.target) && !navToggle.contains(event.target);
    if (clickedOutside && siteNav.classList.contains("open")) {
        setMenu(false);
    }
});

window.matchMedia("(min-width: 861px)").addEventListener("change", function (event) {
    if (event.matches) {
        setMenu(false);
    }
});

document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function () {
        const targetId = link.getAttribute("href").slice(1);
        const target = targetId ? document.getElementById(targetId) : null;
        if (target) {
            target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
        }
    });
});

const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = Array.from(document.querySelectorAll(".nav-list a"));
const progressBar = document.getElementById("scroll-progress");
const backToTop = document.getElementById("back-to-top");
const activeOffset = 160;
let scrollTicking = false;

function getCurrentSectionId(scrollTop, maxScroll) {
    if (maxScroll > 0 && scrollTop >= maxScroll - 4) {
        return sections[sections.length - 1].id;
    }
    let currentId = sections[0].id;
    sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= activeOffset) {
            currentId = section.id;
        }
    });
    return currentId;
}

function setActiveLink(sectionId) {
    navLinks.forEach(function (link) {
        if (link.getAttribute("href") === "#" + sectionId) {
            link.setAttribute("aria-current", "true");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateOnScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(scrollTop / maxScroll, 1) : 0;
    progressBar.style.transform = "scaleX(" + progress + ")";
    backToTop.classList.toggle("visible", scrollTop > 500);
    setActiveLink(getCurrentSectionId(scrollTop, maxScroll));
    scrollTicking = false;
}

function requestScrollUpdate() {
    if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateOnScroll);
    }
}

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate);
updateOnScroll();

const typedText = document.getElementById("typed-text");
const phrases = [
    "generative AI",
    "large language models",
    "AI agents",
    "web development",
    "Python projects",
    "automation"
];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function runTyping() {
    const phrase = phrases[phraseIndex];
    charIndex += isDeleting ? -1 : 1;
    typedText.textContent = phrase.slice(0, charIndex);

    let delay = isDeleting ? 40 : 80;
    if (!isDeleting && charIndex === phrase.length) {
        isDeleting = true;
        delay = 1600;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 400;
    }
    setTimeout(runTyping, delay);
}

if (prefersReducedMotion) {
    typedText.textContent = phrases[0];
    setInterval(function () {
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typedText.textContent = phrases[phraseIndex];
    }, 3000);
} else {
    typedText.textContent = "";
    runTyping();
}

const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");
const emptyMessage = document.getElementById("projects-empty");
const filterStatus = document.getElementById("filter-status");

function filterProjects(category) {
    let visibleCount = 0;
    projectCards.forEach(function (card) {
        const categories = card.dataset.category.split(" ");
        const shouldShow = category === "all" || categories.includes(category);
        card.hidden = !shouldShow;
        if (shouldShow) {
            visibleCount += 1;
        }
    });
    emptyMessage.hidden = visibleCount !== 0;
    filterStatus.textContent = "Showing " + visibleCount + (visibleCount === 1 ? " project" : " projects");
    filterButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.filter === category));
    });
}

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        filterProjects(button.dataset.filter);
    });
});

const copyButtons = document.querySelectorAll("[data-copy-email]");
const copyStatus = document.getElementById("copy-status");

function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
        const previouslyFocused = document.activeElement;
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.className = "visually-hidden";
        document.body.appendChild(helper);
        helper.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(helper);
        if (previouslyFocused) {
            previouslyFocused.focus();
        }
        if (copied) {
            resolve();
        } else {
            reject(new Error("Copy failed"));
        }
    });
}

function showCopyResult(button, buttonText, message) {
    clearTimeout(button.resetTimer);
    button.textContent = buttonText;
    copyStatus.textContent = message;
    button.resetTimer = setTimeout(function () {
        button.textContent = button.dataset.label;
    }, 2000);
}

copyButtons.forEach(function (button) {
    button.dataset.label = button.textContent;
    button.addEventListener("click", function () {
        const email = button.dataset.copyEmail;
        copyText(email)
            .then(function () {
                showCopyResult(button, "Copied!", "Email address copied to clipboard");
            })
            .catch(function () {
                showCopyResult(button, "Copy failed", "Could not copy. My email is " + email);
            });
    });
});

document.getElementById("year").textContent = new Date().getFullYear();

const profilePhoto = document.getElementById("profile-photo");

function showInitials() {
    profilePhoto.hidden = true;
}

profilePhoto.addEventListener("error", showInitials);
if (profilePhoto.complete && profilePhoto.naturalWidth === 0) {
    showInitials();
}
