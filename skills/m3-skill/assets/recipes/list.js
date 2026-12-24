const list = document.querySelector("#items");
const filter = document.querySelector("#saved");
const confirmation = document.querySelector("#confirm");
let items = [{ id: 1, saved: true }, { id: 2, saved: false }, { id: 3, saved: false }];
let nextId = 4;

function row(item) {
  const li = document.createElement("li");
  li.innerHTML = `<label class="list-item"><span class="list-item-content"></span>
    <span class="list-item-trailing"><input type="checkbox" class="checkbox"></span></label>`;
  li.querySelector(".list-item-content").textContent = "Item " + item.id;
  const box = li.querySelector("input");
  box.checked = item.saved;
  box.ariaLabel = "Save item " + item.id;
  box.addEventListener("change", () => {
    item.saved = box.checked;
    if (filter.ariaPressed === "true") render();
  });
  return li;
}

function render() {
  const visible = items.filter(item => filter.ariaPressed !== "true" || item.saved);
  if (document.querySelector('[name="order"]:checked').value === "last") visible.reverse();
  list.replaceChildren(...visible.map(row));
  list.hidden = !visible.length;
  document.querySelector("#empty").hidden = visible.length > 0;
  document.querySelector("#clear").disabled = !items.length;
}

document.querySelector("#add").addEventListener("click", () => {
  items.push({ id: nextId++, saved: false });
  render();
});
document.querySelector("#clear").addEventListener("click", () => {
  confirmation.returnValue = "";
  confirmation.showModal();
});
confirmation.addEventListener("close", () => {
  if (confirmation.returnValue !== "clear") return;
  const removed = items;
  items = [];
  render();
  M3E.snackbar("Items cleared", { action: "Undo", onAction: () => { items = [...removed, ...items]; render(); } });
});
// The kit flips aria-pressed itself, then fires change.
filter.addEventListener("change", render);
document.querySelector('[role="radiogroup"]').addEventListener("change", render);
render();
