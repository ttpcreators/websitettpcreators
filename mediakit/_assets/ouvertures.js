/* Ouvertures des media kits. Deux choses séparées :
   1. Le compteur sans nom (Marc, 16 déc. 2026) : après 5 secondes de page regardée, seul le nom du créateur
      part, et la base ajoute 1 au jour en cours. Jamais rapproché d'un contact.
   2. Le lien envoyé par mail (Gianni et Marc, 1er janv. 2027) : il porte un code (« ?c=… »), propre à la
      personne qui l'a reçu. Après 5 secondes ET un vrai geste (un antivirus ouvre la page, il ne la lit
      pas), le code et le nom de la page partent. Le code est retiré de l'adresse : un lien recopié vers un
      collègue ne porte pas le nom d'un autre.
   Jamais de cookie posé chez un visiteur, d'adresse IP, d'appareil ni de page d'origine. « Ne pas me suivre » est respecté.
   Information et refus : /confidentialite/#ouvertures. Règles : docs/suivi-liens.md de ttp-suite-react. */
(function () {
  "use strict";
  var RPC = "https://zizvggziggswhrbuyhuo.supabase.co/rest/v1/rpc/";
  var CLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppenZnZ3ppZ2dzd2hyYnV5aHVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5Mzk2NjcsImV4cCI6MjA5ODUxNTY2N30.5nB-lhwwasTyKKYAyO0m79gcu6xAg5b0oH2uobUcvQU";
  var ATTENTE = 5000;

  var q = new URLSearchParams(location.search);
  // Visite depuis l'app de l'agence ou d'un créateur : repère lu puis retiré, pour que l'adresse
  // copiée ensuite vers une marque soit la bonne.
  var interne = q.has("interne");
  var code = /^[0-9a-f]{12}$/.test(q.get("c") || "") ? q.get("c") : "";
  if ((interne || q.has("c")) && history.replaceState) {
    q.delete("interne");
    q.delete("c");
    var reste = q.toString();
    history.replaceState(null, "", location.pathname + (reste ? "?" + reste : "") + location.hash);
  }
  // L'appareil d'un membre de l'agence ou d'un créateur (il a ouvert un media kit depuis TTP Suite) : il
  // relit les mails envoyés, ses ouvertures ne sont pas celles de la marque.
  var maison = interne;
  try {
    if (interne) localStorage.setItem("ttp-maison", "1");
    else maison = localStorage.getItem("ttp-maison") === "1";
  } catch (e) {}
  // Même repère, posé par TTP Suite (app.ttpcreators.pro) à chaque connexion.
  if (/(?:^|; )ttp-maison=1(?:;|$)/.test(document.cookie)) maison = true;

  var nom = (window.MK || {}).name;
  var page = /^\/mediakit\/([a-z0-9-]{1,80})(?:\/ugc)?(?:\/en)?\/?(?:index\.html)?$/.exec(location.pathname);
  var ici = /^(www\.)?ttpcreators\.pro$/.test(location.hostname); // ni le rendu des PDF, ni un essai local
  var cadre = window.top !== window.self; // aperçu dans l'espace créateur
  var robot = navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|whatsapp/i.test(navigator.userAgent);
  // Le visiteur a demandé à ne pas être suivi : même anonyme, on ne compte pas.
  var refus = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  if (!ici || interne || cadre || robot || refus || q.has("og") || q.has("theme")) return;
  var suivre = code && page && !maison;
  if (!nom && !suivre) return;

  function envoyer(fonction, corps) {
    try {
      fetch(RPC + fonction, {
        method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
        headers: { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      }).catch(function () {});
    } catch (e) {}
  }

  // Un créateur ouvert depuis le media kit de l'agence : la même personne, son code suit le lien.
  if (suivre) {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a || a.origin !== location.origin || !/^\/mediakit\/[a-z0-9-]+(?:\/ugc)?(?:\/en)?\/?$/.test(a.pathname) || a.pathname === location.pathname) return;
      var u = new URL(a.href);
      u.searchParams.set("c", code);
      a.href = u.href;
      setTimeout(function () { u.searchParams.delete("c"); a.href = u.href; }, 1000);
    }, true);
  }

  var vu = 0, depuis = 0, minuterie = 0, lue = false, geste = false, note = false;
  function noter() {
    if (!suivre || note || !lue || !geste) return;
    note = true;
    envoyer("lien_ouvert", { p_code: code, p_page: "mediakit/" + page[1] });
  }
  var GESTES = ["scroll", "pointermove", "pointerdown", "touchstart", "keydown"];
  function bouge(e) {
    if (!e.isTrusted) return;
    geste = true;
    GESTES.forEach(function (g) { removeEventListener(g, bouge, true); });
    noter();
  }
  if (suivre) GESTES.forEach(function (g) { addEventListener(g, bouge, { passive: true, capture: true }); });

  function compter() {
    document.removeEventListener("visibilitychange", regarder);
    if (nom) envoyer("mediakit_ouverture", { p_nom: nom });
    lue = true;
    noter();
  }
  // Seul le temps où la page est affichée compte (un onglet ouvert en fond n'est pas une lecture).
  function regarder() {
    clearTimeout(minuterie);
    if (document.visibilityState === "visible") {
      depuis = Date.now();
      minuterie = setTimeout(compter, Math.max(0, ATTENTE - vu));
    } else if (depuis) { vu += Date.now() - depuis; depuis = 0; }
  }
  document.addEventListener("visibilitychange", regarder);
  regarder();
})();
