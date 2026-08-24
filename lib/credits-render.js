(function () {
  "use strict";
  // Renders assets/credits.json into the [data-credits] list on credits.html.
  var list = document.querySelector("[data-credits]");
  if (!list) return;

  var escHTML = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  };

  fetch("assets/credits.json")
    .then(function (r) { return r.json(); })
    .then(function (credits) {
      var rows = Object.keys(credits).map(function (key) {
        var c = credits[key];
        return (
          "<li>" +
            "<strong>" + escHTML(c.title) + "</strong> by " +
            (c.creator_url ? '<a href="' + escHTML(c.creator_url) + '" target="_blank" rel="noopener">' + escHTML(c.creator) + "</a>" : escHTML(c.creator)) +
            " (" + escHTML(c.source) + ") — " +
            '<a href="' + escHTML(c.license_url) + '" target="_blank" rel="noopener">' + c.license.toUpperCase() + " " + (c.license_version || "") + "</a> — " +
            '<a href="' + escHTML(c.foreign_landing_url) + '" target="_blank" rel="noopener">View original ↗</a>' +
          "</li>"
        );
      });
      list.innerHTML = rows.join("");
    })
    .catch(function () {
      list.innerHTML = "<li>Credits could not be loaded.</li>";
    });
})();
