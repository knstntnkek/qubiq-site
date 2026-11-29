// Theme bootstrap — runs synchronously in <head> before first paint.
// Applies the stored choice or the system preference, then exposes
// window.QubiqTheme for the toggle button in site.js.
(function () {
  const KEY = "qubiq-theme";
  const root = document.documentElement;

  const valid = value => value === "light" || value === "dark";
  const read = () => {
    try {
      const value = localStorage.getItem(KEY);
      if (valid(value)) return value;
    } catch {}
    return "";
  };
  const write = value => {
    try { localStorage.setItem(KEY, value); } catch {}
  };
  const system = () =>
    matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";

  const apply = value => {
    root.dataset.theme = value;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", value === "light" ? "#fbfbfd" : "#0b0e15");
  };

  window.QubiqTheme = {
    get current() {
      return root.dataset.theme === "light" ? "light" : "dark";
    },
    toggle() {
      const next = this.current === "light" ? "dark" : "light";
      write(next);
      apply(next);
      return next;
    },
  };

  apply(read() || system());
})();
