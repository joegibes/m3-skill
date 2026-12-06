const dialog = document.querySelector("dialog");
document.querySelector("#choose").addEventListener("click", () => {
  document.querySelector("#edition").textContent = document.querySelector(".options :checked").value;
  dialog.returnValue = "";
  dialog.showModal();
});
dialog.addEventListener("close", () => {
  if (dialog.returnValue !== "save") return;
  document.querySelector("#selection").value = "Demo reservation: " + document.querySelector("#edition").textContent;
});
