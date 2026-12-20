// Ana sayfa: kaydırdıkça boş oda dolar. Betik yoksa ya da hareket istenmiyorsa dolu oda düz resim olarak durur.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fill = document.querySelector(".fill");
  var rooms = fill.querySelectorAll(".room img");
  document.documentElement.classList.add("js");
  var queued = false;
  function draw() {
    queued = false;
    var box = fill.getBoundingClientRect();
    var done = -box.top / (box.height - window.innerHeight);
    var stage = Math.min(rooms.length - 1, Math.max(0, Math.floor(done * (rooms.length + 0.4))));
    rooms.forEach(function (img, i) { img.classList.toggle("on", i <= stage); });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  draw();
})();
