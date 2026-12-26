(function () {
  const fxToggle = document.getElementById("fx-toggle");

  function syncFxUI() {
    if (!fxToggle) return;
    const isOff = document.documentElement.getAttribute("data-fx") === "off";
    fxToggle.classList.toggle("is-muted", isOff);
    fxToggle.setAttribute("aria-pressed", String(!isOff));
    const lbl = document.getElementById("fx-label");
    if (lbl) lbl.textContent = isOff ? "3D:OFF" : "3D:ON";
  }

  syncFxUI();

  if (fxToggle) {
    fxToggle.addEventListener("click", (e) => {
      const isOff = document.documentElement.getAttribute("data-fx") === "off";
      if (isOff) {
        document.documentElement.removeAttribute("data-fx");
        localStorage.setItem("fx", "on");
      } else {
        document.documentElement.setAttribute("data-fx", "off");
        localStorage.setItem("fx", "off");
      }
      syncFxUI();
      e.stopPropagation();
    });
  }
})();
