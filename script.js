// This tells the CSS that JavaScript is working.
// The website still works without JavaScript, this only adds the extra features.
document.body.classList.add("js-enabled");

// ---------- Mobile menu ----------
const menuButton = document.getElementById("menu-button");
const menu = document.getElementById("menu");

function toggleMenu() {
  const isOpen = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
  menuButton.textContent = isOpen ? "Close" : "Menu";
}

function closeMenu() {
  menu.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "Menu";
}

menuButton.addEventListener("click", toggleMenu);

// Close the menu after clicking one of the links
const menuLinks = document.querySelectorAll(".menu a");
menuLinks.forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Profile photo fallback ----------
// If assets/profile-photo.jpg is missing, hide the broken image so the VJ initials show.
const photo = document.getElementById("profile-photo");

function hidePhoto() {
  photo.classList.add("hidden");
}

photo.addEventListener("error", hidePhoto);

// The image may already have failed before this script ran
if (photo.complete && photo.naturalWidth === 0) {
  hidePhoto();
}