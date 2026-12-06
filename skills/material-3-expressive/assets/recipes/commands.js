const list = document.querySelector("#items");
const filter = document.querySelector("#saved");
const confirmation = document.querySelector(".m3e-dialog");
const items = [{ id: 1, saved: true }, { id: 2, saved: false }];
let nextId = 3;

function renderItems() {
  const visible = items.filter(item => filter.ariaPressed !== "true" || item.saved);
  if (document.querySelector('[name="order"]:checked').value === "last") visible.reverse();
  list.replaceChildren(...visible.map(item => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "m3e-card";
    card.dataset.variant = item.id % 2 ? "outlined" : "filled";
    card.ariaPressed = String(item.saved);
    card.textContent = "Item " + item.id + (item.saved ? " · Saved" : " · Save");
    card.addEventListener("click", () => {
      item.saved = !item.saved;
      renderItems();
    });
    return card;
  }));
  if (!visible.length) list.textContent = "No items";
}
document.querySelector("#appearance").addEventListener("click", () => {
  const root = document.documentElement;
  const current = root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.theme = current === "light" ? "dark" : "light";
});
const bar = document.querySelector(".m3e-app-bar");
function updateBar() { bar.dataset.scrolled = String(window.scrollY > 0); }
window.addEventListener("scroll", updateBar, { passive: true });
updateBar();
document.querySelector("#add").addEventListener("click", () => {
  items.push({ id: nextId++, saved: false });
  renderItems();
});
document.querySelector("#clear").addEventListener("click", () => {
  confirmation.returnValue = "";
  confirmation.showModal();
});
confirmation.addEventListener("close", () => {
  if (confirmation.returnValue === "clear") items.length = 0;
  renderItems();
});
filter.addEventListener("click", () => {
  filter.ariaPressed = String(filter.ariaPressed !== "true");
  renderItems();
});
document.querySelector(".m3e-connected-group").addEventListener("change", renderItems);
const commands = document.querySelector(".m3e-standard-group");
commands.addEventListener("keydown", event => {
  if (event.key === " " || event.key === "Enter") event.target.dataset.pressed = "";
});
for (const name of ["keyup", "focusout"]) {
  commands.addEventListener(name, event => delete event.target.dataset.pressed);
}
renderItems();
