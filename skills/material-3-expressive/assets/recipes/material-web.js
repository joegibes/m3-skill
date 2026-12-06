const form = document.querySelector("#preferences");
const result = document.querySelector("#result");
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  result.textContent = data.get("list") + (data.has("reminder") ? " · Weekly reminder on" : " · Weekly reminder off");
});
form.addEventListener("reset", () => { result.textContent = ""; });
