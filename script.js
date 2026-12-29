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
  var featured = ["Mypatoff.github.io", "Mypatoff", "CTime", "markaz", "ClubControl-Lite", "TimeTable", "online-shop-management", "mini-music", "screentime", "chess-review", "chess-trainer", "coffee-shop", "wasteless", "basic-math-project"];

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
        // No description means it is empty or not ready to show yet.
        return !r.fork && r.description && featured.indexOf(r.name) === -1;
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

// Daily GitHub contributions, drawn as a calendar in the site's own colours.
(function activity() {
  var heat = document.getElementById("heat");
  var wrap = document.getElementById("heat-wrap");
  var note = document.getElementById("g-note");
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MIN_WEEKS = 20;

  function utc(date) { return new Date(date + "T00:00:00Z"); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function level(n) { return n === 0 ? 0 : n < 4 ? 1 : n < 10 ? 2 : n < 25 ? 3 : 4; }
  function plural(n, word) { return n.toLocaleString("en-US") + " " + word + (n === 1 ? "" : "s"); }

  function add(tag, className, text, area) {
    var node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    node.style.gridArea = area;
    heat.appendChild(node);
    return node;
  }

  function draw(days) {
    // Sunday-first weeks, like GitHub's own calendar.
    var weeks = [];
    var week = null;
    days.forEach(function (d) {
      var wd = utc(d.date).getUTCDay();
      if (!week || wd === 0) { week = []; weeks.push(week); }
      week.push({ date: d.date, count: d.count, wd: wd });
    });

    // Start a week before the first contribution, but always show at least MIN_WEEKS.
    var first = weeks.length;
    for (var i = 0; i < weeks.length; i++) {
      if (weeks[i].some(function (x) { return x.count > 0; })) { first = i; break; }
    }
    weeks = weeks.slice(Math.max(0, Math.min(first - 1, weeks.length - MIN_WEEKS)));

    heat.textContent = "";
    heat.style.setProperty("--w", weeks.length);
    add("b", "wd", "Mon", "3 / 1");
    add("b", "wd", "Wed", "5 / 1");
    add("b", "wd", "Fri", "7 / 1");

    var labels = [];
    weeks.forEach(function (w, c) {
      var m = utc(w[0].date).getUTCMonth();
      if (c === 0 || m !== utc(weeks[c - 1][0].date).getUTCMonth()) labels.push({ c: c, m: m });
      w.forEach(function (x) {
        var dt = utc(x.date);
        var cell = add("i", "l" + level(x.count), "", (x.wd + 2) + " / " + (c + 2));
        cell.title = plural(x.count, "contribution") + " on " + dt.getUTCDate() + " " + MONTHS[dt.getUTCMonth()] + " " + dt.getUTCFullYear();
      });
    });
    if (labels.length > 1 && labels[1].c - labels[0].c < 3) labels.shift();
    labels.forEach(function (l) { add("b", "mo", MONTHS[l.m], "1 / " + (l.c + 2) + " / 2 / span 3"); });

    wrap.scrollLeft = wrap.scrollWidth;
  }

  // An empty calendar first, so nothing jumps when the data arrives.
  var today = new Date();
  var empty = [];
  for (var d = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() - (MIN_WEEKS - 1) * 7)); d <= today; d.setUTCDate(d.getUTCDate() + 1)) {
    empty.push({ date: iso(d), count: 0 });
  }
  draw(empty);

  fetch("https://github-contributions-api.jogruber.de/v4/Mypatoff?y=last")
    .then(function (res) {
      if (!res.ok) throw new Error("bad response");
      return res.json();
    })
    .then(function (data) {
      var days = data && data.contributions;
      if (!Array.isArray(days) || days.length === 0) throw new Error("bad data");
      draw(days);

      var total = days.reduce(function (sum, x) { return sum + x.count; }, 0);
      var active = days.filter(function (x) { return x.count > 0; }).length;
      // Today may simply have no commits yet, so the streak can end yesterday.
      var k = days.length - 1;
      if (days[k].count === 0) k--;
      var streak = 0;
      while (k >= 0 && days[k].count > 0) { streak++; k--; }

      document.getElementById("g-total").textContent = total.toLocaleString("en-US");
      document.getElementById("g-streak").textContent = plural(streak, "day");
      document.getElementById("g-days").textContent = active.toLocaleString("en-US");
    })
    .catch(function () { note.hidden = false; });
})();
