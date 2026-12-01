/* ============================================================
   ZENTRA Realty — listing.js (halaman butiran statik)
   Galeri + lightbox untuk markup yang dijana oleh sedia_detail_zp.py.
   Tiada data dinamik: kandungan sudah ada dalam HTML (SEO).
   ============================================================ */
(function () {
  "use strict";

  var main = document.getElementById("zdMain");
  var img = document.getElementById("zdImg");
  var thumbs = Array.prototype.slice.call(document.querySelectorAll("#zdThumbs button"));
  var cnt = document.getElementById("zdCnt");
  var lb = document.getElementById("zdLb");
  var lbImg = document.getElementById("zdLbImg");
  var lbCap = document.getElementById("zdLbCap");
  if (!img) return;

  var urls = thumbs.map(function (b) {
    var im = b.querySelector("img");
    return im ? im.getAttribute("src") : "";
  }).filter(Boolean);
  if (!urls.length) urls = [img.getAttribute("src")];

  var idx = 0;

  function tunjuk(i) {
    if (!urls.length) return;
    idx = (i + urls.length) % urls.length;
    img.src = urls[idx].replace(/=w\d+$/, "=w1400");
    if (cnt) cnt.textContent = (idx + 1) + " / " + urls.length;
    thumbs.forEach(function (b, k) {
      b.setAttribute("aria-current", k === idx ? "true" : "false");
    });
  }

  thumbs.forEach(function (b, k) {
    b.addEventListener("click", function () { tunjuk(k); });
  });

  var prev = document.querySelector(".zd-prev");
  var next = document.querySelector(".zd-next");
  if (prev) prev.addEventListener("click", function (e) { e.stopPropagation(); tunjuk(idx - 1); });
  if (next) next.addEventListener("click", function (e) { e.stopPropagation(); tunjuk(idx + 1); });

  function buka(i) {
    if (!lb) return;
    tunjuk(i);
    lbImg.src = urls[idx].replace(/=w\d+$/, "=w2000");
    lbCap.textContent = "Gambar " + (idx + 1) + " / " + urls.length;
    lb.classList.add("buka");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function tutup() {
    if (!lb) return;
    lb.classList.remove("buka");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function lbTunjuk(i) {
    tunjuk(i);
    lbImg.src = urls[idx].replace(/=w\d+$/, "=w2000");
    lbCap.textContent = "Gambar " + (idx + 1) + " / " + urls.length;
  }

  if (main) {
    main.addEventListener("click", function () { buka(idx); });
    main.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); buka(idx); }
    });
  }
  if (lb) {
    var x = document.getElementById("zdLbX");
    var lp = document.getElementById("zdLbPrev");
    var ln = document.getElementById("zdLbNext");
    if (x) x.addEventListener("click", tutup);
    if (lp) lp.addEventListener("click", function (e) { e.stopPropagation(); lbTunjuk(idx - 1); });
    if (ln) ln.addEventListener("click", function (e) { e.stopPropagation(); lbTunjuk(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) tutup(); });
  }

  document.addEventListener("keydown", function (e) {
    var terbuka = lb && lb.classList.contains("buka");
    if (e.key === "Escape" && terbuka) { tutup(); return; }
    if (terbuka) {
      if (e.key === "ArrowLeft") { e.preventDefault(); lbTunjuk(idx - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); lbTunjuk(idx + 1); }
      return;
    }
    if (e.key === "ArrowLeft") tunjuk(idx - 1);
    if (e.key === "ArrowRight") tunjuk(idx + 1);
  });

  var hdr = document.getElementById("hdr");
  if (hdr) {
    window.addEventListener("scroll", function () {
      hdr.classList.toggle("is-scrolled", window.scrollY > 12);
    }, { passive: true });
  }
})();
