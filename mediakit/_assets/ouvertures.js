/* Compteur anonyme des media kits (choix de Marc, 16 déc. 2026).
   Après 5 secondes de page regardée, dit à TTP Suite « ce kit a été ouvert » : seul le nom du
   créateur part, et la base ajoute 1 au jour en cours. Aucun cookie, rien d'écrit sur l'appareil,
   aucun identifiant, aucune page d'origine. NE JAMAIS y ajouter d'information sur le visiteur ni de
   code propre à une marque : il faudrait alors son accord (EDPB 2/2023, § 49 à 51 ; CNIL).
   Information du visiteur : /confidentialite/#ouvertures. */
(function () {
  "use strict";
  var URL_COMPTEUR = "https://zizvggziggswhrbuyhuo.supabase.co/rest/v1/rpc/mediakit_ouverture";
  var CLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppenZnZ3ppZ2dzd2hyYnV5aHVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5Mzk2NjcsImV4cCI6MjA5ODUxNTY2N30.5nB-lhwwasTyKKYAyO0m79gcu6xAg5b0oH2uobUcvQU";
  var ATTENTE = 5000;

  var q = new URLSearchParams(location.search);
  // Visite depuis l'app de l'agence ou d'un créateur : repère lu puis retiré, pour que l'adresse
  // copiée ensuite vers une marque soit la bonne.
  var interne = q.has("interne");
  if (interne && history.replaceState) {
    q.delete("interne");
    var reste = q.toString();
    history.replaceState(null, "", location.pathname + (reste ? "?" + reste : "") + location.hash);
  }
  var nom = (window.MK || {}).name;
  var ici = /^(www\.)?ttpcreators\.pro$/.test(location.hostname); // ni le rendu des PDF, ni un essai local
  var cadre = window.top !== window.self; // aperçu dans l'espace créateur
  var robot = navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|whatsapp/i.test(navigator.userAgent);
  // Le visiteur a demandé à ne pas être suivi : même anonyme, on ne compte pas.
  var refus = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  if (!nom || !ici || interne || cadre || robot || refus || q.has("og") || q.has("theme")) return;

  var vu = 0, depuis = 0, minuterie = 0;
  function compter() {
    document.removeEventListener("visibilitychange", suivre);
    try {
      fetch(URL_COMPTEUR, {
        method: "POST", credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
        headers: { apikey: CLE, Authorization: "Bearer " + CLE, "Content-Type": "application/json" },
        body: JSON.stringify({ p_nom: nom }),
      }).catch(function () {});
    } catch (e) {}
  }
  // Seul le temps où la page est affichée compte (un onglet ouvert en fond n'est pas une lecture).
  function suivre() {
    clearTimeout(minuterie);
    if (document.visibilityState === "visible") {
      depuis = Date.now();
      minuterie = setTimeout(compter, Math.max(0, ATTENTE - vu));
    } else if (depuis) { vu += Date.now() - depuis; depuis = 0; }
  }
  document.addEventListener("visibilitychange", suivre);
  suivre();
})();
