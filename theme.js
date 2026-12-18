(function () {
  var root = document.documentElement;
  var button = document.querySelector(".theme-toggle");
  var system = matchMedia("(prefers-color-scheme: dark)");

  if (button) {
    function currentTheme() {
      return root.dataset.theme || (system.matches ? "dark" : "light");
    }

    function syncTheme() {
      var dark = currentTheme() === "dark";
      var next = dark ? "Light" : "Dark";
      var background = getComputedStyle(root).getPropertyValue("--bg").trim();

      button.textContent = next;
      button.setAttribute("aria-label", "Switch to " + next.toLowerCase() + " theme");
      button.title = "Switch to " + next.toLowerCase() + " theme";

      document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
        meta.content = background;
      });
    }

    button.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
      syncTheme();
    });

    system.addEventListener("change", syncTheme);
    button.hidden = false;
    syncTheme();
  }

  var clock = document.querySelector(".clock");
  var wrap = document.querySelector(".clock-wrap");
  if (clock && wrap) {
    var formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });

    function tick() {
      clock.textContent = formatter.format(new Date());
    }

    tick();
    wrap.hidden = false;
    setInterval(tick, 30000);
  }
})();
