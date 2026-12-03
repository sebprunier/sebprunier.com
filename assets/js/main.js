/* sebprunier.com
   Deux améliorations, facultatives : sans JavaScript, la page reste complète.
   1. Les derniers articles sont lus dans le flux Atom du blog, pour rester à jour
      sans republier ce site. En cas d'échec, la liste écrite dans la page reste.
   2. Un bouton pour copier l'adresse e-mail (utile avec un webmail). */

(function () {
  "use strict";

  // ---------- Derniers articles ----------

  var list = document.querySelector(".post-list[data-feed]");
  if (list && window.fetch && window.DOMParser) {
    var limit = parseInt(list.getAttribute("data-limit"), 10) || 5;
    var dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

    // Les titres du flux sont du HTML échappé : on les décode en texte brut.
    var decode = function (html) {
      return new DOMParser().parseFromString(html, "text/html").documentElement.textContent.trim();
    };

    fetch(list.getAttribute("data-feed"), { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      })
      .then(function (xml) {
        var doc = new DOMParser().parseFromString(xml, "application/xml");
        if (doc.querySelector("parsererror")) throw new Error("flux illisible");

        var seenSeries = {};
        var posts = [];
        Array.prototype.forEach.call(doc.querySelectorAll("entry"), function (entry) {
          var titleEl = entry.querySelector("title");
          var linkEl = entry.querySelector('link[rel="alternate"]') || entry.querySelector("link");
          var dateEl = entry.querySelector("published") || entry.querySelector("updated");
          if (!titleEl || !linkEl || !dateEl) return;

          var title = decode(titleEl.textContent);
          var url = linkEl.getAttribute("href");
          var date = new Date(dateEl.textContent);
          if (!title || !/^https:\/\//.test(url) || isNaN(date)) return;

          // Une série (« Titre — épisode ») n'occupe qu'une ligne : son épisode le plus récent.
          var series = title.split(" — ")[0];
          if (title.indexOf(" — ") > -1) {
            if (seenSeries[series]) return;
            seenSeries[series] = true;
          }
          posts.push({ title: title, url: url, date: date });
        });

        posts.sort(function (a, b) { return b.date - a.date; });
        posts = posts.slice(0, limit);
        if (!posts.length) return;

        var fragment = document.createDocumentFragment();
        posts.forEach(function (post) {
          var li = document.createElement("li");
          var time = document.createElement("time");
          time.setAttribute("datetime", post.date.toISOString().slice(0, 10));
          time.textContent = dateFormat.format(post.date);
          var a = document.createElement("a");
          a.href = post.url;
          a.textContent = post.title;
          li.appendChild(time);
          li.appendChild(a);
          fragment.appendChild(li);
        });
        list.replaceChildren(fragment);
      })
      .catch(function () {
        // On garde la liste écrite dans la page.
      });
  }

  // ---------- Copier l'adresse e-mail ----------

  var copyButton = document.querySelector(".copy-btn[data-copy]");
  var copyStatus = document.querySelector(".copy-status");
  if (copyButton && navigator.clipboard && window.isSecureContext) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", function () {
      navigator.clipboard.writeText(copyButton.getAttribute("data-copy")).then(
        function () {
          if (copyStatus) copyStatus.textContent = "Adresse copiée.";
          copyButton.textContent = "Copiée ✓";
          setTimeout(function () {
            copyButton.textContent = "Copier l'adresse";
            if (copyStatus) copyStatus.textContent = "";
          }, 2500);
        },
        function () {
          if (copyStatus) copyStatus.textContent = "La copie a échoué : sélectionnez l'adresse ci-dessus.";
        }
      );
    });
  }
})();
