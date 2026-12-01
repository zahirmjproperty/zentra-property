/* ============================================================
   ZENTRA Realty — app.js
   Carian, penapis, susunan & paparan kad listing (tanpa rangka kerja).
   Data: window.LISTINGS (data/listings.js)
   ============================================================ */
(function () {
  "use strict";

  var DATA = (window.LISTINGS || []).filter(function (l) { return l.active !== false; });
  var SITE = window.SITE || {};
  var WA = SITE.whatsapp || "60122310119";

  var PAGE = 24;          // kad setiap "muat lagi"
  var shown = 0;
  var hasil = DATA.slice();

  /* ---------------- utiliti ---------------- */
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rm(n) {
    n = Number(n || 0);
    if (!n) return "";
    if (n >= 1000000) {
      var j = n / 1000000;
      return "RM" + (j % 1 === 0 ? j : j.toFixed(2).replace(/\.?0+$/, "")) + "J";
    }
    return "RM" + n.toLocaleString("en-MY");
  }
  function harga(l) {
    var lbl = l.price_label || rm(l.price);
    if (l.jenis === "SEWA" && lbl.indexOf("/") === -1) lbl += " / bulan";
    return lbl;
  }
  function img(l, w) {
    var i = (l.images || [])[0];
    if (!i) return "";
    return String(i).replace(/=w\d+$/, "=w" + (w || 600));
  }
  function badgeJenis(l) {
    var j = l.jenis || "JUAL";
    var k = j === "SEWA" ? "sewa" : "jual";
    return '<span class="z-badge z-badge-' + k + '">' + esc(j) + "</span>";
  }
  function specs(l) {
    var s = [];
    if (l.bedrooms) s.push(l.bedrooms + " Bilik");
    if (l.bathrooms) s.push(l.bathrooms + " Bilik Air");
    if (l.built_up && l.built_up !== "-") s.push(l.built_up);
    if (!l.bedrooms && l.land_area && l.land_area !== "-") s.push(l.land_area);
    if (l.tenure && l.tenure !== "-") s.push(l.tenure);
    return s.slice(0, 4);
  }

  /* ---------------- kad ---------------- */
  function kad(l) {
    var url = "listing/" + encodeURIComponent(l.tracking) + ".html";
    var pic = img(l, 600);
    var waMsg = "Assalamualaikum, saya berminat dengan listing " + l.tracking + " - " + (l.title || "") + " (" + harga(l) + "). Boleh kongsi maklumat lanjut?";
    var media = pic
      ? '<img loading="lazy" decoding="async" src="' + esc(pic) + '" alt="' + esc(l.title + " — " + (l.location || "")) + '" width="600" height="375">'
      : '<div class="z-ph">🏠</div>';
    var sp = specs(l).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
    return '' +
      '<article class="z-card" data-ref="' + esc(l.tracking) + '">' +
        '<a class="z-media" href="' + url + '" tabindex="-1" aria-hidden="true">' + media +
          badgeJenis(l) +
          '<span class="z-ref">' + esc(l.tracking) + "</span>" +
        "</a>" +
        '<div class="z-body-c">' +
          '<h3 class="z-title"><a href="' + url + '">' + esc(l.title || l.type) + "</a></h3>" +
          '<div class="z-price">' + esc(harga(l)) +
            (l.psf ? ' <small>· RM' + Math.round(l.psf) + "/sqft</small>" : "") + "</div>" +
          '<div class="z-loc"><svg viewBox="0 0 24 24"><path d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>' +
            "<span>" + esc(l.location || l.state || "") + "</span></div>" +
          '<div class="z-specs">' + sp + "</div>" +
          '<div class="z-card-a">' +
            '<a href="' + url + '">Lihat</a>' +
            '<a class="z-wa" href="https://wa.me/' + WA + "?text=" + encodeURIComponent(waMsg) + '" target="_blank" rel="noopener">WhatsApp</a>' +
          "</div>" +
        "</div>" +
      "</article>";
  }

  /* ---------------- tapisan ---------------- */
  function baca() {
    var q = (el("q") && el("q").value || "").trim().toLowerCase();
    var kat = el("kat") && el("kat").value || "";
    var negeri = el("negeri") && el("negeri").value || "";
    var urus = document.querySelector(".z-tab[aria-selected='true']");
    var deal = urus ? urus.getAttribute("data-deal") : "";
    var max = el("max") && el("max").value || "";
    var sort = el("sort") && el("sort").value || "baru";

    hasil = DATA.filter(function (l) {
      if (deal && String(l.jenis || "").toUpperCase() !== deal) return false;
      if (kat && l.kat !== kat) return false;
      if (negeri && (l.state || "") !== negeri) return false;
      if (max) {
        var n = l.price || 0;
        if (deal === "SEWA") { if (n > Number(max)) return false; }
        else if (n > Number(max)) return false;
      }
      if (q) {
        var hay = [l.title, l.location, l.type, l.project_name, l.description, l.tracking]
          .join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    hasil.sort(function (a, b) {
      if (sort === "murah") return (a.price || 0) - (b.price || 0);
      if (sort === "mahal") return (b.price || 0) - (a.price || 0);
      if (sort === "luas") {
        return (parseInt(String(b.built_up || b.land_area || "0").replace(/[^\d]/g, ""), 10) || 0) -
               (parseInt(String(a.built_up || a.land_area || "0").replace(/[^\d]/g, ""), 10) || 0);
      }
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
  }

  /* ---------------- papar ---------------- */
  function papar(semula) {
    var g = el("grid");
    if (!g) return;
    if (semula) { g.innerHTML = ""; shown = 0; }
    var slice = hasil.slice(shown, shown + PAGE);
    g.insertAdjacentHTML("beforeend", slice.map(kad).join(""));
    shown += slice.length;

    var kira = el("count");
    if (kira) kira.textContent = hasil.length.toLocaleString("en-MY") + " hartanah";

    var lebih = el("more");
    if (lebih) lebih.style.display = shown < hasil.length ? "inline-flex" : "none";

    var kosong = el("empty");
    if (kosong) kosong.style.display = hasil.length ? "none" : "block";

    var jumpa = el("shown");
    if (jumpa) jumpa.textContent = "Memaparkan " + shown + " daripada " + hasil.length;
  }

  /* ---------------- isi pilihan ---------------- */
  function isiPilihan() {
    function uniq(f) {
      var s = {}, a = [];
      DATA.forEach(function (l) { var v = f(l); if (v && !s[v]) { s[v] = 1; a.push(v); } });
      return a.sort();
    }
    var kn = el("kat");
    if (kn && kn.options.length <= 1) {
      uniq(function (l) { return l.kat; }).forEach(function (v) {
        kn.insertAdjacentHTML("beforeend", '<option value="' + esc(v) + '">' + esc(v) + "</option>");
      });
    }
    var ng = el("negeri");
    if (ng && ng.options.length <= 1) {
      uniq(function (l) { return l.state; }).forEach(function (v) {
        var q = DATA.filter(function (l) { return l.state === v; }).length;
        ng.insertAdjacentHTML("beforeend", '<option value="' + esc(v) + '">' + esc(v) + " (" + q + ")</option>");
      });
    }
  }

  /* ---------------- statistik laman utama ---------------- */
  function statistik() {
    var set = function (id, v) { var e = el(id); if (e) e.textContent = v; };
    set("stJumlah", DATA.length.toLocaleString("en-MY"));
    set("stRumah", DATA.filter(function (l) { return l.kat === "Rumah"; }).length.toLocaleString("en-MY"));
    set("stStrata", DATA.filter(function (l) { return l.kat === "Strata"; }).length.toLocaleString("en-MY"));
    set("stKomersial", DATA.filter(function (l) { return l.kat === "Komersial"; }).length.toLocaleString("en-MY"));
  }

  /* ---------------- ikat ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    isiPilihan();
    statistik();
    baca();
    papar(true);

    ["q", "kat", "negeri", "max", "sort"].forEach(function (id) {
      var e = el(id);
      if (!e) return;
      e.addEventListener(id === "q" ? "input" : "change", function () { baca(); papar(true); });
    });

    var borang = el("form");
    if (borang) borang.addEventListener("submit", function (e) { e.preventDefault(); baca(); papar(true); });

    document.querySelectorAll(".z-tab").forEach(function (t) {
      t.addEventListener("click", function () {
        document.querySelectorAll(".z-tab").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
        t.setAttribute("aria-selected", "true");
        baca(); papar(true);
      });
    });

    var btn = el("cariBtn");
    if (btn) btn.addEventListener("click", function () { baca(); papar(true); });

    var lebih = el("more");
    if (lebih) lebih.addEventListener("click", function () { papar(false); });

    var reset = el("reset");
    if (reset) reset.addEventListener("click", function () {
      if (el("q")) el("q").value = "";
      if (el("kat")) el("kat").value = "";
      if (el("negeri")) el("negeri").value = "";
      if (el("max")) el("max").value = "";
      if (el("sort")) el("sort").value = "baru";
      document.querySelectorAll(".z-tab").forEach(function (x, i) {
        x.setAttribute("aria-selected", i === 0 ? "true" : "false");
      });
      baca(); papar(true);
    });

    // Kad kategori: set penapis + skrol ke senarai
    document.querySelectorAll(".z-cat[data-kat]").forEach(function (c) {
      c.addEventListener("click", function (e) {
        e.preventDefault();
        if (el("kat")) el("kat").value = c.getAttribute("data-kat");
        document.querySelectorAll(".z-tab").forEach(function (x) {
          x.setAttribute("aria-selected", x.getAttribute("data-deal") === "" ? "true" : "false");
        });
        baca(); papar(true);
        var s = el("senarai");
        if (s) s.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Nav: bayang bila skrol
    var hdr = document.querySelector(".z-hdr");
    if (hdr) {
      window.addEventListener("scroll", function () {
        hdr.classList.toggle("is-scrolled", window.scrollY > 12);
      }, { passive: true });
    }
    // Drawer
    var burger = el("burger"), drawer = el("drawer"), tutup = el("drawerX");
    if (burger && drawer) {
      burger.addEventListener("click", function () { drawer.classList.add("is-open"); });
      if (tutup) tutup.addEventListener("click", function () { drawer.classList.remove("is-open"); });
      drawer.addEventListener("click", function (e) {
        if (e.target === drawer) drawer.classList.remove("is-open");
      });
    }
  });
})();
