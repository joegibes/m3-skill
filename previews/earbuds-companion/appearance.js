const appearance = document.querySelector("#appearance");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
function usesDarkTheme() {
  return (document.documentElement.dataset.theme ?? (systemTheme.matches ? "dark" : "light")) === "dark";
}
function updateAppearance() {
  appearance.ariaLabel = usesDarkTheme() ? "Switch to light theme" : "Switch to dark theme";
  appearance.firstElementChild.dataset.icon = usesDarkTheme() ? "light_mode" : "dark_mode";
}
appearance.addEventListener("click", () => {
  document.documentElement.dataset.theme = usesDarkTheme() ? "light" : "dark";
  updateAppearance();
});
systemTheme.addEventListener("change", updateAppearance);
updateAppearance();
