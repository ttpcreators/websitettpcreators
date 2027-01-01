/* ============================================================================
 * Media kit créateur — moteur de rendu, direction « Éditorial » (2026-10-05).
 * Le shell (mediakit/<slug>/index.html) bake window.MK (donnée COMPLÈTE) → rendu
 * immédiat et PDF déterministe ; puis lecture de public_mediakit (anon) pour
 * rafraîchir la page web. Une section = une page 16:9 (voir kit-editorial.css).
 * Règle : aucune case vide ni « — » : une donnée absente = la ligne disparaît.
 * ========================================================================== */
(function () {
  "use strict";
  var SB_URL = "https://zizvggziggswhrbuyhuo.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppenZnZ3ppZ2dzd2hyYnV5aHVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5Mzk2NjcsImV4cCI6MjA5ODUxNTY2N30.5nB-lhwwasTyKKYAyO0m79gcu6xAg5b0oH2uobUcvQU";
  var d = document.documentElement;
  // Langue de la page (mk-i18n.js, chargé avant) : FR par défaut, EN sur les pages /en/.
  var I = window.MKI18N || { en: false, locale: "fr-FR", val: function (s) { return s; }, L: function (fr) { return fr; },
    list: function (xs) { return xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " et " + xs[xs.length - 1]; } };
  var EN = !!I.en, L = I.L, tv = I.val;

  // Thème choisi dans l'app (mediakit.theme) ; ?theme=<nom> = aperçu.
  var THEMES = ["blanc", "bordeaux", "sauge", "ivoire", "minuit"];
  var themePreview = (function () { try { return new URLSearchParams(location.search).get("theme"); } catch (e) { return null; } })();
  // ?og=1 : carte d'aperçu de partage 1200×630 (WhatsApp, iMessage, LinkedIn…), capturée en
  // image par la CI (_render_pdfs.py → apercu-<build>.jpg, déclarée en og:image par le shell).
  var OG = (function () { try { return new URLSearchParams(location.search).get("og") === "1"; } catch (e) { return false; } })();
  if (OG) d.classList.add("og");
  function applyTheme(t) {
    var v = themePreview || t;
    if (THEMES.indexOf(v) >= 0 && v !== "blanc") d.setAttribute("data-mk-theme", v);
    else d.removeAttribute("data-mk-theme");
  }

  // Logos officiels des réseaux (mêmes tracés que src/components/icons.jsx), en couleur du texte.
  var PLAT_ICON = {
    instagram: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    tiktok: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    youtube: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  };
  function platIcon(k) {
    return PLAT_ICON[k] ? '<svg class="pico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="' + PLAT_ICON[k] + '"/></svg>' : "";
  }
  var PLAT_LABEL = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", snapchat: "Snapchat", x: "X" };
  // Lignes affichées sous le grand chiffre (abonnés), dans cet ordre, seulement si remplies.
  var PLAT_ROWS_FR = {
    instagram: [["Comptes touchés, 30 jours", "impressions30j"], ["Vues des réels, 30 jours", "views30j"], ["Taux d'engagement", "er"], ["Non-abonnés touchés", "nonFollowersPct"], ["Tranche d'âge principale", "ageBracket"], ["Vues moyennes par réel", "avgViews"], ["Vues moyennes par story", "avgStoryViews"], ["Meilleur format", "bestFormatPct"]],
    tiktok: [["Vues, 30 jours", "views30j"], ["Taux d'engagement", "er"], ["Nouveaux spectateurs, 30 jours", "newViewers30j"], ["J'aime cumulés", "likesTotal"], ["Tranche d'âge principale", "ageBracket"], ["Vues moyennes par vidéo", "avgViews"], ["J'aime moyens par vidéo", "avgLikes"]],
    youtube: [["Vues, 30 jours", "views30j"], ["Taux d'engagement", "er"], ["Abonnés gagnés, 30 jours", "newViewers30j"], ["Heures de visionnage", "watchHours"], ["Tranche d'âge principale", "ageBracket"], ["Vues moyennes par vidéo", "avgViews"]],
    snapchat: [["Vues de story, 30 jours", "views30j"], ["Taux d'engagement", "er"], ["Abonnés gagnés, 30 jours", "newViewers30j"], ["Portée", "reach"], ["Tranche d'âge principale", "ageBracket"]],
    x: [["Impressions, 30 jours", "impressions30j"], ["Taux d'engagement", "er"], ["Tranche d'âge principale", "ageBracket"]],
  };
  var PLAT_ROWS_EN = {
    instagram: [["Accounts reached, 30 days", "impressions30j"], ["Reel views, 30 days", "views30j"], ["Engagement rate", "er"], ["Non-followers reached", "nonFollowersPct"], ["Main age group", "ageBracket"], ["Average views per Reel", "avgViews"], ["Average views per Story", "avgStoryViews"], ["Best format", "bestFormatPct"]],
    tiktok: [["Views, 30 days", "views30j"], ["Engagement rate", "er"], ["New viewers, 30 days", "newViewers30j"], ["Total likes", "likesTotal"], ["Main age group", "ageBracket"], ["Average views per video", "avgViews"], ["Average likes per video", "avgLikes"]],
    youtube: [["Views, 30 days", "views30j"], ["Engagement rate", "er"], ["Subscribers gained, 30 days", "newViewers30j"], ["Watch time (hours)", "watchHours"], ["Main age group", "ageBracket"], ["Average views per video", "avgViews"]],
    snapchat: [["Story views, 30 days", "views30j"], ["Engagement rate", "er"], ["Subscribers gained, 30 days", "newViewers30j"], ["Reach", "reach"], ["Main age group", "ageBracket"]],
    x: [["Impressions, 30 days", "impressions30j"], ["Engagement rate", "er"], ["Main age group", "ageBracket"]],
  };
  var PLAT_ROWS = EN ? PLAT_ROWS_EN : PLAT_ROWS_FR;
  var PLAT_INTRO = EN ? {
    instagram: "Authentic, carefully crafted content, designed to build a lasting bond with a loyal community.",
    tiktok: "Short, spontaneous formats, driven by an engaged and fast-growing audience.",
    youtube: "Long-form content that builds trust with an attentive audience.",
    snapchat: "Everyday closeness, with a direct and highly engaged connection.",
    x: "Responsive takes on the topics of the moment.",
  } : {
    instagram: "Une création à la fois authentique et soignée, pensée pour tisser un lien durable avec une communauté fidèle.",
    tiktok: "Des formats courts et spontanés, portés par une audience engagée et en pleine croissance.",
    youtube: "Un format long qui installe une relation de confiance avec une audience attentive.",
    snapchat: "Une proximité au quotidien, avec un lien direct et très engagé.",
    x: "Une prise de parole réactive sur les sujets du moment.",
  };
  var RATES_NOTE = L("Tarifs indicatifs hors taxes. Des packs sur mesure sont proposés selon le dispositif.",
    "Indicative rates, excluding VAT. Custom packages are available depending on the campaign.");
  var NAME_OVERRIDES = { "lucie botans": "LUCIE BOTS" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function has(v) { return v != null && String(v).trim() !== ""; }
  function arr(a) { return Array.isArray(a) && a.length ? a : null; }
  function num(v) {
    var s = String(v == null ? "" : v).trim().toLowerCase().replace(/[\s  ]/g, "").replace(",", ".");
    var m = /^(-?[\d.]+)(k|m)?/.exec(s);
    if (!m) return NaN;
    var n = parseFloat(m[1]);
    if (m[2] === "k") n *= 1e3;
    if (m[2] === "m") n *= 1e6;
    return n;
  }
  function frNum(n, digits) {
    try { return n.toLocaleString(I.locale, { maximumFractionDigits: digits == null ? 1 : digits }); } catch (e) { return String(n); }
  }
  // Grands nombres (format voulu par Marc) : 1 300 → « 1,3K », 45 800 → « 45,8K », 919 000 → « 919K »,
  // 1 000 000 → « 1M », 2,4 milliards → « 2,4Md ». Une décimale sous 100, unité collée.
  function compactParts(n) {
    if (!isFinite(n)) return null;
    // En anglais : « 1.3K », « 2.4B ».
    var a = Math.abs(n), sign = n < 0 ? "-" : "", units = [[1e9, EN ? "B" : "Md"], [1e6, "M"], [1e3, "K"]];
    function one(x) { var s = String(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10); return EN ? s : s.replace(".", ","); }
    for (var i = 0; i < units.length; i++) {
      if (a < units[i][0] && Math.round(a) < units[i][0]) continue;
      var x = a / units[i][0], r = x >= 100 ? Math.round(x) : Math.round(x * 10) / 10;
      if (r >= 1000 && i > 0) return { n: sign + one(a / units[i - 1][0]), u: units[i - 1][1] };
      return { n: sign + one(x), u: units[i][1] };
    }
    return { n: sign + String(Math.round(a)), u: "" };
  }
  function compact(v) { return compactParts(num(v)); }
  function compactTxt(v) { var c = compact(v); return c ? c.n + c.u : ""; }
  // "7,80%" → "7,80 %" ; "79.7" → "79,7 %"
  function pct(v) {
    var s = String(v == null ? "" : v).trim();
    if (!s) return "";
    var n = num(s.replace("%", ""));
    if (!isFinite(n)) return s;
    // Anglais : "7.80%" (point décimal, sans espace).
    if (EN) { var r = s.replace("%", "").trim().replace(",", "."); return (/^[\d.]+$/.test(r) ? r : frNum(n)) + "%"; }
    var raw = s.replace("%", "").trim().replace(".", ",");
    return (/^[\d,]+$/.test(raw) ? raw : frNum(n)) + " %";
  }
  // Valeur d'une ligne de plateforme : %, grands nombres compacts, tranche d'âge, texte.
  function fmtVal(key, v) {
    var s = String(v).trim();
    if (/er$|Pct$/.test(key) && key !== "bestFormatPct") return pct(s);
    if (key === "ageBracket") return s.replace(/\s*-\s*/, "–") + (/\d$/.test(s) && !EN ? " ans" : "");
    if (/^[\d\s.,  ]+[km]?$/i.test(s)) return compactTxt(s);
    return s;
  }
  function titleCase(n) {
    var s = String(n || "").trim();
    if (s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function displayName(n) { return titleCase(NAME_OVERRIDES[String(n || "").trim().toLowerCase()] || n); }
  function firstName(n) { return String(n || "").trim().split(/\s+/)[0] || ""; }
  function monthFR() {
    try { var s = new Date().toLocaleDateString(I.locale, { month: "long", year: "numeric" }); return s.charAt(0).toUpperCase() + s.slice(1); } catch (e) { return ""; }
  }
  function profileUrl(handle, platform) {
    var h = String(handle || "").replace(/^@/, "").trim(), p = String(platform || "").toLowerCase();
    if (p.indexOf("tiktok") >= 0) return "https://www.tiktok.com/@" + h;
    if (p.indexOf("youtube") >= 0) return "https://youtube.com/@" + h;
    if (p.indexOf("snap") >= 0) return "https://www.snapchat.com/add/" + h;
    if (p === "x" || p.indexOf("twitter") >= 0) return "https://x.com/" + h;
    return "https://instagram.com/" + h;
  }
  function fmtPrice(v) {
    var s = String(v == null ? "" : v).trim();
    var m = /^([\d\s.,  ]+)\s*(€|eur)?\s*(ht)?$/i.exec(s);
    if (!m) return { amount: s, ht: false };
    var n = num(m[1]);
    if (!isFinite(n) || !n) return { amount: s, ht: false };
    return { amount: EN ? "€" + frNum(n, 2) : frNum(n, 2) + " €", ht: true };
  }
  function bg(url) { return url ? ' style="background-image:url(&quot;' + esc(url) + '&quot;)"' : ""; }

  // Aperçu des comptes (vue public_mediakit, clé `apercus`) : seulement des chemins d'image
  // du bucket public et des liens vers Instagram / TikTok ; tout le reste est ignoré.
  var IMG_RE = { instagram: /^feed\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.jpg$/, tiktok: /^tt\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.jpg$/ };
  var URL_RE = { instagram: /^https:\/\/(www\.)?instagram\.com\//, tiktok: /^https:\/\/(www\.)?tiktok\.com\// };
  var HANDLE_RE = /^[A-Za-z0-9._]{2,30}$/;
  // Un compte par réseau dès qu'un pseudo est connu : celui de la connexion (aperçu), sinon
  // celui de la fiche (`reseaux`, vue public_mediakit), sinon le pseudo principal du kit.
  // Les derniers posts s'ajoutent seulement s'il y en a au moins 3.
  function apercus(mk, row, platforms) {
    var a = mk.apercus || {}, res = mk.reseaux || {}, out = [];
    var main = String((row && row.platform) || "instagram").toLowerCase();
    var mainHandle = String(mk.handle || (row && row.handle) || "").replace(/^@/, "").trim();
    ["instagram", "tiktok"].forEach(function (k) {
      var x = a[k] || {};
      var handle = [x.username, res[k], main.indexOf(k) >= 0 ? mainHandle : ""].map(function (h) { return String(h || "").replace(/^@/, "").trim(); })
        .filter(function (h) { return HANDLE_RE.test(h); })[0];
      var pl = platforms.filter(function (p) { return p.key === k; })[0];
      if (!handle || !(pl || res[k] || x.username)) return;
      var items = (Array.isArray(x.items) ? x.items : []).filter(function (it) {
        return it && IMG_RE[k].test(String(it.img || "")) && URL_RE[k].test(String(it.url || ""));
      }).slice(0, 6);
      var f = num(x.followers);
      out.push({ key: k, username: handle, followers: isFinite(f) && f > 0 ? f : num(pl && pl.followers), posts: num(x.posts), likes: num(x.likes),
        avatar: k === "tiktok" && IMG_RE.tiktok.test(String(x.avatar || "")) ? x.avatar : null, items: items.length >= 3 ? items : [] });
    });
    return out;
  }
  // Images déjà réduites par le site à chaque mise en ligne (scripts/images_reduites.py). Jamais réduites par
  // Supabase (« render/image ») : 100 images différentes par mois comprises, dépassé en janvier 2027.
  // Image pas encore réduite (post tout neuf) : l'écoute ci-dessous remet l'originale.
  function storageImg(path) { return "/images/560/avatars/" + path + ".webp"; }
  function storageOriginal(path) { return SB_URL + "/storage/v1/object/public/avatars/" + path; }
  document.addEventListener("error", function (e) {
    var t = e.target, m = t && t.tagName === "IMG" && /\/images\/560\/avatars\/([A-Za-z0-9_.\/-]+)\.webp$/.exec(t.src);
    if (m) t.src = storageOriginal(m[1]);
  }, true);

  function normalize(row) {
    var mk = (row && row.mediakit) || {}, au = mk.audience || {};
    var platforms = (arr(mk.platforms) || []).filter(function (p) { return p && p.key; });
    return {
      name: displayName((row && row.name) || ""),
      handle: String(mk.handle || (row && row.handle) || "").replace(/^@/, ""),
      platform: String((row && row.platform) || "instagram").toLowerCase(),
      photoUrl: (row && row.photo_url) || null,
      // En anglais : la bio anglaise saisie dans l'app ; sans elle, pas de bio (jamais de français).
      bio: String((EN ? (I.bioEn ? I.bioEn(mk) : mk.bioEn) : mk.bio) || "").trim(),
      tags: (arr(mk.tags) || []).map(function (t) { return tv(String(t).trim()); }).filter(Boolean),
      audience: { age: arr(au.age) || [], gender: au.gender || {}, pays: arr(au.pays) || [], villes: arr(au.villes) || [], formats: arr(au.formats) || [] },
      platforms: platforms,
      brands: (arr(mk.brands) || []).filter(function (b) { return b && has(b.name); }),
      photos: mk.photos || {},
      statsShots: (arr(mk.statsShots) || []).filter(Boolean),
      // Tarifs jamais publiés (décision de Marc, 5 déc. 2026), même si la fiche ne les masque pas.
      rates: [],
      ratesNote: EN ? (has(mk.ratesNoteEn) ? mk.ratesNoteEn : RATES_NOTE) : (has(mk.ratesNote) ? mk.ratesNote : RATES_NOTE),
      // Adresse mail du créateur chez l'agence (son alias, ajouté par la vue public_mediakit).
      // Seulement une adresse @ttpcreators.pro : jamais une adresse perso.
      apercus: apercus(mk, row, platforms),
      aliasMail: /^[^@\s"<>]+@ttpcreators\.pro$/i.test(String(mk.aliasMail || "").trim()) ? String(mk.aliasMail).trim().toLowerCase() : "",
    };
  }

  // ── 1 · Couverture ─────────────────────────────────────────────────────────
  function coverFigs(data) {
    var figs = [], pls = data.platforms;
    var withF = pls.filter(function (p) { return isFinite(num(p.followers)); });
    if (withF.length) {
      var total = withF.reduce(function (a, p) { return a + num(p.followers); }, 0);
      var names = withF.map(function (p) { return PLAT_LABEL[p.key] || p.key; });
      figs.push([compactTxt(total), EN ? "followers" + (names.length > 1 ? ", " + I.list(names) : " on " + names[0])
        : "abonnés" + (names.length > 1 ? ", " + names.join(" et ") : " sur " + names[0])]);
    }
    var withEr = pls.filter(function (p) { return isFinite(num(String(p.er || "").replace("%", ""))); })
      .sort(function (a, b) { return num(String(b.er).replace("%", "")) - num(String(a.er).replace("%", "")); });
    if (withEr.length) figs.push([pct(withEr[0].er), L("d'engagement sur ", "engagement on ") + (PLAT_LABEL[withEr[0].key] || withEr[0].key)]);
    for (var i = 0; i < pls.length && figs.length < 3; i++) {
      var p = pls[i];
      if (has(p.impressions30j)) { figs.push([compactTxt(p.impressions30j), EN ? (PLAT_LABEL[p.key] || "") + " impressions, 30 days" : "impressions " + (PLAT_LABEL[p.key] || "") + ", 30 jours"]); break; }
      if (has(p.views30j)) { figs.push([compactTxt(p.views30j), EN ? (PLAT_LABEL[p.key] || "") + " views, 30 days" : "vues " + (PLAT_LABEL[p.key] || "") + ", 30 jours"]); break; }
    }
    return figs.filter(function (f) { return f[0]; }).slice(0, 3);
  }
  function buildCover(data) {
    var parts = data.name.split(/\s+/), first = parts[0] || "", rest = parts.slice(1).join(" ");
    var meta = [];
    if (has(data.handle)) meta.push('<a href="' + esc(profileUrl(data.handle, data.platform)) + '" target="_blank" rel="noreferrer">@' + esc(data.handle) + "</a>");
    data.tags.forEach(function (t) { meta.push(esc(t)); });
    var bio = data.bio ? '<div class="bio">' + data.bio.split(/\n\s*\n+/).map(function (p) { return "<p>" + esc(p.trim()).replace(/\n/g, "<br>") + "</p>"; }).join("") + "</div>" : "";
    var figs = coverFigs(data);
    var figsHTML = figs.length ? '<div class="figs">' + figs.map(function (f) { return "<div><b class=\"tnum\">" + esc(f[0]) + "</b>" + esc(f[1]) + "</div>"; }).join("") + "</div>" : "";
    return '<section class="pg p-cover">' +
      '<div class="ph" role="img" aria-label="' + esc(data.name) + '"' + bg(data.photos.hero || data.photoUrl) + "></div>" +
      '<div class="txt"><p class="kicker">TTP Creators · Media kit · <span class="js-month">' + monthFR() + "</span></p>" +
      '<h1 class="name">' + esc(first) + (rest ? "<i>" + esc(rest) + "</i>" : "") + "</h1>" +
      (meta.length ? '<p class="meta">' + meta.join(" · ") + "</p>" : "") + bio + figsHTML + "</div></section>";
  }

  // ── 2 · Plateformes (2 par page) ───────────────────────────────────────────
  function platCol(p, solo) {
    var label = PLAT_LABEL[p.key] || p.key;
    var big = compact(p.followers);
    var rows = (PLAT_ROWS[p.key] || PLAT_ROWS.instagram).filter(function (r) { return has(p[r[1]]); })
      .map(function (r) {
        // « Meilleur format » : soit un nom (« Réels »), soit la part des réels en % (« 67 »).
        if (r[1] === "bestFormatPct" && isFinite(num(String(p[r[1]]).replace("%", "")))) return [L("Part des réels", "Share of Reels"), pct(p[r[1]])];
        return [r[0], r[1] === "bestFormatPct" ? tv(String(p[r[1]]).trim()) : fmtVal(r[1], p[r[1]])];
      }).filter(function (r) { return r[1]; })
      .slice(0, solo ? 6 : 5);
    return '<div class="col"><h3>' + platIcon(p.key) + esc(label) + "</h3>" +
      (solo && PLAT_INTRO[p.key] ? '<p class="intro">' + esc(PLAT_INTRO[p.key]) + "</p>" : "") +
      (big ? '<div class="big tnum">' + esc(big.n) + (big.u ? "<small>" + big.u + "</small>" : "") + '</div><div class="under">' + L("abonnés", "followers") + "</div>" : "") +
      (rows.length ? "<dl>" + rows.map(function (r) { return "<div><dt>" + esc(r[0]) + '</dt><dd class="tnum">' + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" : "") +
      "</div>";
  }
  function buildPlatforms(data) {
    var pls = data.platforms.filter(function (p) { return has(p.followers) || PLAT_ROWS[p.key] && PLAT_ROWS[p.key].some(function (r) { return has(p[r[1]]); }); });
    if (!pls.length) return "";
    var photo = data.photos.contact || data.photos.hero || data.photoUrl, out = "";
    for (var i = 0; i < pls.length; i += 2) {
      var pair = pls.slice(i, i + 2), solo = pair.length === 1;
      // Portrait à côté d'un seul réseau ; à deux, la colonne trop étroite coupait le visage.
      out += '<section class="pg p-plat' + (solo ? " solo" : "") + '">' + pair.map(function (p) { return platCol(p, solo); }).join("") +
        (solo ? '<div class="ph" role="img" aria-label="Portrait"' + bg(photo) + "></div>" : "") + "</section>";
    }
    return out;
  }

  // ── 3 · Audience ───────────────────────────────────────────────────────────
  // Une ligne par tranche : libellé, part en %, et une barre proportionnelle à la plus grande
  // part du groupe (lecture d'un coup d'œil, comme un graphique).
  function rows(list, key) {
    var ok = list.filter(function (r) { return r && has(r[key]) && has(r.pct) && isFinite(num(r.pct)); });
    if (!ok.length) return "";
    var max = ok.reduce(function (m, r) { return Math.max(m, num(r.pct)); }, 0) || 1;
    return '<div class="bars">' + ok.map(function (r, i) {
      var label = tv(String(r[key]).trim()).replace(/\s*-\s*/, "–");
      if (/^Reunion$/i.test(label)) label = "La Réunion";
      if (key === "label" && /^\d+–\d+$|^\d+\+$/.test(label) && !EN) label += " ans";
      var w = Math.max(2, Math.round(num(r.pct) / max * 100));
      return '<div class="brow' + (num(r.pct) === max ? " top" : "") + '"><div class="bl"><span>' + esc(label) + '</span><b class="tnum">' + esc(pct(r.pct)) + "</b></div>" +
        '<span class="track"><i style="width:' + w + '%"></i></span></div>';
    }).join("") + "</div>";
  }
  function buildAudience(data) {
    var a = data.audience, cols = [];
    var gf = a.gender.femmes, gh = a.gender.hommes;
    if (has(gf) && !has(gh)) gh = String(Math.max(0, 100 - num(gf)));
    else if (has(gh) && !has(gf)) gf = String(Math.max(0, 100 - num(gh)));
    // Colonne 1 : genre puis âge ; colonne 2 : pays ; colonne 3 : villes puis formats.
    var c1 = "", c2 = "", c3 = "";
    if (isFinite(num(gf)) && isFinite(num(gh)) && (has(gf) || has(gh))) {
      var f = num(gf), h = num(gh), tot = (f + h) || 1;
      c1 += "<h4>" + L("Genre", "Gender") + '</h4><div class="gender">' +
        '<div class="gfigs"><div class="gf"><b class="tnum">' + esc(pct(String(f))) + "</b>" + L("femmes", "women") + "</div>" +
        '<div class="gh"><b class="tnum">' + esc(pct(String(h))) + "</b>" + L("hommes", "men") + "</div></div>" +
        '<div class="gbar"><i style="width:' + (f / tot * 100).toFixed(1) + '%"></i></div></div>';
    }
    var rAge = rows(a.age, "label"), rPays = rows(a.pays, "name"), rVilles = rows(a.villes, "name"), rFmt = rows(a.formats, "label");
    var age = rAge ? "<h4>" + L("Âge", "Age") + "</h4>" + rAge : "";
    if (rPays) c2 += "<h4>" + L("Pays", "Countries") + "</h4>" + rPays;
    if (rVilles) c3 += "<h4>" + L("Villes", "Cities") + "</h4>" + rVilles;
    if (rFmt) c3 += '<h4 class="' + (c3 ? "gap" : "") + '">' + L("Formats regardés", "Formats watched") + "</h4>" + rFmt;
    // Sans pays ni villes, l'âge prend sa propre colonne (sinon des barres sur toute la largeur).
    if (!c2 && !c3) c2 = age;
    else if (age) c1 += c1 ? age.replace("<h4>", '<h4 class="gap">') : age;
    [c1, c2, c3].forEach(function (c) { if (c) cols.push("<div>" + c + "</div>"); });
    if (!cols.length) return "";
    var main = data.platforms.filter(function (p) { return p.key === data.platform; })[0] || data.platforms[0] || {};
    var src = PLAT_LABEL[main.key] || PLAT_LABEL[data.platform] || "Instagram";
    return '<section class="pg p-aud"><header><h3>' + L("Qui suit ", "Who follows ") + esc(firstName(data.name)) + L(", <i>et où</i>", ", <i>and where</i>") + "</h3>" +
      '<p class="kicker">' + esc(src) + L(" · 30 derniers jours", " · last 30 days") + "</p></header>" +
      '<div class="cols n' + cols.length + '">' + cols.join("") + "</div></section>";
  }

  // ── 4 · Captures (profils + statistiques), 6 au plus ───────────────────────
  function buildShots(data) {
    var items = [];
    ["instagram", "tiktok", "youtube"].forEach(function (k) {
      if (data.photos[k]) items.push([data.photos[k], EN ? PLAT_LABEL[k] + " profile" : "Profil " + PLAT_LABEL[k]]);
    });
    data.statsShots.forEach(function (u) { items.push([u, L("Statistiques", "Insights")]); });
    if (!items.length) return "";
    // 6 images par page au plus : au-delà (profils + 6 captures), une 2e page « En capture ».
    var out = "";
    for (var i = 0; i < items.length; i += 6) {
      out += '<section class="pg p-shots"><header><h3>' + L("En capture, <i>sans retouche</i>", "Screenshots, <i>unedited</i>") + "</h3>" +
        '<p class="kicker">' + L("Profils et statistiques des plateformes", "Platform profiles and insights") + "</p></header>" +
        // Hauteur des tirages : la plus grande qui laisse tenir toute la rangée dans la largeur.
        '<div class="prints" style="--fh:' + Math.min(29, ((90.8 - 2.2 * (Math.min(6, items.length - i) - 1)) / Math.min(6, items.length - i)) * 16 / 9).toFixed(2) + 'cqw">' + items.slice(i, i + 6).map(function (it) {
          return '<figure><div class="frame"><img src="' + esc(it[0]) + '" alt="' + esc(it[1]) + '" loading="lazy"></div><figcaption>' + esc(it[1]) + "</figcaption></figure>";
        }).join("") + "</div></section>";
    }
    return out;
  }

  // ── 4 bis · Ses comptes : aperçu de profil, derniers posts ─────────────────
  function buildAccounts(data) {
    var accs = data.apercus;
    if (!accs.length) return "";
    var solo = accs.length === 1;
    var anyPosts = accs.some(function (a) { return a.items.length; });
    var cards = accs.map(function (a) {
      var label = PLAT_LABEL[a.key];
      var avatar = a.key === "tiktok" && a.avatar ? storageOriginal(a.avatar) : data.photoUrl;
      var figs = [];
      if (isFinite(a.followers) && a.followers > 0) figs.push([compactTxt(a.followers), L("abonnés", "followers")]);
      if (a.key === "instagram" && isFinite(a.posts) && a.posts > 0) figs.push([compactTxt(a.posts), L("publications", "posts")]);
      if (a.key === "tiktok" && isFinite(a.likes) && a.likes > 0) figs.push([compactTxt(a.likes), L("j'aime", "likes")]);
      var link = a.key === "tiktok" ? "https://www.tiktok.com/@" + a.username : "https://www.instagram.com/" + a.username + "/";
      return '<div class="acc acc-' + a.key + '"><div class="acc-head">' +
        '<span class="acc-av ph"' + bg(avatar) + "></span>" +
        '<div class="acc-id"><h4>' + platIcon(a.key) + esc(label) + '</h4><a href="' + esc(link) + '" target="_blank" rel="noreferrer">@' + esc(a.username) + "</a></div>" +
        (figs.length ? '<div class="acc-figs">' + figs.map(function (f) { return '<div><b class="tnum">' + esc(f[0]) + "</b>" + esc(f[1]) + "</div>"; }).join("") + "</div>" : "") +
        "</div>" + (a.items.length ? "" : accEmpty(a, link, data.photos.hero || data.photoUrl)) + (a.items.length ? '<div class="acc-grid">' + a.items.map(function (it) {
          var v = num(it.views);
          return '<a class="acc-post" href="' + esc(it.url) + '" target="_blank" rel="noreferrer" aria-label="' + esc(label) + '">' +
            '<img src="' + esc(storageImg(it.img)) + '" alt="" loading="eager">' +
            (a.key === "tiktok" && isFinite(v) && v > 0 ? '<span class="acc-views tnum">' + esc(compactTxt(v)) + L(" vues", " views") + "</span>" : "") + "</a>";
        }).join("") + "</div>" : "") + "</div>";
    }).join("");
    return '<section class="pg p-accounts' + (solo ? " solo" : "") + (anyPosts ? "" : " no-posts") + '"><header><h3>' + L("Ses comptes, <i>en ce moment</i>", "Accounts, <i>right now</i>") + "</h3>" +
      '<p class="kicker">' + (anyPosts ? L("Derniers posts publiés", "Latest posts") : L("Ses profils", "Profiles")) + "</p></header>" +
      '<div class="accs">' + cards + "</div></section>";
  }

  // Profil sans posts : le pseudo en grand, un lien vers le profil et, pour TikTok, le bloc
  // officiel de TikTok chargé seulement au clic du visiteur (rien de TikTok avant : pas de
  // cookie tiers sans geste, voir /confidentialite/#tiktok).
  function accEmpty(a, link, cover) {
    var act = a.key === "tiktok"
      ? '<button type="button" class="acc-e-btn" data-tt="' + esc(a.username) + '">' + L("Voir ses vidéos", "See videos") + '</button><p class="acc-e-note">' + L("Chargées depuis TikTok", "Loaded from TikTok") + "</p>"
      : '<a class="acc-e-btn" href="' + esc(link) + '" target="_blank" rel="noreferrer">' + L("Voir le profil", "See profile") + "</a>";
    return '<div class="acc-empty' + (cover ? " has-cover" : "") + '">' + (cover ? '<span class="acc-e-img"' + bg(cover) + "></span>" : "") +
      '<div class="acc-e-txt"><p class="acc-e-h">@' + esc(a.username) + "</p>" +
      '<p class="acc-e-url">' + esc(link.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")) + "</p>" +
      '<div class="acc-e-act">' + act + "</div></div></div>";
  }

  // Bloc officiel de TikTok (profil et dernières vidéos), dans une feuille par-dessus la page.
  function openTikTok(handle) {
    if (!HANDLE_RE.test(handle)) return;
    var id = "tt-sheet-" + handle.replace(/[^A-Za-z0-9_-]/g, "_");
    var sheet = document.getElementById(id);
    if (!sheet) {
      sheet = document.createElement("div");
      sheet.id = id;
      sheet.className = "tt-sheet";
      sheet.setAttribute("role", "dialog");
      sheet.setAttribute("aria-label", "TikTok @" + handle);
      sheet.innerHTML = '<div class="tt-box"><button type="button" class="tt-close" aria-label="' + L("Fermer", "Close") + '">×</button>' +
        '<blockquote class="tiktok-embed" cite="https://www.tiktok.com/@' + esc(handle) + '" data-unique-id="' + esc(handle) + '" data-embed-type="creator" style="max-width:780px;min-width:288px;margin:0">' +
        '<section><a target="_blank" rel="noreferrer" href="https://www.tiktok.com/@' + esc(handle) + '?refer=creator_embed">@' + esc(handle) + "</a></section></blockquote></div>";
      sheet.addEventListener("click", function (e) { if (e.target === sheet || e.target.closest(".tt-close")) sheet.hidden = true; });
      document.body.appendChild(sheet);
      var sc = document.createElement("script");
      sc.src = "https://www.tiktok.com/embed.js";
      sc.async = true;
      document.body.appendChild(sc);
    }
    sheet.hidden = false;
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-tt]");
    if (b) openTikTok(b.getAttribute("data-tt"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") Array.prototype.forEach.call(document.querySelectorAll(".tt-sheet"), function (x) { x.hidden = true; });
  });

  // ── 5 · Marques et tarifs ──────────────────────────────────────────────────
  function buildBrands(data) {
    var brands = data.brands, rates = data.rates;
    if (!brands.length && !rates.length) return "";
    var left = "", right = "";
    // Peu de tarifs (jamais publiés) : la page devient une liste de marques en grand, numérotée.
    if (brands.length && !rates.length) {
      var n = brands.length, rowsN = n <= 7 ? n : Math.ceil(n / 2), size = n <= 5 ? 4.2 : n <= 7 ? 3.4 : n <= 14 ? 2.6 : 2;
      return '<section class="pg p-brands list"><div class="l"><p class="kicker">Collaborations</p><h3>' +
        (EN ? "Brands that<i>trusted " + esc(firstName(data.name)) + "</i>" : "Ces marques<i>lui ont fait confiance</i>") + "</h3></div>" +
        '<div class="r"><ol class="blist" style="--rows:' + rowsN + ";--bsize:" + size + 'cqw">' +
        brands.slice(0, 20).map(function (b, i) { return "<li><span>" + (i < 9 ? "0" : "") + (i + 1) + "</span><b>" + esc(String(b.name).trim()) + "</b></li>"; }).join("") +
        "</ol></div></section>";
    }
    if (brands.length) {
      left = '<p class="kicker">Collaborations</p><h3>' + (EN ? "Brands that trusted " + esc(firstName(data.name)) : "Ces marques lui ont fait confiance") + "</h3>" +
        '<p class="credits' + (brands.length > 12 ? " long" : "") + '">' +
        brands.map(function (b) { return "<span>" + esc(String(b.name).trim()) + "</span>"; }).join(" ") + "</p>";
    }
    if (rates.length) {
      right = '<p class="kicker">' + L("Tarifs indicatifs", "Indicative rates") + '</p><div class="rates">' + rates.map(function (r) {
        var p = fmtPrice(r.price), detail = EN ? r.detailEn : r.detail;
        return '<div class="rate">' + esc(EN && has(r.labelEn) ? r.labelEn : tv(r.label)) + '<span class="lead"></span><b class="tnum">' + esc(p.amount) + (p.ht ? "<small>" + L("HT", "excl. VAT") + "</small>" : "") + "</b></div>" +
          (has(detail) ? '<p class="rate-detail">' + esc(detail) + "</p>" : "");
      }).join("") + '</div><p class="note">' + esc(data.ratesNote) + "</p>";
    }
    var one = !left || !right;
    return '<section class="pg p-brands' + (one ? " one" : "") + '">' +
      (left ? '<div class="l">' + left + "</div>" : "") + (right ? '<div class="' + (left ? "r" : "l") + '">' + right + "</div>" : "") + "</section>";
  }

  // ── 6 · Contact ────────────────────────────────────────────────────────────
  function buildContact(data) {
    return '<section class="pg p-contact"><div class="txt"><p class="kicker">Contact</p>' +
      "<h2>" + L("Travaillons<i>ensemble</i>", "Let’s work<i>together</i>") + "</h2>" +
      '<div class="ways">' +
      '<div class="mails"><span>' + L("E-mail", "Email") + "</span>" + kitMails(data).map(function (m) { return '<a href="mailto:' + esc(m) + '">' + esc(m) + "</a>"; }).join("") + "</div>" +
      '<div><span>' + L("Téléphone", "Phone") + '</span><a class="tnum" href="tel:+33766259803">' + L("07 66 25 98 03", "+33 7 66 25 98 03") + "</a></div>" +
      '<div><span>Instagram</span><a href="https://instagram.com/ttpcreators" target="_blank" rel="noreferrer">@ttpcreators</a></div></div>' +
      '<div class="foot"><span>TTP Creators · Talent management · ' + L("Lyon et Genève", "Lyon & Geneva") + '<span class="conf"><a href="/confidentialite/#' + L("ouvertures", "openings") + '">' + L("Confidentialité", "Privacy") + "</a></span></span><span>Media kit " + esc(data.name) + ' · <span class="js-month">' + monthFR() + "</span></span></div></div>" +
      '<div class="ph" role="img" aria-label="' + esc(data.name) + '"' + bg(data.photos.contact || data.photos.hero || data.photoUrl) + "></div></section>";
  }

  // ── Adresses (demande de Marc, 18 déc. 2026) ────────────────────────────────
  // Page Contact : l'adresse du créateur, puis celle de Marc (sans alias, seule celle de Marc).
  // Pied de chaque page : l'adresse partnerships de l'agence.
  var MARC_MAIL = "marc@ttpcreators.pro", AGENCY_MAIL = "partnerships@ttpcreators.pro";
  function kitMails(data) {
    return [data.aliasMail, MARC_MAIL].filter(function (m, i, xs) { return m && xs.indexOf(m) === i; });
  }
  function pageMails() {
    return '<div class="pg-mails"><a href="mailto:' + AGENCY_MAIL + '">' + AGENCY_MAIL + "</a></div>";
  }

  function build(data) {
    return buildCover(data) + buildPlatforms(data) + buildAudience(data) + buildShots(data) + buildAccounts(data) + buildBrands(data) + buildContact(data);
  }

  // ── Aperçu de partage (?og=1) : la couverture resserrée en carte 1200×630 ───
  function buildOg(data) {
    var parts = data.name.split(/\s+/), first = parts[0] || "", rest = parts.slice(1).join(" ");
    var meta = [];
    if (has(data.handle)) meta.push("@" + esc(data.handle));
    data.tags.slice(0, 2).forEach(function (t) { meta.push(esc(t)); });
    var figs = coverFigs(data);
    return '<section class="og-card">' +
      '<div class="ph"' + bg(data.photos.hero || data.photoUrl) + "></div>" +
      '<div class="txt"><p class="kicker">TTP Creators · Media kit · ' + monthFR() + "</p>" +
      '<h1 class="name">' + esc(first) + (rest ? "<i>" + esc(rest) + "</i>" : "") + "</h1>" +
      (meta.length ? '<p class="meta">' + meta.join(" · ") + "</p>" : "") +
      (figs.length ? '<div class="figs">' + figs.map(function (f) { return '<div><b class="tnum">' + esc(f[0]) + "</b>" + esc(f[1]) + "</div>"; }).join("") + "</div>" : "") +
      "</div></section>";
  }
  // Le nom doit tenir sur la carte : on réduit la taille jusqu'à ce qu'il rentre (polices chargées).
  function fitOgName() {
    var n = kit.querySelector(".og-card .name");
    if (!n) return;
    var size = 132;
    n.style.fontSize = size + "px";
    while (size > 56 && n.scrollWidth > n.clientWidth + 1) { size -= 4; n.style.fontSize = size + "px"; }
  }

  // Bio longue : sans ça, elle pousse les chiffres contre le bord de la page, ou dehors. On élargit
  // la bio, puis on réduit le nom (jusqu'à 68 %) et la bio (jusqu'à 82 %) tant que ça ne tient pas.
  function fitCover() {
    var c = kit.querySelector(".p-cover");
    if (!c) return;
    c.classList.remove("serre");
    if (window.matchMedia && window.matchMedia("screen and (max-width: 760px) and (orientation: portrait)").matches) return;
    var txt = c.querySelector(".txt"), name = c.querySelector(".name"), kicker = c.querySelector(".kicker");
    function fits() {
      // Le bas utile s'arrête au-dessus du pied (les deux adresses), compté dans le padding.
      var w = c.clientWidth, last = txt.lastElementChild.getBoundingClientRect().bottom;
      var bottom = c.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(c).paddingBottom) || 0);
      return last <= bottom - w * 0.039 &&
        name.getBoundingClientRect().top >= kicker.getBoundingClientRect().bottom + w * 0.014;
    }
    if (!c.clientWidth || fits()) return;
    c.classList.add("serre");
    for (var k = 100; k >= 68; k -= 2) {
      c.style.setProperty("--k", k / 100);
      c.style.setProperty("--b", Math.max(k, 82) / 100);
      if (fits()) return;
    }
  }

  var kit = document.getElementById("kit"), bar = document.getElementById("progress");
  function paint(data) {
    if (OG) {
      kit.innerHTML = buildOg(data);
      fitOgName();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitOgName);
      return;
    }
    kit.innerHTML = build(data);
    var mails = pageMails(data);
    Array.prototype.forEach.call(kit.querySelectorAll(".pg"), function (pg) { pg.classList.add("has-mails"); pg.insertAdjacentHTML("beforeend", mails); });
    fitCover();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCover);
    if (data.name) document.title = data.name + " · Media kit TTP Creators";
  }
  function onScroll() {
    var h = d.scrollHeight - d.clientHeight, top = d.scrollTop || document.body.scrollTop || 0;
    if (bar) bar.style.width = (h > 0 ? (top / h) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { onScroll(); if (!OG) fitCover(); });
  window.addEventListener("load", function () { if (!OG) fitCover(); });

  // 1) Rendu immédiat depuis la donnée bakée (PDF déterministe en CI).
  var baked = window.MK || {};
  applyTheme((baked.mediakit || {}).theme);
  paint(normalize(baked));
  onScroll();

  // 1b) Bouton PDF : lien direct vers le PDF pré-rendu ; s'il manque, impression navigateur.
  (function () {
    var btn = document.getElementById("dl-pdf");
    if (!btn) return;
    var href = btn.getAttribute("href");
    try {
      fetch(href, { method: "HEAD" }).then(function (r) { if (!r.ok) throw 0; }).catch(function () {
        btn.removeAttribute("href");
        btn.removeAttribute("download");
        btn.setAttribute("role", "button");
        btn.style.cursor = "pointer";
        btn.addEventListener("click", function () { window.print(); });
      });
    } catch (e) {}
  })();

  // 2) Contenu à jour (page web) : ligne lue par NOM réel. (Pas pour l'aperçu : il doit
  // rester identique à la donnée bakée du build.)
  var name = baked.name || "";
  if (name && !OG) {
    try {
      fetch(SB_URL + "/rest/v1/public_mediakit?select=name,handle,platform,photo_url,mediakit&name=eq." + encodeURIComponent(name), {
        headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY },
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rs) { if (rs && rs.length) { applyTheme((rs[0].mediakit || {}).theme); paint(normalize(rs[0])); onScroll(); } })
        .catch(function () {});
    } catch (e) {}
  }
})();
