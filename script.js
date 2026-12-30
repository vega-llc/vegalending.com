(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // The published offer ends at 5:12 p.m. Eastern, independent of a buyer's trial.
  const regularPriceAt = Date.parse($(".intro-price time").dateTime);
  let priceTimer;
  function updateLicense() {
    window.clearTimeout(priceTimer);
    const remaining = regularPriceAt - Date.now();
    const price = remaining > 0 ? "$49" : "$79";
    $$("[data-intro]").forEach(note => { note.hidden = remaining <= 0; });
    $$("[data-license]").forEach(label => { label.textContent = price + " once"; });
    if (remaining > 0) priceTimer = window.setTimeout(updateLicense, Math.min(remaining, 2147483647));
  }
  updateLicense();
  window.addEventListener("pageshow", updateLicense);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateLicense();
  });

  const nav = $("#nav");
  const menu = $(".product-menu");
  const toggle = $(".nav-toggle");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (!open) menu.open = false;
  }
  toggle.addEventListener("click", () => {
    const opening = !nav.classList.contains("open");
    setMenu(opening);
    if (opening) {
      menu.open = true;
      $("summary", menu).focus();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || $("dialog[open]")) return;
    if (menu.open) {
      menu.open = false;
      $("summary", menu).focus();
    } else if (nav.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".product-menu, .nav-toggle")) menu.open = false;
    if (!event.target.closest(".site-header") || event.target.closest(".site-header a")) setMenu(false);
  });
  document.addEventListener("focusin", event => {
    // In the mobile menu, collapsing the list on pointer-down moves the intended link.
    if (!nav.classList.contains("open") && !menu.contains(event.target)) menu.open = false;
    if (!event.target.closest(".site-header")) setMenu(false);
  });
  matchMedia("(max-width: 860px)").addEventListener("change", () => setMenu(false));

  function select(group, selected) {
    $$("button", group).forEach(button => {
      const active = button === selected;
      button.setAttribute("aria-pressed", String(active));
      const panel = button.getAttribute("aria-controls");
      if (panel) document.getElementById(panel).hidden = !active;
    });
    if (group.matches(".task-options")) {
      if ($("#routine").hidden && replay.dataset.complete === "yes") showResults(false);
      $(".cursor").hidden = !$("#routine").hidden;
    }
  }

  // A fixed illustration only. These example strings never reach a shell.
  const replay = $("#replay");
  const steps = $$("[data-step]");
  function showResults(complete) {
    replay.dataset.complete = complete ? "yes" : "no";
    steps[0].textContent = complete ? "No changes" : "Saved";
    steps[1].textContent = complete ? "12 passed" : "Saved";
    $(".run-label", replay).textContent = complete ? "Reset example" : "Run example";
    $("[aria-hidden]", replay).textContent = complete ? "↺" : "▶";
  }
  replay.addEventListener("click", () => showResults(replay.dataset.complete !== "yes"));
  $("#show-routine").addEventListener("click", () => {
    showResults(false);
    select($(".task-options"), $('[aria-controls="routine"]'));
    $(".terminal").scrollIntoView({ block: "center" });
    replay.focus({ preventScroll: true });
  });

  const filters = $(".filters");
  const products = $$("[data-os]");
  function filter(platform) {
    select(filters, $('[data-platform="' + platform + '"]'));
    products.forEach(card => {
      card.hidden = platform !== "all" && !card.dataset.os.split(" ").includes(platform);
    });
    $("#web-heading").hidden = platform !== "ios";
    $("#upcoming").hidden = !$("#upcoming [data-os]:not([hidden])");
    const count = products.filter(card => !card.hidden).length;
    $("#results").textContent = count + " products shown";
  }

  // Make deep links work even when the previous selection hid the destination.
  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    if (target.matches("#work,#upcoming,[data-os]")) filter("all");
    if (target.matches("details")) target.open = true;
  }
  window.addEventListener("hashchange", () => {
    reveal(location.hash);
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
  reveal(location.hash);

  const details = $("#details");
  const content = $("#detail-content");
  const viewer = $("#viewer");
  function showProduct(id) {
    const card = document.getElementById(id);
    $("#detail-title").replaceChildren($(".icon", card).cloneNode(true), $("h3", card).textContent);
    content.replaceChildren($("#" + id + "-preview").content.cloneNode(true));
    details.showModal();
    details.scrollTop = 0;
  }

  $$("dialog").forEach(dialog => {
    $(".close", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
  details.addEventListener("close", () => content.replaceChildren());
  viewer.addEventListener("close", () => $("#large-image").removeAttribute("src"));

  document.addEventListener("click", event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor) reveal(anchor.hash);
    const button = event.target.closest("button");
    if (!button) return;
    const group = button.closest(".task-options,.desk-options");
    if (group) select(group, button);
    if (button.dataset.platform) filter(button.dataset.platform);
    if (button.dataset.show) showProduct(button.dataset.show);
    if (button.hasAttribute("data-zoom")) {
      const image = $("img", button);
      $("#large-image").src = image.src;
      $("#large-image").alt = image.alt;
      $("#caption").textContent = image.alt;
      viewer.showModal();
    }
  });

  const copy = $("#copy-email");
  copy.addEventListener("click", async () => {
    const address = $(".email a");
    const status = $(".email [role=status]");
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      status.textContent = "Email selected. Copy it from here.";
    }
  });

  document.documentElement.classList.add("js");
})();
