const messages = [
  { id: 1, from: "Morgan", subject: "Draft review", body: "Can you look over the latest draft before Thursday?", unread: true, starred: false, replies: [] },
  { id: 2, from: "Print shop", subject: "Order ready", body: "Your order is ready to collect. We are open until six.", unread: false, starred: true, replies: [] },
  { id: 3, from: "Sam", subject: "Saturday plans", body: "Still good for the market on Saturday morning?", unread: false, starred: false, replies: ["Yes, see you at nine."] },
];
const views = {
  inbox: { title: "Inbox", has: () => true },
  starred: { title: "Starred", has: message => message.starred },
  sent: { title: "Sent", has: message => message.replies.length > 0 },
};
const $ = selector => document.querySelector(selector);
const panes = $(".panes"), search = $("#search"), star = $("#star"), composer = $("#composer");
const wide = matchMedia("(min-width: 840px)");
let view = "inbox", current = messages[0];

function renderList() {
  const query = search.value.trim().toLowerCase();
  const visible = messages.filter(m => views[view].has(m) && (m.from + m.subject + m.body).toLowerCase().includes(query));
  $("#view-title").textContent = views[view].title;
  $("#empty").hidden = visible.length > 0;
  $("#messages").hidden = !visible.length;
  $("#messages").replaceChildren(...visible.map(message => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" class="list-item"><span class="list-item-content"><span></span><span class="list-item-supporting-text"></span></span><span class="list-item-trailing"></span></button>`;
    const [name, subject] = li.querySelectorAll(".list-item-content > span");
    name.textContent = message.from;
    name.classList.toggle("unread", message.unread);
    subject.textContent = message.subject;
    if (message.unread) li.querySelector(".list-item-trailing").innerHTML = '<span class="badge" role="img" aria-label="Unread"></span>';
    if (wide.matches && message === current) li.firstElementChild.setAttribute("aria-current", "true");
    li.firstElementChild.addEventListener("click", () => open(message));
    return li;
  }));
  for (const link of document.querySelectorAll(".nav-bar-item, .nav-rail-item")) {
    const active = link.hash === "#" + view;
    link.classList.toggle(link.matches(".nav-bar-item") ? "nav-bar-item-active" : "nav-rail-item-active", active);
    active ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current");
  }
}
function renderDetail() {
  $("#subject").textContent = current.subject;
  $("#body").textContent = current.body;
  star.ariaPressed = String(current.starred);
  $("#replies").replaceChildren(...current.replies.map(text => Object.assign(document.createElement("p"), { textContent: text })));
}

async function open(message) {
  const update = () => {
    current = message;
    message.unread = false;
    panes.dataset.open = "";
    renderList();
    renderDetail();
  };
  if (wide.matches) return update();
  await M3E.transition("forward", update);
  $("#detail").focus();
}
$("#back").addEventListener("click", () => M3E.transition("back", () => { delete panes.dataset.open; }));

function go() {
  const next = location.hash.slice(1);
  if (!Object.hasOwn(views, next) || next === view && !("open" in panes.dataset)) return;
  M3E.transition("top", () => { view = next; delete panes.dataset.open; search.value = ""; renderList(); });
}
addEventListener("hashchange", go);
// A second tap on the current destination returns to its list.
for (const link of document.querySelectorAll(".nav-bar-item")) link.addEventListener("click", () => { if (link.hash === location.hash || link.hash === "#" + view) go(); });

// The kit flips aria-pressed itself, then fires change.
star.addEventListener("change", () => { current.starred = star.ariaPressed === "true"; renderList(); });
search.addEventListener("input", renderList);
wide.addEventListener("change", renderList);
composer.addEventListener("submit", event => {
  event.preventDefault();
  const text = composer.elements.reply.value.trim();
  if (!text) return;
  current.replies.push(text);
  composer.reset();
  renderList();
  renderDetail();
  M3E.snackbar("Reply sent");
});
if (Object.hasOwn(views, location.hash.slice(1))) view = location.hash.slice(1);
if (wide.matches) current.unread = false;
renderList();
renderDetail();
