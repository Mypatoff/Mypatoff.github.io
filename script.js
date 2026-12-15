document.getElementById("year").textContent = new Date().getFullYear();

(function loadRepos() {
  var statusEl = document.getElementById("repo-status");
  var gridEl = document.getElementById("repo-grid");
  var profileUrl = "https://github.com/Mypatoff";

  // Repos already shown as hand-written project cards, or not worth listing.
  var featured = ["Mypatoff.github.io", "Mypatoff", "ClubControl", "ClubControl-Lite", "online-shop-management", "TimeTable", "screentime", "wasteless", "basic-math-project"];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function showFallback(message) {
    gridEl.textContent = "";
    statusEl.textContent = message || "Couldn't load repositories right now. ";
    var link = el("a", "", "See everything on my GitHub profile");
    link.href = profileUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    statusEl.appendChild(link);
  }

  function buildCard(repo) {
    var card = el("article", "card");
    card.appendChild(el("h3", "", repo.name));
    card.appendChild(el("p", "", repo.description || "No description provided."));
    if (repo.language) card.appendChild(el("p", "repo-lang", repo.language));

    var link = el("a", "more", "View on GitHub");
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.appendChild(link);
    return card;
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
      }).slice(0, 6);

      if (rest.length === 0) {
        showFallback("Nothing else to list yet. ");
        return;
      }

      statusEl.textContent = "";
      rest.forEach(function (repo) {
        gridEl.appendChild(buildCard(repo));
      });
    })
    .catch(function () { showFallback(); });
})();
