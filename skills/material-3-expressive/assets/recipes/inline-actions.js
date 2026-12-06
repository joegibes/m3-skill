const replyButton = document.querySelector("#reply");
const markRead = document.querySelector("#read");
const composer = document.querySelector("#composer");
const alerts = document.querySelector("#alerts");
const volume = document.querySelector("#volume");
function renderSound() {
  const state = alerts.querySelector(".m3e-tile-state");
  if (alerts.ariaPressed !== "true") state.textContent = "Off";
  else state.textContent = volume.valueAsNumber === 0 ? "Muted" : "On";
  document.querySelector("#volume-reading").value = volume.value + "%";
}
alerts.addEventListener("click", () => {
  alerts.ariaPressed = String(alerts.ariaPressed !== "true");
  renderSound();
});
volume.addEventListener("input", renderSound);
renderSound();
replyButton.addEventListener("click", () => {
  composer.hidden = !composer.hidden;
  replyButton.ariaExpanded = String(!composer.hidden);
  if (!composer.hidden) composer.elements.reply.focus();
});
function markMessageRead() {
  document.querySelector("#message").dataset.read = "true";
  markRead.hidden = true;
}
markRead.addEventListener("click", () => {
  markMessageRead();
  replyButton.focus();
});
composer.addEventListener("submit", event => {
  event.preventDefault();
  const message = composer.elements.reply.value.trim();
  if (!message) { composer.elements.reply.focus(); return; }
  const reply = document.createElement("p");
  reply.textContent = "You: " + message;
  document.querySelector("#sent").append(reply);
  markMessageRead();
  composer.reset();
  composer.hidden = true;
  replyButton.ariaExpanded = "false";
  replyButton.focus();
});
