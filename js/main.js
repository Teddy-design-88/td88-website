const menuToggle = document.querySelector(".menu-toggle");
const siteMenu = document.querySelector("#site-menu");

if (menuToggle && siteMenu) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    siteMenu.setAttribute("aria-hidden", "true");
    siteMenu.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    siteMenu.setAttribute("aria-hidden", String(isOpen));
    siteMenu.classList.toggle("is-open", !isOpen);
  });

  siteMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}


/* TD88 — shared contact popup and FormSubmit delivery */
(() => {
  const recipient = "info@teddydesign.xyz";
  const markup = `
    <div class="td88-contact-dialog" id="td88-contact-dialog" aria-hidden="true">
      <section class="td88-contact-panel" role="dialog" aria-modal="true" aria-labelledby="td88-contact-title" tabindex="-1">
        <button class="td88-contact-close" type="button" aria-label="Zavřít kontaktní formulář">×</button>
        <p class="td88-contact-kicker">TD88 CREATIVE STUDIO / LET'S CREATE</p>
        <h2 class="td88-contact-title" id="td88-contact-title">Pojďme dát nápadu podobu.</h2>
        <p class="td88-contact-intro">Napiš nám, co máš na mysli. Nemusíš mít hotové zadání — stačí první myšlenka.</p>
        <form class="td88-contact-form" id="td88-contact-form">
          <div class="td88-contact-field"><label for="td88-contact-name">Jméno</label><input id="td88-contact-name" name="name" autocomplete="name" required maxlength="100" placeholder="Jak ti máme říkat?"></div>
          <div class="td88-contact-field"><label for="td88-contact-email">E-mail</label><input id="td88-contact-email" name="email" type="email" autocomplete="email" required maxlength="160" placeholder="tvuj@email.cz"></div>
          <div class="td88-contact-field td88-contact-field--full"><label for="td88-contact-subject">Čeho se zpráva týká?</label><input id="td88-contact-subject" name="subject" required maxlength="160" placeholder="Například nový web, kreativní projekt…"></div>
          <div class="td88-contact-field td88-contact-field--full"><label for="td88-contact-message">Tvoje zpráva</label><textarea id="td88-contact-message" name="message" required maxlength="5000" placeholder="Pověz nám o své představě…"></textarea></div>
          <div class="td88-contact-honeypot" aria-hidden="true"><label for="td88-contact-company">Nechej toto pole prázdné</label><input id="td88-contact-company" name="_honey" tabindex="-1" autocomplete="off"></div>
          <button class="td88-contact-submit" type="submit">Odeslat zprávu <span aria-hidden="true">↗</span></button>
          <p class="td88-contact-status" id="td88-contact-status" role="status" aria-live="polite"></p>
          <p class="td88-contact-privacy">Odesláním formuláře bude zpráva předána službě FormSubmit a doručena na adresu TD88. Neposílej prosím citlivé osobní ani platební údaje.</p>
        </form>
        <p class="td88-contact-alternative">Raději e-mail? <a href="mailto:info@teddydesign.xyz">info@teddydesign.xyz</a></p>
      </section>
    </div>`;
  if (!document.getElementById("td88-contact-dialog")) document.body.insertAdjacentHTML("beforeend", markup);
  const dialog = document.getElementById("td88-contact-dialog");
  const panel = dialog.querySelector(".td88-contact-panel");
  const form = document.getElementById("td88-contact-form");
  const status = document.getElementById("td88-contact-status");
  const submit = form.querySelector('button[type="submit"]');
  let previousFocus = null;
  const openDialog = (event) => {
    if (event) event.preventDefault();
    previousFocus = document.activeElement;
    dialog.classList.add("is-open");
    dialog.setAttribute("aria-hidden", "false");
    document.body.classList.add("contact-dialog-open");
    window.setTimeout(() => document.getElementById("td88-contact-name").focus(), 30);
  };
  const closeDialog = () => {
    dialog.classList.remove("is-open");
    dialog.setAttribute("aria-hidden", "true");
    document.body.classList.remove("contact-dialog-open");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  };
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-contact-open], .header-contact, a[href='#contact']");
    if (trigger) openDialog(event);
  });
  dialog.querySelector(".td88-contact-close").addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) closeDialog(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.classList.contains("is-open")) closeDialog();
    if (event.key === "Tab" && dialog.classList.contains("is-open")) {
      const items = [...panel.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled)')];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity() || form.elements._honey.value) return;
    submit.disabled = true;
    submit.textContent = "ODESÍLÁM…";
    status.textContent = "Zprávu právě odesíláme.";
    const values = Object.fromEntries(new FormData(form).entries());
    const payload = {name:values.name,email:values.email,subject:values.subject,message:values.message,_replyto:values.email,_subject:"TD88 — "+values.subject,_template:"table",_honey:values._honey||""};
    try {
      const response = await fetch("https://formsubmit.co/ajax/" + recipient, {
        method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || result.success === false) throw new Error(result.message || "Odeslání se nezdařilo.");
      form.reset();
      status.textContent = "Děkujeme! Zpráva byla odeslána. Brzy se ozveme.";
    } catch (error) {
      status.textContent = "Zprávu se nepodařilo odeslat. Zkus to prosím znovu nebo napiš přímo na info@teddydesign.xyz.";
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Odeslat zprávu <span aria-hidden="true">↗</span>';
    }
  });
})();


/* TD88 EXPERIENCE — eight-scene gallery navigation */
(() => {
  const page = document.querySelector(".webdesign-experience-page");
  if (!page) return;
  const scenes = [...page.querySelectorAll("main > [data-scene]")];
  const dots = [...page.querySelectorAll(".wd-scene-dots a")];
  const prev = page.querySelector("[data-scene-prev]");
  const next = page.querySelector("[data-scene-next]");
  if (!scenes.length) return;
  let active = 0;
  let wheelLocked = false;
  let wheelTimer = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const go = (index) => {
    const target = Math.max(0, Math.min(scenes.length - 1, index));
    active = target;
    scenes[target].scrollIntoView({behavior:reducedMotion.matches ? "auto" : "smooth",block:"start"});
    update();
  };
  const update = () => {
    const marker = window.innerHeight * .48;
    let best = 0, distance = Infinity;
    scenes.forEach((scene,index) => {
      const rect = scene.getBoundingClientRect();
      const d = Math.abs(rect.top + Math.min(rect.height,window.innerHeight) * .48 - marker);
      if (d < distance) { distance = d; best = index; }
    });
    active = best;
    dots.forEach((dot,index) => {
      if (index === active) dot.setAttribute("aria-current","step");
      else dot.removeAttribute("aria-current");
    });
  };
  const popupOpen = () => Boolean(document.querySelector(".td88-contact-dialog.is-open,[role='dialog'][aria-modal='true']:not([aria-hidden='true'])"));
  prev?.addEventListener("click",() => go(active - 1));
  next?.addEventListener("click",() => go(active + 1));
  dots.forEach((dot,index) => dot.addEventListener("click",event => { event.preventDefault(); go(index); }));
  page.addEventListener("wheel",event => {
    if (popupOpen() || window.matchMedia("(max-width:700px)").matches) return;
    if (Math.abs(event.deltaY) < Math.abs(event.deltaX) || Math.abs(event.deltaY) < 8) return;
    event.preventDefault();
    if (wheelLocked) return;
    wheelLocked = true;
    go(active + (event.deltaY > 0 ? 1 : -1));
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => { wheelLocked = false; },850);
  },{passive:false});
  document.addEventListener("keydown",event => {
    if (popupOpen() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;
    if (["ArrowDown","PageDown"].includes(event.key)) { event.preventDefault(); go(active + 1); }
    else if (["ArrowUp","PageUp"].includes(event.key)) { event.preventDefault(); go(active - 1); }
    else if (event.key === "Home") { event.preventDefault(); go(0); }
    else if (event.key === "End") { event.preventDefault(); go(scenes.length - 1); }
  });
  let scrollFrame = 0;
  window.addEventListener("scroll",() => {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(() => { update(); scrollFrame = 0; });
  },{passive:true});
  update();
})();
