// ---- Util: setear favicon según tema ----
function setFavicon(theme) {
  const lightHref = "./favicon.svg";
  const darkHref = "./favicon-dark.svg"; // si no existe, usa el mismo
  const link = document.getElementById("site-favicon");
  const mask = document.getElementById("site-mask");
  if (!link) return;
  const useDark = theme === "dark";
  link.href = useDark ? darkHref : lightHref;
  if (mask) mask.setAttribute("href", useDark ? darkHref : lightHref);
}

(function () {
  const html = document.documentElement;
  const btn = document.getElementById("modeBtn");

  function applyTheme(theme) {
    html.dataset.theme = theme;
    html.setAttribute("data-bs-theme", theme === "dark" ? "dark" : "light");
    localStorage.setItem("amor_theme", theme);
    if (btn) {
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      btn.innerHTML =
        theme === "dark"
          ? '<i class="bi bi-sun-fill me-1"></i><span class="d-none d-md-inline">Claro</span>'
          : '<i class="bi bi-moon-stars-fill me-1"></i><span class="d-none d-md-inline">Oscuro</span>';
    }
    setFavicon(theme);
  }

  // Tema inicial
  const saved = localStorage.getItem("amor_theme");
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  // Toggle tema
  btn?.addEventListener("click", (ev) => {
    ev.stopImmediatePropagation();
    applyTheme(html.dataset.theme === "dark" ? "light" : "dark");
  });

  // Cambios del SO
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) =>
      applyTheme(e.matches ? "dark" : "light")
    );

  // Año en footer
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Reveal on scroll
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Form dinámico
  const canalSel = document.getElementById("canal"),
    wrapEmail = document.getElementById("wrap-email"),
    wrapWp = document.getElementById("wrap-whatsapp"),
    wrapIg = document.getElementById("wrap-instagram"),
    email = document.getElementById("email"),
    whatsapp = document.getElementById("whatsapp"),
    instagram = document.getElementById("instagram"),
    form = document.getElementById("lead-form");

  canalSel?.addEventListener("change", () => {
    [wrapEmail, wrapWp, wrapIg].forEach((el) => (el.hidden = true));
    [email, whatsapp, instagram].forEach((el) => {
      if (el) {
        el.required = false;
        el.value = "";
      }
    });
    const v = canalSel.value;
    if (v === "email") {
      wrapEmail.hidden = false;
      email.required = true;
      email.focus();
    }
    if (v === "whatsapp") {
      wrapWp.hidden = false;
      whatsapp.required = true;
      whatsapp.focus();
    }
    if (v === "instagram") {
      wrapIg.hidden = false;
      instagram.required = true;
      instagram.focus();
    }
  });

  form?.addEventListener("submit", (ev) => {
    const canal = canalSel.value;
    let ok = form.checkValidity();
    if (canal === "email") ok = ok && email.value.includes("@");
    if (canal === "whatsapp")
      ok = ok && /\d{6,}/.test(whatsapp.value.replace(/\D/g, ""));
    if (canal === "instagram") ok = ok && /@?\w{3,}/.test(instagram.value);
    if (!ok) {
      ev.preventDefault();
      ev.stopPropagation();
      form.classList.add("was-validated");
      return;
    }
    const payload = {
      nombre: form.nombre.value.trim(),
      canal,
      email: email?.value?.trim() || null,
      whatsapp: whatsapp?.value?.trim() || null,
      instagram: instagram?.value?.trim() || null,
      mensaje: form.mensaje.value.trim(),
      at: new Date().toISOString(),
    };
    try {
      const list = JSON.parse(localStorage.getItem("amor_leads") || "[]");
      list.push(payload);
      localStorage.setItem("amor_leads", JSON.stringify(list));
    } catch (_) {}
    alert("¡Gracias! Te vamos a contactar enseguida.");
  });

  // ---------- Imágenes temáticas con cache-bust ----------
  // Si preferís archivos locales, cambiá las URLs por ./assets/cards/*.jpg
  const thematicImages = [
    "https://images.unsplash.com/photo-1519222970733-f546218fa6d7?q=80&w=1200&auto=format&fit=crop", // Aniversario
    "https://images.unsplash.com/photo-1508672019048-805c876b67e2?q=80&w=1200&auto=format&fit=crop", // Cumpleaños
    "https://images.unsplash.com/photo-1503152394-1970b5a4ac2b?q=80&w=1200&auto=format&fit=crop", // Propuesta
    "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?q=80&w=1200&auto=format&fit=crop", // Recibida
    "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=1200&auto=format&fit=crop", // Madre/Padre
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop", // Amigos
  ];
  const alts = [
    "Pareja abrazada al atardecer",
    "Fiesta con confeti y luces",
    "Anillo de compromiso en estuche",
    "Birretes de graduación al aire",
    "Abrazo padre e hijo",
    "Grupo de amigos celebrando",
  ];

  const imgs = document.querySelectorAll("#ejemplos img.card-img-top");
  imgs.forEach((img, i) => {
    const bust = Date.now() + "_" + i; // rompe cache siempre
    img.src = `${thematicImages[i]}&v=${bust}`;
    img.alt = alts[i] || img.alt;
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
  });
})();
