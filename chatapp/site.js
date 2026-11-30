/* Chatapp demo site - shared behaviour */
(function () {
  "use strict";

  /* Mobile dropdown navigation */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* Password requirements: 10+ chars, one capital, one number, one symbol */
  var password = document.querySelector("input[data-password-rules]");
  if (password) {
    var ruleList = document.getElementById(password.getAttribute("aria-describedby"));
    var rules = {
      length: function (value) { return value.length >= 10; },
      upper: function (value) { return /[A-Z]/.test(value); },
      number: function (value) { return /[0-9]/.test(value); },
      symbol: function (value) { return /[^A-Za-z0-9]/.test(value); }
    };

    var validatePassword = function () {
      var value = password.value;
      var allMet = true;

      Object.keys(rules).forEach(function (key) {
        var met = rules[key](value);
        if (!met) allMet = false;
        if (ruleList) {
          var item = ruleList.querySelector('[data-rule="' + key + '"]');
          if (item) item.classList.toggle("is-met", met);
        }
      });

      password.setCustomValidity(allMet ? "" :
        "Password must include at least 10 characters, one capital letter, one number and one symbol.");
    };

    password.addEventListener("input", validatePassword);
    password.addEventListener("blur", validatePassword);
    validatePassword();

    if (password.form) {
      password.form.addEventListener("reset", function () {
        window.setTimeout(validatePassword, 0);
      });
    }
  }

  /* Demo forms: no backend, so confirm locally instead of navigating away */
  document.querySelectorAll("form[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var note = form.querySelector(".form-note");
      if (!note) return;
      note.textContent = form.getAttribute("data-success") ||
        "Thanks! This demo form is not connected to a server yet.";
      note.classList.remove("is-error");
      note.classList.add("is-success");
      form.reset();
    });
  });

  /* Live filter for support / knowledgebase search */
  var search = document.querySelector("[data-site-search]");
  if (search) {
    var form = search.closest("form");
    var empty = document.querySelector("[data-search-empty]");
    var targets = Array.prototype.slice.call(
      document.querySelectorAll("[data-searchable]")
    );

    var applySearch = function () {
      var query = search.value.trim().toLowerCase();
      var shown = 0;

      targets.forEach(function (el) {
        var match = !query || el.textContent.toLowerCase().indexOf(query) !== -1;
        el.hidden = !match;
        if (match) shown += 1;
      });

      /* Knowledgebase: hide a whole category when none of its guides match */
      document.querySelectorAll(".kb-group").forEach(function (group) {
        var guides = group.querySelectorAll("[data-searchable]");
        if (!guides.length) return;
        var hasVisible = Array.prototype.some.call(guides, function (guide) {
          return !guide.hidden;
        });
        group.hidden = !hasVisible;
      });

      if (empty) empty.hidden = shown !== 0;
    };

    search.addEventListener("input", applySearch);
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        applySearch();
      });
    }
  }

  /* Tutorial category filters */
  var filters = document.querySelectorAll("[data-filter]");
  if (filters.length) {
    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        var category = button.getAttribute("data-filter");

        filters.forEach(function (other) {
          var active = other === button;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });

        document.querySelectorAll("[data-category]").forEach(function (card) {
          card.hidden = category !== "all" &&
            card.getAttribute("data-category") !== category;
        });
      });
    });
  }
})();
