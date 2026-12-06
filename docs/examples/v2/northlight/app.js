const dialog = document.querySelector("dialog");
const form = document.querySelector("#booking");
document.querySelector("#choose").addEventListener("click", () => {
  document.querySelector("#selected-flight").textContent = document.querySelector('input[name="flight"]:checked').value;
  dialog.showModal();
});
document.querySelector("#cancel").addEventListener("click", () => dialog.close());
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  document.querySelector("#confirmation").textContent = `Demo reservation for ${data.get("name")}: ${document.querySelector("#selected-flight").textContent}, ${data.get("date")}, ${data.get("guests")} guest(s). No reservation was sent.`;
  dialog.close();
});
