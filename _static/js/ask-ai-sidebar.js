// Open the hero "Ask AI" chat in the right sidebar, like the header button.
// The hero-box directive sets modal-position="bottom-right" and has no option
// to change it.
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".hero__ask-ai biel-button").forEach(function (button) {
    button.setAttribute("modal-position", "sidebar-right");
  });
});
