const dialog = document.querySelector("#reserve");
const edition = document.querySelector("#edition");
document.querySelector("#choose").addEventListener("click", () => {
  edition.textContent = document.querySelector(".options :checked").value;
  dialog.returnValue = "";
  dialog.showModal();
});
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "save") M3E.snackbar("Demo: " + edition.textContent + " reserved");
});
