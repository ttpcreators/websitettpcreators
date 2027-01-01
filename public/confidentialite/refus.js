/* « Ne pas suivre mes visites » : le lien en bas des mails de l'agence arrive ici avec le code de la personne
   (?c=…). Un clic sur le bouton efface ce qui a été noté et arrête le suivi (fonction SQL lien_refus). Rien ne
   part sans ce clic : un antivirus qui ouvre le lien ne refuse pas à sa place. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), code = q.get("c") || "";
  if (!/^[0-9a-f]{12}$/.test(code)) return;
  history.replaceState(null, "", location.pathname + location.hash);
  var CLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppenZnZ3ppZ2dzd2hyYnV5aHVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5Mzk2NjcsImV4cCI6MjA5ODUxNTY2N30.5nB-lhwwasTyKKYAyO0m79gcu6xAg5b0oH2uobUcvQU";
  var TEXTES = {
    refus: ["C'est noté : vos visites ne sont plus suivies, et ce qui avait été noté est effacé.", "Cela n'a pas marché. Réessayez dans un instant, ou écrivez à partnerships@ttpcreators.pro."],
    refusal: ["Done: your visits are no longer tracked, and what was noted has been deleted.", "It didn't work. Try again in a moment, or write to partnerships@ttpcreators.pro."],
  };
  Object.keys(TEXTES).forEach(function (id) {
    var zone = document.getElementById(id);
    if (!zone) return;
    var bouton = zone.querySelector("button"), texte = zone.querySelector("[role=status]");
    bouton.hidden = false;
    bouton.onclick = function () {
      bouton.disabled = true;
      fetch("https://zizvggziggswhrbuyhuo.supabase.co/rest/v1/rpc/lien_refus", {
        method: "POST", credentials: "omit", referrerPolicy: "no-referrer",
        headers: { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" },
        body: JSON.stringify({ p_code: code }),
      }).then(function (r) {
        if (!r.ok) throw 0;
        document.querySelectorAll(".refus button").forEach(function (b) { b.hidden = true; });
        texte.textContent = TEXTES[id][0];
      }).catch(function () { bouton.disabled = false; texte.textContent = TEXTES[id][1]; });
    };
  });
  // L'ancre est lue avant que le bouton s'affiche : la page se replace dessus.
  var cible = document.getElementById(location.hash.slice(1) === "openings" ? "refusal" : "refus");
  if (cible) setTimeout(function () { cible.scrollIntoView({ block: "center" }); }, 100);
})();
