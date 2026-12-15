document.getElementById("year").textContent = new Date().getFullYear();

// i3bar clock, in the visitor's own time.
(function clock() {
  var el = document.getElementById("clock");
  function tick() {
    var now = new Date();
    el.textContent = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) +
      "  " + now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  tick();
  setInterval(tick, 15000);
})();

// Highlight the workspace for the section in view.
(function workspaces() {
  var links = document.querySelectorAll(".ws a");
  if (!("IntersectionObserver" in window)) return;
  var wsObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) {
        a.classList.toggle("on", a.dataset.ws === entry.target.id);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(function (a) {
    var section = document.getElementById(a.dataset.ws);
    if (section) wsObserver.observe(section);
  });
})();

// Other public repos, listed under the hand-picked projects.
(function loadRepos() {
  var statusEl = document.getElementById("repo-status");
  var listEl = document.getElementById("repo-list");
  var profileUrl = "https://github.com/Mypatoff";

  // Already shown as project cards, or not worth listing.
  var featured = ["Mypatoff.github.io", "Mypatoff", "ClubControl", "ClubControl-Lite", "online-shop-management", "TimeTable", "screentime", "wasteless", "basic-math-project"];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function showFallback(message) {
    listEl.textContent = "";
    statusEl.textContent = message || "Couldn't load repositories right now. ";
    var link = el("a", "", "See everything on my GitHub profile");
    link.href = profileUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    statusEl.appendChild(link);
  }

  function buildRow(repo) {
    var li = el("li");
    var link = el("a", "", repo.name);
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    li.appendChild(link);
    li.appendChild(el("span", "d", repo.description || ""));
    li.appendChild(el("span", "l", repo.language || ""));
    return li;
  }

  fetch("https://api.github.com/users/Mypatoff/repos?sort=updated&per_page=30")
    .then(function (res) {
      if (!res.ok) throw new Error("bad response");
      return res.json();
    })
    .then(function (repos) {
      if (!Array.isArray(repos)) throw new Error("bad data");

      var rest = repos.filter(function (r) {
        return !r.fork && featured.indexOf(r.name) === -1;
      }).slice(0, 8);

      if (rest.length === 0) {
        showFallback("Nothing else to list yet. ");
        return;
      }

      statusEl.textContent = "";
      rest.forEach(function (repo) {
        listEl.appendChild(buildRow(repo));
      });
    })
    .catch(function () { showFallback(); });
})();
