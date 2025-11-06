/* eslint-env browser */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // =====================================================
  // 0) Animación de aparición para .reveal
  // =====================================================
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // =====================================================
  // 1) Toggle claro/oscuro + favicon dinámico
  // =====================================================
  const html = document.documentElement;
  const btnMode = document.getElementById("modeBtn");
  const linkFavicon = document.getElementById("site-favicon");
  const linkMask = document.getElementById("site-mask");

  const THEME = {
    LIGHT: "light",
    DARK: "dark",
  };

  function setFavicon(theme) {
    const lightHref = "./favicon.svg";
    const darkHref = "./favicon-dark.svg"; // si no existe, dejá favicon.svg también
    const useDark = theme === THEME.DARK;
    if (linkFavicon) linkFavicon.href = useDark ? darkHref : lightHref;
    if (linkMask) linkMask.setAttribute("href", useDark ? darkHref : lightHref);
  }

  function applyTheme(theme) {
    html.dataset.theme = theme;
    html.setAttribute("data-bs-theme", theme === THEME.DARK ? "dark" : "light");
    localStorage.setItem("amor_theme", theme);
    setFavicon(theme);

    if (btnMode) {
      btnMode.setAttribute("aria-pressed", String(theme === THEME.DARK));
      btnMode.innerHTML =
        theme === THEME.DARK
          ? '<i class="bi bi-sun-fill me-1"></i><span class="d-none d-md-inline">Claro</span>'
          : '<i class="bi bi-moon-stars-fill me-1"></i><span class="d-none d-md-inline">Oscuro</span>';
    }
  }

  const savedTheme = localStorage.getItem("amor_theme");
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  applyTheme(savedTheme || (prefersDark ? THEME.DARK : THEME.LIGHT));

  btnMode?.addEventListener("click", (e) => {
    e.stopImmediatePropagation();
    applyTheme(html.dataset.theme === THEME.DARK ? THEME.LIGHT : THEME.DARK);
  });

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) =>
      applyTheme(e.matches ? THEME.DARK : THEME.LIGHT)
    );

  // =====================================================
  // 2) Imágenes de las cards (solo locales) + fallback
  // =====================================================
  const IMAGE_BY_TITLE = {
    Aniversario: "./assets/img/aniversario.svg",
    Cumpleaños: "./assets/img/cumpleanos.svg",
    Propuesta: "./assets/img/propuesta.svg",
    Recibida: "./assets/img/recibida.svg",
    "Madre / Padre": "./assets/img/madre-padre.svg",
    "Día del amigo": "./assets/img/amigos.svg", // asegurate de que exista
  };

  const ALT_BY_TITLE = {
    Aniversario: "Pareja abrazada al atardecer",
    Cumpleaños: "Fiesta con confeti y luces",
    Propuesta: "Anillo de compromiso en estuche",
    Recibida: "Birretes de graduación al aire",
    "Madre / Padre": "Abrazo padre e hijo",
    "Día del amigo": "Grupo de amigos celebrando",
  };

  const PLACEHOLDER = "./assets/img/placeholder.svg";

  document.querySelectorAll("#ejemplos .card").forEach((card) => {
    const title = card.querySelector("h3")?.textContent?.trim();
    const img = card.querySelector("img.card-img-top");
    if (!title || !img) return;

    const src = IMAGE_BY_TITLE[title] ?? PLACEHOLDER;

    // Evita imágenes “rotas”
    img.onerror = () => {
      img.src = PLACEHOLDER;
      img.removeAttribute("srcset");
    };

    // Pequeño cache-bust para dev
    const busted = src + (src.includes("?") ? "&" : "?") + "v=" + Date.now();
    img.src = busted;
    img.removeAttribute("srcset");
    img.loading = "eager";

    if (ALT_BY_TITLE[title]) img.alt = ALT_BY_TITLE[title];
  });

  // =====================================================
  // 3) Formulario de contacto
  // =====================================================
  const canalSel = document.getElementById("canal");
  const wrapEmail = document.getElementById("wrap-email");
  const wrapWp = document.getElementById("wrap-whatsapp");
  const wrapIg = document.getElementById("wrap-instagram");
  const email = document.getElementById("email");
  const whatsapp = document.getElementById("whatsapp");
  const instagram = document.getElementById("instagram");
  const form = document.getElementById("lead-form");

  function hideAll() {
    [wrapEmail, wrapWp, wrapIg].forEach((el) => el && (el.hidden = true));
    [email, whatsapp, instagram].forEach((el) => {
      if (el) {
        el.required = false;
        el.value = "";
      }
    });
  }

  canalSel?.addEventListener("change", () => {
    hideAll();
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
    const canal = canalSel?.value || "";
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
    } catch {}

    alert("¡Gracias! Te vamos a contactar enseguida.");
  });

  // =====================================================
  // 4) Desregistrar Service Worker y limpiar cachés en dev
  // =====================================================
  (async () => {
    const isLocal =
      location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!isLocal) return;

    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (const r of regs) await r.unregister();
    }
    if (window.caches) {
      const names = await caches.keys();
      for (const n of names) await caches.delete(n);
    }
    // Para evitar confusiones en dev, force cache-busting al navegar
    document
      .querySelectorAll('a[href^="./"], a[href^="/"], a[href^="#"]')
      .forEach((a) => {
        a.addEventListener("click", (e) => {
          const href = a.getAttribute("href");
          if (!href || href.startsWith("#")) return;
          e.preventDefault();
          const url = new URL(href, location.href);
          url.searchParams.set("v", Date.now().toString());
          location.href = url.toString();
        });
      });
  })();
});
