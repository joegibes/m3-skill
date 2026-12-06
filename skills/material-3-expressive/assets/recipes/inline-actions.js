const replyButton = document.querySelector("#reply");
const markRead = document.querySelector("#read");
const composer = document.querySelector("#composer");
const alerts = document.querySelector("#alerts");
alerts.addEventListener("click", () => {
  alerts.ariaPressed = String(alerts.ariaPressed !== "true");
  alerts.querySelector(".m3e-tile-state").textContent = alerts.ariaPressed === "true" ? "On" : "Off";
});
document.querySelector("#volume").addEventListener("input", event => {
  document.querySelector("#volume-reading").value = event.target.value + "%";
});
replyButton.addEventListener("click", () => {
  composer.hidden = !composer.hidden;
  replyButton.ariaExpanded = String(!composer.hidden);
  if (!composer.hidden) composer.elements.reply.focus();
});
markRead.addEventListener("click", () => {
  document.querySelector("#message").dataset.read = "true";
  markRead.hidden = true;
  replyButton.focus();
});
composer.addEventListener("submit", event => {
  event.preventDefault();
  const message = composer.elements.reply.value.trim();
  if (!message) { composer.elements.reply.focus(); return; }
  document.querySelector("#sent").textContent = "You: " + message;
  composer.reset();
  composer.hidden = true;
  replyButton.ariaExpanded = "false";
  replyButton.focus();
});
