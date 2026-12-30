// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // One by one to the chair, and then the first one comes back
  const cl = [...$("cl").children], T = [0.06, 0.24, 0.38, 0.52, 0.66], X = [66, 122, 178, 234, 268];
  function scene(p) {
    let say = "Hmm"; cl.forEach((g, i) => { const k = part(p, T[i], T[i] + 0.11), e = k * k * (3 - 2 * k), bk = i === 0 ? part(p, 0.82, 0.92) : 0, x0 = X[i] - 30, y0 = 84; let x = x0 + (412 - x0) * e, y = y0 + (330 - i * 26 - y0) * e - Math.sin(e * Math.PI) * 150, r = e * [70, -84, 100, -60, 90][i], s = 0.44; if (k > 0 && k < 1) s = 0.5;
      if (bk) { x += (120 - x) * bk; y += (170 - y) * bk; r *= 1 - bk; s += bk * 0.34; } g.setAttribute("transform", `translate(${x} ${y}) rotate(${r} ${200 * s} ${200 * s}) scale(${s})`); g.firstChild.style.opacity = k > 0.05 ? 0 : 1; if (k > 0.3) say = ["No", "No", "No!", "Never", "No"][i]; });
    if (p > 0.8) { if ($("cl").lastChild !== cl[0]) $("cl").appendChild(cl[0]); say = p > 0.9 ? "Yes!" : "..."; } else if ($("cl").firstChild !== cl[0]) $("cl").insertBefore(cl[0], $("cl").firstChild); $("bt").textContent = say;
  }
  const AT = [0, 0.26, 0.52, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
