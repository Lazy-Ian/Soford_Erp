// Offline fallback when /public/site cannot be loaded. The ERP「官网」page is the live source
// for company, address, Alibaba store, contacts and FAQ wording.
const SITE = {
  company: "Qingdao SoFord Import And Export Co., Ltd.",
  contactName: "Wendy Wang",
  contactTitle: "Trade Manager",
  email: "Wendy91715@foxmail.com",
  phone: "+86 185 6280 9257",
  whatsapp: "8618562809257", // digits only, country code included
  wechat: "+86 185 6280 9257",
  qq: "2929004105",
  address: "Qingdao, Shandong, China",
  alibabaStore: "", // e.g. "https://soford.en.alibaba.com"; empty hides the link
  showPrices: true,
  // Confirmed terms are in the copy. Quotation is after verification, not a 24-hour promise.
  claimsVerified: true,
  // Local: hit the API directly. Path host (stepnex.cn/soford/): same-prefix proxy.
  // Dedicated domain later: same-origin /public/inquiries.
  inquiryEndpoint: (() => {
    const host = location.hostname || "";
    const path = location.pathname || "/";
    if ((host === "localhost" || host === "127.0.0.1") && (!location.port || location.port === "5180")) return "http://localhost:5153/public/inquiries";
    if (path === "/soford" || path.startsWith("/soford/")) return "/soford/public/inquiries";
    return "/public/inquiries";
  })(),
  // Same product store as the ERP (products.json), served by the API.
  catalogEndpoint: (() => {
    const host = location.hostname || "";
    const path = location.pathname || "/";
    if ((host === "localhost" || host === "127.0.0.1") && (!location.port || location.port === "5180")) return "http://localhost:5153/public/products";
    if (path === "/soford" || path.startsWith("/soford/")) return "/soford/public/products";
    return "/public/products";
  })(),
};

const profileEndpoint = (() => {
  const host = location.hostname || "";
  const path = location.pathname || "/";
  if ((host === "localhost" || host === "127.0.0.1") && (!location.port || location.port === "5180")) return "http://localhost:5153/public/site";
  if (path === "/soford" || path.startsWith("/soford/")) return "/soford/public/site";
  return "/public/site";
})();

const fallbackContacts = [{
  name: SITE.contactName,
  title: SITE.contactTitle,
  email: SITE.email,
  phone: SITE.phone,
  whatsapp: SITE.whatsapp,
  wechat: SITE.wechat,
  qq: SITE.qq,
}];
let publicProfile = null;

/** Reject known placeholders so they never render as real contact details. */
function t(key, fallback) {
  return window.sofordT ? window.sofordT(key, fallback) : (fallback ?? key);
}
function tf(key, fallback, vars) {
  let text = t(key, fallback);
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value));
  }
  return text;
}
function catName(category) { return (typeof block==="function" && block("category",category.id)?.title) || t(`cat.${category.id}.name`, category.name); }
function catBlurb(category) { return (typeof block==="function" && block("category",category.id)?.text) || (publicProfile?.terms?.warranty && category.id !== "eva-mats" ? publicProfile.terms.warranty : t(`cat.${category.id}.blurb`, category.blurb)); }

function siteDisplayValue(key, value) {
  if (value == null) return "";
  const text = String(value).trim();
  if (!text) return "";
  if (key === "phone" && /(?:^|\s)0{3,}[\s-]*0{3,}/.test(text)) return "";
  if ((key === "whatsapp" || key === "wechat") && /^0+$/.test(text.replace(/\D/g, ""))) return "";
  if (key === "qq" && !/^\d{5,12}$/.test(text)) return "";
  return text;
}

function formatPhone(value) {
  const digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("86") && digits.length === 13) {
    return `+86 ${digits.slice(2, 5)} ${digits.slice(5, 9)} ${digits.slice(9)}`;
  }
  const text = String(value).trim();
  if (text.startsWith("+")) return text;
  return digits ? `+${digits}` : text;
}

/** WeChat IDs are shown as typed. Phone-shaped values are spaced like a phone number. */
function formatWechat(value) {
  const text = String(value).trim();
  return /^\+?[\d][\d\s-]*$/.test(text) ? formatPhone(text) : text;
}

const CATEGORIES = [
  {
    id: "gym-tiles",
    name: "Rubber Gym Tiles",
    blurb: "High-density 15–50 mm tiles for free-weight zones, CrossFit boxes and commercial gyms. 6–8 year warranty.",
  },
  {
    id: "rubber-rolls",
    name: "Rubber Flooring Rolls",
    blurb: "Seamless 4–10 mm rolls in 1–1.25 m widths, cut to length for large fitness areas. 6–8 year warranty.",
  },
  {
    id: "outdoor-playground",
    name: "Outdoor & Playground",
    blurb: "UV-stable EPDM tiles, dog-bone pavers and safety surfaces for parks and play areas. 6–8 year warranty.",
  },
  {
    id: "artificial-grass",
    name: "Artificial Grass",
    blurb: "PP+PE turf for football pitches, landscaping and gardens, with 6–8 year warranty.",
  },
  {
    id: "eva-mats",
    name: "EVA Foam Mats",
    blurb: "Interlocking tatami and puzzle mats for martial arts, kids' rooms and home gyms.",
  },
];

let PRODUCTS = [];
let byId = new Map();
let catalogError = "";
const categoryOf = (id) => CATEGORIES.find((c) => c.id === id);
const inCategory = (id) => PRODUCTS.filter((p) => p.category === id);

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const localNumber = value => Number(value).toLocaleString(document.documentElement?.lang || "en");
const unitLabel = (unit) => (unit === "Square Meter" ? "m²" : unit === "Piece" ? (typeof label==="function" ? label("piece") : "pc") : unit);
const priced = p => p.priceMin > 0 && p.priceMax >= p.priceMin && /^[A-Z]{3}$/.test(p.currency) && !!p.unit;
const currencyOf = (p) => /^[A-Z]{3}$/.test(p.currency || "") ? p.currency : "USD";
const money = (n, currency = "USD") => {
  const amount = n.toLocaleString(document.documentElement?.lang || "en", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 6
  });
  return (currency === "USD" ? "$" : currency+" ") + amount;
};
const priceText = (p) =>
  !priced(p) ? t("pd.quote","Request a quote") : p.priceMin === p.priceMax ? money(p.priceMin, currencyOf(p)) : `${money(p.priceMin, currencyOf(p))}–${money(p.priceMax, currencyOf(p))}`;
const spec = (p, label) => p.specs.find(([k]) => k === label)?.[1];
const leadTimeText = (p) => p.leadTimeDays > 0 ? localNumber(p.leadTimeDays) : typeof label==="function" ? label("confirmLead") : t("pd.confirmLead","Please confirm");
const comparePrice = (a, b) => currencyOf(a).localeCompare(currencyOf(b)) || a.unit.localeCompare(b.unit) || a.priceMin - b.priceMin;

function thicknessNumbers(raw) {
  const text = String(raw || "");
  if (!/mm/i.test(text)) return [];
  return [...text.matchAll(/(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1])).filter((n) => n > 0 && n <= 80);
}

function matchesThick(raw, bucket) {
  if (bucket === "all") return true;
  const nums = thicknessNumbers(raw);
  if (!nums.length) return false;
  if (bucket === "10") return nums.some((n) => n <= 10);
  if (bucket === "25") return nums.some((n) => n >= 15 && n <= 25);
  if (bucket === "50") return nums.some((n) => n >= 30 && n <= 50);
  return true;
}

function normalizeSearch(value) {
  return value.toLowerCase().replace(/\bmillimet(?:er|re)s?\b/g,"mm").replace(/\bturf\b/g,"grass")
    .replace(/\brubbr\b/g,"rubber").replace(/\b(mat|tile)s\b/g,"$1").replace(/(\d)\s+(mm|cm|m²|kg)(?!\w)/g,"$1$2").trim();
}

function productThickRaw(p) {
  return spec(p, "Thickness") || spec(p, "Pile height") || "";
}

function rangeLabel(nums) {
  if (!nums.length) return "";
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  return min === max ? `${min} mm` : `${min}–${max} mm`;
}

function fromPrice(items) {
  items = items.filter(p=>priced({...p,priceMax:p.priceMax ?? p.priceMin}));
  if (!items.length) return "";
  const counts = {};
  items.forEach((p) => { const key = `${currencyOf(p)}:${p.unit}`; counts[key] = (counts[key] ?? 0) + 1; });
  const group = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  const comparable = items.filter((p) => `${currencyOf(p)}:${p.unit}` === group);
  const first = comparable[0];
  const min = Math.min(...comparable.map((p) => p.priceMin));
  return `${money(min, currencyOf(first))} / ${unitLabel(first.unit)}`;
}

function cardTag(p) {
  const cat = categoryOf(p.category);
  const bits = [catName(cat)];
  if (typeof block==="function" && block("product",p.id)?.title) bits.unshift(block("product",p.id).title);
  const color = (spec(p, "Color") || "").split(/[,/]/)[0].trim();
  if (color && color.length <= 18) bits.push(color);
  return bits.join(" · ");
}

function cardHtml(p, previewWidth = 350, priority = false, defer = false) {
  const thickness = rangeLabel(thicknessNumbers(productThickRaw(p)));
  const quoteHref = `index.html?product=${encodeURIComponent(p.id)}#contact`;
  const sampleHref = `index.html?product=${encodeURIComponent(p.id)}&sample=1#contact`;
  return `
    <article class="card" data-id="${escapeHtml(p.id)}">
      <a class="card-open" href="product.html?id=${encodeURIComponent(p.id)}">
        <div class="card-img"><img width="480" height="480" data-fallback="${escapeHtml(p.images[0])}" ${defer ? "data-card-src" : "src"}="${escapeHtml(typeof thumbUrl==="function"?thumbUrl(p.images[0],previewWidth):p.images[0])}" alt="" ${priority ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer"></div>
        <div class="card-body">
          <span class="card-tag">${escapeHtml(cardTag(p))}</span>
          <h3 dir="auto" title="${escapeHtml(p.title)}">${escapeHtml(p.title)}</h3>
          <div class="card-facts">
            ${thickness ? `<bdi class="card-thickness">${escapeHtml(thickness)}</bdi>` : ""}
            <span class="card-id" dir="ltr"><b>SOFORD</b> <span>#${escapeHtml(p.id)}</span></span>
          </div>
          <div class="card-meta">
            ${SITE.showPrices && priced(p) ? `<span class="price" dir="ltr">${escapeHtml(priceText(p))} <small>/ ${escapeHtml(unitLabel(p.unit))}</small></span>` : ""}
            <span>${escapeHtml(tf("card.moq", "MOQ {n} {unit}", { n: localNumber(p.moq), unit: unitLabel(p.unit) }))}</span>
          </div>
        </div>
      </a>
      ${typeof cardTools==="function"?cardTools(p):""}<div class="pick"><label><input type="checkbox" data-pick ${typeof comparisonState==="function"?comparisonState(p.id):""}> ${typeof label === "function" ? label("compare") : "Compare"}</label><button type="button" data-open-compare aria-label="${escapeHtml(typeof label === "function" ? label("compare") : "Compare")}">→</button></div>
      <div class="card-actions">
        <a class="quote" href="${quoteHref}">${escapeHtml(t("card.quote", "Quote"))}</a>
        <a href="${sampleHref}">${escapeHtml(t("card.sample", "Sample"))}</a>
      </div>
    </article>`;
}

/* ---------- Product page ---------- */

function loadDetail(id) {
  if (!/^[\w-]+$/.test(id)) return Promise.resolve("");
  return fetch(`${SITE.catalogEndpoint}/${encodeURIComponent(id)}`, {
    credentials: "omit",
    signal: AbortSignal.timeout(20_000),
  }).then(async (response) => {
    if (!response.ok) return "";
    const body = await response.json().catch(() => ({}));
    return typeof body.description === "string" ? body.description : "";
  }).catch(() => "");
}

function pageOffset(query) {
  const offset = Number(query.get("offset"));
  return Number.isSafeInteger(offset) && offset>=0 && offset<=2147483647 ? offset : 0;
}

function restoreCount() {
  return Math.max(24, Math.min(5000, Number(history.state?.shown) || 24));
}

async function fetchView(view, params, signal) {
  const query = new URLSearchParams({...params, view});
  if(view==="list") {
    query.set("cards","1");
    query.set("lang",document.documentElement.lang);
  }
  const url = SITE.catalogEndpoint + "?" + query;
  const first = window.sofordFirstList;
  delete window.sofordFirstList;
  let data;
  if (!signal && first?.url === url) data = await first.data;
  else {
    const timeout=AbortSignal.timeout(20000);
    const response = await fetch(url, {
      credentials:"omit", signal:signal && AbortSignal.any ? AbortSignal.any([signal,timeout]) : timeout
    });
    if (!response.ok) throw new Error(String(response.status));
    data = await response.json();
  }
  if (Array.isArray(data)) return data.map(localProduct);
  if (data.items) data.items = data.items.map(localProduct);
  if (data.extra) data.extra = data.extra.map(localProduct);
  return data;
}

async function loadCatalog() {
  const page = document.body.dataset.page;
  const query = new URLSearchParams(location.search);
  const params = {};
  if (page === "catalog") {
    for (const key of ["cat","q","sort","thick","material","color","use","size","min","basis","moq","price"])
      if (query.get(key)) params[key] = query.get(key);
    params.limit = restoreCount();
    params.offset = pageOffset(query);
  }
  params.id = query.get(page === "home" ? "product" : "id") || "";
  params.ids = [...selection,...recentIds,...favorites,...basket.map(x=>x.id)].join(",");
  const data = await fetchView(page === "catalog" ? "list" : page, params);
  if (Array.isArray(data)) PRODUCTS = data;
  else {
    summary = data;
    currentDetail = data.description;
    PRODUCTS = data.items;
  }
  byId = new Map([...(summary?.extra || []),...PRODUCTS].map(p => [String(p.id),p]));
}

function sanitizeDetail(html) {
  const box = document.createElement("template");
  if (!("innerHTML" in box) || !box.content) return "";
  box.innerHTML = String(html || "");
  const allowed = new Set(["DIV", "SPAN", "P", "BR", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "H1", "H2", "H3", "H4", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "IMG", "A", "SUP", "SUB", "HR", "FIGURE", "FIGCAPTION", "COLGROUP", "COL"]);
  const dropped = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "FORM", "INPUT", "BUTTON", "TEXTAREA", "SELECT", "SVG", "VIDEO", "AUDIO", "NOSCRIPT", "LINK", "META"]);
  const walk = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) walk(child);
      else if (child.nodeType !== 3) child.remove();
    }
    if (node.nodeType !== 1 || node.tagName === undefined) return;
    if (!allowed.has(node.tagName)) {
      const parent = node.parentNode;
      if (!parent) return;
      if (dropped.has(node.tagName)) node.remove();
      else {
        while (node.firstChild) parent.insertBefore(node.firstChild, node);
        node.remove();
      }
      return;
    }
    for (const attr of [...node.attributes]) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim();
      if (name === "style" && node.tagName === "DIV" && /border-bottom/i.test(value) && node.querySelector(":scope > span")) node.classList.add("pd-ali-title");
      if (name.startsWith("on") || name === "id" || name.startsWith("data-")) node.removeAttribute(attr.name);
      else if (name === "href" || name === "src") {
        if (/^(javascript|data):/i.test(value)) node.removeAttribute(attr.name);
        else if (value.startsWith("//")) node.setAttribute(name, `https:${value}`);
        else if (!/^https?:\/\//i.test(value)) node.removeAttribute(attr.name);
      } else if (name === "style") {
        node.removeAttribute(attr.name);
      } else if (!["colspan", "rowspan", "alt", "title", "width", "height", "align", "valign", "border", "cellpadding", "cellspacing"].includes(name)) {
        node.removeAttribute(attr.name);
      }
    }
    if (node.tagName === "A" && node.getAttribute("href")) {
      node.setAttribute("rel", "noopener noreferrer");
      node.setAttribute("target", "_blank");
    }
    if (node.tagName === "IMG") {
      node.setAttribute("referrerpolicy", "no-referrer");
      node.setAttribute("loading", "lazy");
    }
  };
  walk(box.content);
  return box.innerHTML;
}

function detailBlank(node) {
  if (node.nodeType === 3) return !node.textContent.replace(/\u00a0/g, " ").trim();
  if (node.nodeType !== 1) return true;
  if (node.tagName === "IMG" || node.querySelector("img")) return false;
  return !(node.textContent || "").replace(/\u00a0/g, " ").trim();
}

function tidyDetail(html) {
  const box = document.createElement("template");
  if (!("innerHTML" in box) || !box.content) return html;
  box.innerHTML = html;
  // Imported Alibaba commercial sections may contain old sales contacts and terms.
  // Keep the technical description; current company terms are shown separately.
  const headings = [...box.content.querySelectorAll("p, h1, h2, h3, h4, strong, b, span")];
  for (const heading of headings) {
    if (!/^(FAQ|Contact\s*Us|Contact\s*Information)$/i.test((heading.textContent || "").trim())) continue;
    let current = heading;
    while (current.parentElement && current.parentElement.textContent.trim() === heading.textContent.trim()) current = current.parentElement;
    let parent = current.parentNode;
    while (current) {
      while (current.nextSibling) current.nextSibling.remove();
      if (current === heading || current.textContent.trim() === heading.textContent.trim()) current.remove();
      if (!parent || parent === box.content) break;
      current = parent;
      parent = current.parentNode;
    }
    break;
  }
  box.content.querySelectorAll("tr").forEach((row) => {
    if ([...row.querySelectorAll("td, th")].some((cell) => /^(?:pa\s*)?(payment\s*(term[s]?)?|delivery\s*time|lead\s*time|warranty|port)$/i.test(cell.textContent.replace(/\s+/g, " ").trim()))) row.remove();
  });
  box.content.querySelectorAll("p").forEach((p) => {
    const text = (p.textContent || "").replace(/\u00a0/g, " ").trim();
    if (!text && !p.querySelector("img")) p.remove();
  });
  const images = new Set();
  box.content.querySelectorAll("img").forEach(img=>{
    const src = img.getAttribute("src");
    if (!src || images.has(src)) img.remove();
    else {
      images.add(src);
      img.loading = "lazy";
      img.decoding = "async";
    }
  });
  // Alibaba puts &nbsp; or an empty cell beside photos, which becomes a blank column.
  box.content.querySelectorAll("p, div, td").forEach((el) => {
    if (![...el.childNodes].some((node) => node.nodeType === 1 && node.tagName === "IMG")) return;
    for (const node of [...el.childNodes]) {
      if (detailBlank(node)) node.remove();
    }
  });
  box.content.querySelectorAll("table").forEach((table) => {
    const imgs = [...table.querySelectorAll("img")];
    if (!imgs.length) return;
    if ((table.textContent || "").replace(/\u00a0/g, " ").trim()) return;
    const wrap = document.createElement("div");
    wrap.className = "pd-photos";
    imgs.forEach((img) => wrap.append(img));
    table.replaceWith(wrap);
  });

  return box.innerHTML;
}

function highlightCells(p) {
  const slots = [
    [spec(p, "Thickness"), "pd.thickness", "Thickness"],
    [spec(p, "Pile height"), "pd.pile", "Pile height"],
    [spec(p, "Size"), "pd.size", "Size"],
    [spec(p, "Width"), "pd.width", "Width"],
    [spec(p, "Material"), "pd.material", "Material"],
  ];
  const cells = [];
  for (const [value, key, fallback] of slots) {
    if (!value) continue;
    if (key === "pd.pile" && spec(p, "Thickness")) continue;
    if (key === "pd.width" && spec(p, "Size")) continue;
    cells.push(`<div><small>${escapeHtml(t(key, fallback))}</small><b>${escapeHtml(value)}</b></div>`);
    if (cells.length === 3) break;
  }
  return cells.join("");
}

function inquiryPanel(product) {
  const roles = ["distributor", "contractor", "project"];
  return `
    <form class="form pd-form" data-pd-form>
      <div class="pd-form-head">
        <h3>${escapeHtml(t("pd.quote", "Request a quote"))}</h3>
      </div>
      <div class="field full buyer-type">
        <span>${escapeHtml(t("form.buyer", "I am a"))}</span>
        <div class="segments">
          ${roles.map((id) => `<label><input type="radio" name="buyerType" value="${id}"> <span>${escapeHtml(t(`form.buyer.${id}`, id))}</span></label>`).join("")}
        </div>
      </div>
      <div class="field"><label>${escapeHtml(t("form.name", "Your name *"))}</label><input name="name" required maxlength="100" autocomplete="name"></div>
      <div class="field"><label>${escapeHtml(t("form.email", "Email *"))}</label><input name="email" type="email" required maxlength="200" autocomplete="email"></div>
      <div class="field"><label>${escapeHtml(t("form.company", "Company"))}</label><input name="company" maxlength="200" autocomplete="organization"></div>
      <div class="field"><label>${escapeHtml(t("form.country", "Country"))}</label><input name="country" maxlength="100" autocomplete="country-name"></div>
      <div class="field full"><label>${escapeHtml(t("form.product", "Product"))}</label><input name="product" readonly value="${escapeHtml(product.title)}"></div>
      <div class="field"><label>${escapeHtml(t("form.qty", "Quantity"))}</label><input name="quantity" maxlength="100" placeholder="${escapeHtml(t("form.qtyPh", ""))}"></div>
      <div class="field full"><label>${escapeHtml(t("form.msg", "Message *"))}</label><textarea name="message" required minlength="10" maxlength="5000"></textarea></div>
      <div hidden aria-hidden="true"><label>Website</label><input name="website" tabindex="-1" autocomplete="off"></div>
      <div class="form-confirm" data-confirm>
        <h3>${escapeHtml(t("form.sentTitle", "Inquiry received"))}</h3>
        <p data-confirm-copy></p>
        <p data-confirm-email></p>
      </div>
      <div class="form-actions full">
        <p class="form-note" role="status">${escapeHtml(t("form.privacy", "We never share your details."))}</p>
        <button class="btn btn-primary" type="submit">${escapeHtml(t("form.send", "Send inquiry"))}</button>
      </div>
    </form>`;
}

async function renderProduct() {
  const root = document.querySelector("[data-product-root]");
  if (!root) return;
  if (catalogError) {
    const failedCrumbs = document.querySelector("[data-crumbs]");
    if (failedCrumbs) failedCrumbs.hidden = true;
    root.innerHTML = `<div class="empty"><p>${escapeHtml(catalogError)}</p></div>`;
    return;
  }
  const id = new URLSearchParams(location.search).get("id") || "";
  const p = byId.get(id);
  const crumbs = document.querySelector("[data-crumbs]");
  if (!p) {
    if (crumbs) crumbs.hidden = true;
    root.innerHTML = `<div class="empty"><p>${escapeHtml(t("pd.missing", "This product is no longer listed."))}</p><p><a class="btn btn-dark" href="products.html">${escapeHtml(t("pd.backCatalog", "Back to products"))}</a></p></div>`;
    return;
  }
  const cat = categoryOf(p.category);
  if (crumbs) {
    crumbs.innerHTML = `<a href="index.html">${escapeHtml(t("catalog.home", "Home"))}</a><span aria-hidden="true">/</span><a href="products.html">${escapeHtml(t("nav.products", "Products"))}</a><span aria-hidden="true">/</span><a href="products.html?cat=${encodeURIComponent(p.category)}">${escapeHtml(catName(cat))}</a>`;
  }
  document.title = `${p.title} — Soford`;
  // Keep the snapshot photo (and its in-flight request) when the gallery takes over.
  let photo = root.querySelector(".product-placeholder img");
  if (!photo || photo.getAttribute("src") !== p.images[0]) {
    photo = new Image();
    photo.referrerPolicy = "no-referrer";
    photo.fetchPriority = "high";
    photo.src = p.images[0];
    root.querySelector(".product-placeholder .pd-main")?.replaceChildren(photo);
  }
  photo.alt = p.title;
  const detailText = tidyDetail(sanitizeDetail(currentDetail ?? await loadDetail(id))).trim();
  const excerpt = p.translatedDescription || detailText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  document.querySelector('meta[name="description"]')?.setAttribute("content", excerpt.slice(0, 160) || p.title);
  const dimensions = new Set(["Thickness","Size","Width","Length","Pile height","Gauge","Density"]);
  const rows = [true,false].map(measurements=>{
    const group = p.specs.filter(([k]) => k !== "Delivery Time" && dimensions.has(k)===measurements);
    if (!group.length) return "";
    return '<tbody><tr><th colspan="2">'+(measurements?label("size"):label("specs"))+'</th></tr>'+
      group.map(([k,v])=>'<tr><th>'+escapeHtml(specName(k))+'</th><td>'+escapeHtml(v)+'</td></tr>').join("")+'</tbody>';
  }).join("");
  const highlights = highlightCells(p);
  const related = inCategory(p.category).filter((item) => item.id !== p.id).slice(0, 3);
  root.innerHTML = `
    <div class="pd">
      <div class="pd-gallery">
        <div class="pd-main">
          <button class="pd-zoom" type="button" aria-label="${escapeHtml(t("pd.zoom", "Enlarge photo"))}">
          </button>
        </div>
        <div class="pd-thumbs">
          ${p.images
            .map(
              (src, i) =>
                `<button type="button" data-src="${escapeHtml(src)}"${i === 0 ? ' aria-current="true"' : ""}><img data-fallback="${escapeHtml(src)}" src="${escapeHtml(thumbUrl(src,100))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></button>`,
            )
            .join("")}
        </div>
      </div>
      <div class="pd-info">
        <span class="eyebrow">${escapeHtml(catName(cat))}</span>
        <h1 dir="auto">${escapeHtml(p.title)}</h1>
        ${highlights ? `<div class="pd-highlight">${highlights}</div>` : ""}
        <div class="pd-buy">
          ${SITE.showPrices && priced(p) ? `<div><small data-price-label>${escapeHtml(publicProfile?.terms?.tradeTerms ? label("price") : t("pd.fob", "FOB price"))}</small><b dir="ltr">${escapeHtml(priceText(p))}</b><small>${escapeHtml(tf("pd.per", "per {unit}", { unit: unitLabel(p.unit) }))}</small></div>` : ""}
          <div><small>${escapeHtml(t("pd.min", "Minimum order"))}</small><b>${localNumber(p.moq)}</b><small>${escapeHtml(unitLabel(p.unit))}</small></div>
          <div><small>${escapeHtml(t("pd.lead", "Lead time"))}</small><b>${escapeHtml(leadTimeText(p))}</b>${p.leadTimeDays > 0 ? `<small>${escapeHtml(t("pd.days", "days"))}</small>` : ""}</div>
        </div>
        ${rows ? `<table class="specs">${rows}</table>` : ""}
        ${p.keywords.length ? `<div class="chips">${p.keywords.map((k) => `<span class="chip">${escapeHtml(k)}</span>`).join("")}</div>` : ""}
        <div class="pd-actions" data-id="${escapeHtml(p.id)}">
          <button class="btn btn-line" data-add>＋ ${label("basket")}</button>
          <a class="btn btn-primary" href="#inquiry">${escapeHtml(t("pd.quote", "Request a quote"))}</a>
          <button class="btn btn-line" type="button" data-pd-sample>${escapeHtml(t("pd.sample", "Ask for a sample"))}</button>
        </div>
      </div>
    </div>
    <section class="pd-detail">
      <h2>${escapeHtml(t("pd.detail", "Product details"))}</h2>
      ${p.translatedDescription ? `<p>${escapeHtml(p.translatedDescription)}</p>` : ""}
      ${detailText ? `<div class="pd-html">${detailText}</div>` : `<p class="pd-empty">${escapeHtml(t("pd.noDetail", "The full description is not available here. Send an inquiry and we will share the data sheet."))}</p>`}
    </section>
    ${related.length ? `<section class="pd-related"><h2>${escapeHtml(t("pd.related", "More in this line"))}</h2><div class="grid">${related.map(p=>cardHtml(p)).join("")}</div></section>` : ""}
    <section class="pd-inquiry-block" id="inquiry">${inquiryPanel(p)}</section>`;
  root.querySelector(".pd-zoom").append(photo);
  gallery(root,p);
  productExtras(root,p);
  const relatedSection = root.querySelector(".pd-related");
  if (relatedSection) root.append(relatedSection);
  const form = root.querySelector("[data-pd-form]");
  root.querySelector("[data-pd-sample]").onclick = () => quickInquiry([p],true);
  document.querySelectorAll('a[href="#inquiry"]').forEach(a=>a.addEventListener("click",()=>{
    form.classList.remove("is-sent");
    root.querySelector("#inquiry").scrollIntoView({block:"start"});
  }));
  bindInquiryForm(form, p);
  // Wait for the form's contact link, not for profile data before painting the gallery.
  profileReady.then(() => {
    root.querySelector(".pd-info .eyebrow").textContent = catName(cat);
    if (crumbs) crumbs.lastElementChild.textContent = catName(cat);
    const dock = document.querySelector("body[data-page=product] .dock");
    if (dock) {
      dock.querySelector(".chat-link")?.remove();
      const preview = document.querySelector("#inquiry .form-actions a");
      if (preview) {
        const link = document.createElement("button");
        link.type="button";
        link.className="chat-link";
        link.textContent="WhatsApp";
        link.onclick=()=>preview.click();
        dock.prepend(link);
      }
    }
  });
}

/* ---------- Header ---------- */

const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
function setNavigation(open, restoreFocus = false) {
  nav.classList.toggle("open", open);
  if(open) loadMenuImages();
  toggle.setAttribute("aria-expanded", String(open));
  if (restoreFocus) toggle.focus({preventScroll:true});
}

toggle?.addEventListener("click", () => setNavigation(!nav.classList.contains("open")));
nav?.addEventListener("click", e => {
  if (e.target.closest("a")) setNavigation(false);
});

/* ---------- Contact details & footer ---------- */

const CONTACT_ICONS = {
  person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="3"/><path d="M5 19c1.4-3 3.6-4.5 7-4.5s5.6 1.5 7 4.5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21l1.6-4.8A9 9 0 1112 21a9 9 0 01-4.2-1z"/></svg>',
  wechat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h10a3 3 0 013 3v3a3 3 0 01-3 3H8l-3 2v-2a3 3 0 01-1-2v-4a3 3 0 013-3z"/><path d="M11 12h8a2 2 0 012 2v2a2 2 0 01-2 2h-1v2l-2-2"/></svg>',
  qq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M9 9.5c.6-1 1.6-1.5 3-1.5 2 0 3 1 3 2.2 0 2.2-6 1.2-6 4.3 0 1.2 1 2.2 3 2.2 1.5 0 2.6-.6 3.2-1.6"/></svg>',
};

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function safeEmail(value) {
  const text = String(value || "").trim();
  return /^[^\s<>"']+@[^\s<>"']+\.[^\s<>"']+$/.test(text) ? text : "";
}

function normalizePublicContact(raw) {
  const source = raw || {};
  return {
    name: siteDisplayValue("name", source.name),
    title: siteDisplayValue("title", source.title),
    email: safeEmail(siteDisplayValue("email", source.email)),
    phone: siteDisplayValue("phone", source.phone),
    whatsapp: siteDisplayValue("whatsapp", source.whatsapp),
    wechat: siteDisplayValue("wechat", source.wechat),
    qq: siteDisplayValue("qq", source.qq),
  };
}

function contactHasDetail(person) {
  return Object.values(person).some((value) => value);
}

function contactLine(icon, label, inner) {
  return `<div class="contact-line">${icon}<div><small>${escapeHtml(label)}</small>${inner}</div></div>`;
}

function contactCard(person) {
  const rows = [];
  if (person.name || person.title) {
    rows.push(contactLine(CONTACT_ICONS.person, t("contact.person", "Contact"),
      `${person.name ? `<span>${escapeHtml(person.name)}</span>` : ""}${person.title ? `<small class="contact-role">${escapeHtml(person.title)}</small>` : ""}`));
  }
  if (person.email) rows.push(contactLine(CONTACT_ICONS.mail, t("contact.email", "Email"), `<a href="mailto:${escapeHtml(person.email)}">${escapeHtml(person.email)}</a>`));
  if (person.phone) rows.push(contactLine(CONTACT_ICONS.phone, t("contact.phone", "Phone"), `<a href="tel:${person.phone.replace(/[^\d+]/g, "")}">${escapeHtml(formatPhone(person.phone))}</a>`));
  if (person.whatsapp) rows.push(contactLine(CONTACT_ICONS.chat, t("contact.whatsapp", "WhatsApp"), `<a href="https://wa.me/${person.whatsapp.replace(/\D/g, "")}" target="_blank" rel="noopener">${escapeHtml(formatPhone(person.whatsapp))}</a>`));
  if (person.wechat) rows.push(contactLine(CONTACT_ICONS.wechat, t("contact.wechat", "WeChat"), `<span>${escapeHtml(formatWechat(person.wechat))}</span>`));
  if (person.qq) rows.push(contactLine(CONTACT_ICONS.qq, t("contact.qq", "QQ"), `<a href="https://wpa.qq.com/msgrd?v=3&uin=${encodeURIComponent(person.qq.replace(/\D/g, ""))}&site=qq&menu=yes" target="_blank" rel="noopener">${escapeHtml(person.qq)}</a>`));
  return rows.length ? `<div class="contact-person">${rows.join("")}</div>` : "";
}

function footerContactRows(person, gap) {
  const rows = [];
  const gapAttr = gap ? ' class="footer-contact-gap"' : "";
  if (person.name || person.title) {
    rows.push(`<li${gapAttr} data-contact-row><span class="footer-contact-name">${escapeHtml(person.name)}</span>${person.title ? `<span class="footer-contact-role">${escapeHtml(person.title)}</span>` : ""}</li>`);
  }
  if (person.email) rows.push(`<li data-contact-row><a href="mailto:${escapeHtml(person.email)}">${escapeHtml(person.email)}</a></li>`);
  if (person.phone) rows.push(`<li data-contact-row><a href="tel:${person.phone.replace(/[^\d+]/g, "")}">${escapeHtml(formatPhone(person.phone))}</a></li>`);
  if (person.whatsapp) rows.push(`<li data-contact-row><a href="https://wa.me/${person.whatsapp.replace(/\D/g, "")}" target="_blank" rel="noopener">WhatsApp ${escapeHtml(formatPhone(person.whatsapp))}</a></li>`);
  if (person.wechat) rows.push(`<li data-contact-row><span>WeChat ${escapeHtml(formatWechat(person.wechat))}</span></li>`);
  if (person.qq) rows.push(`<li data-contact-row><a href="https://wpa.qq.com/msgrd?v=3&uin=${encodeURIComponent(person.qq.replace(/\D/g, ""))}&site=qq&menu=yes" target="_blank" rel="noopener">QQ ${escapeHtml(person.qq)}</a></li>`);
  return rows.join("");
}

function renderContacts(contacts) {
  const people = contacts.map(normalizePublicContact).filter(contactHasDetail);
  document.querySelectorAll("[data-contacts]").forEach((root) => {
    root.innerHTML = people.map(contactCard).join("");
  });
  document.querySelectorAll("[data-footer-contacts]").forEach((ul) => {
    ul.querySelectorAll("[data-contact-row]").forEach((row) => row.remove());
    const html = people.map((person, index) => footerContactRows(person, index > 0)).join("");
    const inquiry = ul.querySelector("[data-footer-inquiry]");
    if (inquiry) inquiry.insertAdjacentHTML("beforebegin", html);
    else ul.insertAdjacentHTML("afterbegin", html);
  });
}

function applySiteFields() {
  document.querySelectorAll("[data-site]").forEach((el) => {
    const key = el.dataset.site;
    let value = siteDisplayValue(key, SITE[key]);
    if (key === "alibabaStore") value = safeHttpUrl(value);
    const slot = el.closest("[data-site-optional]") ?? el.closest("li") ?? el;
    if (!value) {
      slot.hidden = true;
      return;
    }
    slot.hidden = false;
    if (key === "email") el.href = `mailto:${value}`;
    if (key === "phone") el.href = `tel:${value.replace(/[^\d+]/g, "")}`;
    if (key === "whatsapp") el.href = `https://wa.me/${value.replace(/\D/g, "")}`;
    if (key === "qq") el.href = `https://wpa.qq.com/msgrd?v=3&uin=${encodeURIComponent(value.replace(/\D/g, ""))}&site=qq&menu=yes`;
    if (key === "alibabaStore") el.href = value;
    if (!el.dataset.keepText) {
      const shown = key === "phone" || key === "whatsapp" ? formatPhone(value) : key === "wechat" ? formatWechat(value) : value;
      el.textContent = `${el.dataset.sitePrefix || ""}${shown}`;
    }
  });
}

function applyTerms(terms) {
  if (!terms || typeof terms !== "object") terms={};
  const set = (key, text) => {
    const value = String(text || "").trim();
    if (!value) return;
    document.querySelectorAll(`[data-term="${key}"]`).forEach((el) => {
      el.textContent = value;
      el.removeAttribute("data-i18n");
    });
  };
  set("moq", terms.moq);
  set("sample", terms.sample);
  set("warranty", terms.warranty);
  set("payment", terms.payment);
  set("leadTime", terms.leadTime || label("confirmLead"));
  set("tradeTerms", terms.tradeTerms);
  const lead = [String(terms.leadTime || "").trim(),label("timing")].filter(Boolean).join(" · ");
  const trade = String(terms.tradeTerms || "").trim();
  if (lead || trade) set("lead", [lead, trade].filter(Boolean).join(" "));
  const replaceCopy = (key, value) => {
    if (!value) return;
    document.querySelectorAll(`[data-i18n="${key}"]`).forEach((el) => { el.textContent = value; el.removeAttribute("data-i18n"); });
  };
  replaceCopy("why.reports", terms.warranty);
  replaceCopy("why.sample.body", terms.sample);
  replaceCopy("step.2.body", terms.sample);
  replaceCopy("step.4.body", lead);
  replaceCopy("step.4.need", lead);
  replaceCopy("step.6.body", trade);
  replaceCopy("step.6.need", trade);
  if (lead) document.querySelectorAll('.step [data-i18n="step.4.need"], .step:nth-child(4) .step-need').forEach((el) => { el.hidden = true; });
  if (trade) document.querySelectorAll('.step [data-i18n="step.6.need"], .step:nth-child(6) .step-need').forEach((el) => { el.hidden = true; });
  if (terms.warranty) {
    document.querySelectorAll('.cert-row').forEach((el) => { el.hidden = true; });
    replaceCopy("app.garden.metric", terms.warranty);
    replaceCopy("stats.tested", label("warranty"));
  }
  if (terms.sample || trade) replaceCopy("hero.proof", [trade || t("step.6.body", ""), terms.sample || t("faq.3.a", "")].filter(Boolean).join(" · "));
  if (lead) replaceCopy("stats.lead", t("pd.lead", "Lead time"));
  if (terms.moq) replaceCopy("stats.moq", t("pd.min", "Minimum order"));
}

function applyProfile(profile) {
  if (!profile || typeof profile !== "object") return;
  publicProfile = profile;
  if (document.body.dataset.page === "home") renderBanner();
  if (typeof profile.company === "string") SITE.company = profile.company;
  if (typeof profile.address === "string") SITE.address = profile.address;
  if (typeof profile.alibabaStore === "string") SITE.alibabaStore = profile.alibabaStore;
  renderContacts(Array.isArray(profile.contacts) ? profile.contacts : fallbackContacts);
  applySiteFields();
  applyTerms(profile.terms);
  if (profile.terms?.tradeTerms) document.querySelectorAll('[data-price-label]').forEach((el) => { el.textContent = label("price"); });
  document.querySelectorAll('[data-i18n="footer.about"], [data-i18n="footer.rights"]').forEach((el) => {
    const template = el.dataset.companyTemplate || el.textContent;
    el.dataset.companyTemplate = template;
    el.textContent = template.replace("Qingdao SoFord Import And Export Co., Ltd.", SITE.company);
  });
  const category = categoryOf(new URLSearchParams(location.search).get("cat"));
  const categoryCopy = document.querySelector('[data-sub]');
  if (category && categoryCopy) categoryCopy.textContent = catBlurb(category);
}

async function loadPublicSite() {
  try {
    const response = await fetch(profileEndpoint, { credentials: "omit", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return applyTerms({});
    applyProfile(await response.json());
  } catch {
    if (typeof label==="function") applyTerms({});
  }
}

renderContacts(fallbackContacts);
applySiteFields();
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
document.querySelectorAll("[data-footer-cats]").forEach((ul) => {
  ul.innerHTML = CATEGORIES.map((c) => `<li><a href="products.html?cat=${c.id}">${escapeHtml(catName(c))}</a></li>`).join("");
});
const profileReady = typeof fetch === "function" && document.body?.dataset?.page ? loadPublicSite() : null;
if (!SITE.claimsVerified) {
  document.querySelectorAll("[data-claim='reply-sla']").forEach((el) => {
    el.textContent = t("contact.slaSoft", "Get a quote — we reply as soon as we can.");
  });
}

/* ---------- Home page ---------- */

function renderHome() {
  const stats = {
    products: catalogError ? "—" : `${summary?.size ?? PRODUCTS.length}`,
    lines: summary?.groups.length ?? CATEGORIES.length,
  };
  document.querySelectorAll("[data-stat]").forEach((el) => (el.textContent = stats[el.dataset.stat]));

  // Hand-picked hero and category images; fall back to the first product of the category.
  const heroPicks = ["gym-tiles", "artificial-grass", "outdoor-playground"];
  const heroImgs = document.querySelectorAll(".hero-visual img");
  heroPicks.forEach((id, i) => {
    const items = inCategory(id);
    const pick = items[i === 0 ? 1 : 0] ?? items[0] ?? (i === 0 ? PRODUCTS[0] : null);
    if (!heroImgs[i] || heroImgs[i].hasAttribute("src")) return;
    if (!pick) heroImgs[i].hidden = true;
    else {
      const img = heroImgs[i];
      img.dataset.fallback=pick.images[0];
      img.src=i ? thumbUrl(pick.images[0],350) : pick.images[0];
      img.alt = catName(categoryOf(id));
      if (i) {
        img.tabIndex = 0;
        img.setAttribute("role","link");
        img.onclick = () => location.assign("products.html?cat="+id);
        img.onkeydown = e => {if (e.key === "Enter") img.click();};
      }
    }
  });

  const scenePick = {
    gym: ["gym-tiles", 0],
    home: ["gym-tiles", 4],
    play: ["outdoor-playground", 0],
    field: ["artificial-grass", 0],
    garden: ["artificial-grass", 3],
    martial: ["eva-mats", 0],
  };
  document.querySelectorAll("[data-scene]").forEach((el) => {
    const [cat, index] = scenePick[el.dataset.scene] || [];
    const items = inCategory(cat);
    const pick = items[index] || items[0];
    const img = el.querySelector("img");
    if (img && pick) { img.dataset.fallback=pick.images[0]; img.src=thumbUrl(pick.images[0],500); }
  });

  document.querySelector("[data-cats]").innerHTML = CATEGORIES.map((c) => {
    const items = inCategory(c.id);
    if (!items.length) return "";
    const custom = safeHttpUrl(block("category",c.id)?.image);
    const preview = custom || thumbUrl(items[0].images[0],500);
    const range = rangeLabel(groupInfo(c.id)?.range ?? items.flatMap(item => thicknessNumbers(productThickRaw(item))));
    const price = SITE.showPrices && groupPrice(c.id,items);
    const n = groupInfo(c.id)?.count ?? items.length;
    const count = n === 1 ? tf("catalog.count1", "{n} product", { n }) : tf("catalog.models", "{n} models", { n });
    const action = price ? tf("catalog.from", "From {price}", { price }) : t("catalog.viewModels", "View models");
    return `
      <a class="cat" data-category="${c.id}" href="products.html?cat=${c.id}&amp;lang=${encodeURIComponent(document.documentElement.lang)}">
        <img src="${escapeHtml(preview)}" data-fallback="${escapeHtml(items[0].images[0])}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        <span class="count">${escapeHtml(count)}</span>
        <div class="cat-body">
          <h3>${escapeHtml(catName(c))}</h3>
          <div class="cat-meta">
            ${range ? `<bdi class="range">${escapeHtml(range)}</bdi>` : ""}
            <span class="from">${escapeHtml(action)}</span>
          </div>
        </div>
      </a>`;
  }).join("");

  const featuredPlan = { "gym-tiles": 2, "rubber-rolls": 2, "outdoor-playground": 2, "artificial-grass": 1, "eva-mats": 1 };
  const featured = Object.entries(featuredPlan).flatMap(([id, n]) => inCategory(id).slice(0, n));
  document.querySelector("[data-featured]").innerHTML = catalogError
    ? `<div class="empty"><p>${escapeHtml(catalogError)}</p></div>`
    : featured.map(p=>cardHtml(p)).join("");

  // Inquiry form, optionally prefilled from a product dialog link.
  const form = document.querySelector("#inquiry");
  const params = new URLSearchParams(location.search);
  const product = byId.get(params.get("product"));
  const productSelect = form.elements.product;
  if (product && params.get("sample")) {
    form.dataset.intent = "sample";
    form.dataset.draft = "home-sample-"+product.id;
  }
  productSelect.innerHTML = product
    ? `<option selected>${escapeHtml(product.title)}</option>`
    : `<option value="">${escapeHtml(t("form.general", "General inquiry"))}</option>` +
      CATEGORIES.map((c) => `<option>${escapeHtml(catName(c))}</option>`).join("");
  if (product) {
    productSelect.disabled = true;
    if (!form.elements.message.value.trim()) form.elements.message.value = params.get("sample")
      ? tf("form.sampleMsg", "Hello, I would like to request a sample of \"{title}\". Please let me know the cost and shipping time.", { title: product.title })
      : tf("form.quoteMsg", "Hello, I am interested in \"{title}\". Please quote for ___ {unit}, delivered to ___.", { title: product.title, unit: unitLabel(product.unit) });
  }

  bindInquiryForm(form, product);
  form.querySelector('[type="submit"]').disabled = false;
}

// Only these counters are available to local diagnostics. Never enumerate draft storage.
const inquiryEvents=new Set(["started","items","contact","message","attachment","invalid",
  "left_items","left_contact","left_message","left_attachment","attempt","retry","prepare",
  "network","limited","rejected","timeout","unconfirmed","received","recovered","interrupted"]);

// A reset partway through a form would drop the denominator while retaining its outcome.
let activeInquiryCount=0;
function inquirySummary() {
  const summary={};
  try {
    for(const group of ["multi","other"]) {
      const counts={};
      for(const event of inquiryEvents) {
        const value=Number(sessionStorage.getItem("soford.metrics."+group+"."+event));
        counts[event]=Number.isSafeInteger(value) && value>0 ? value : 0;
      }
      summary[group]={counts,
        confirmationRate:counts.started ? counts.received/counts.started : null,
        interruptionRate:counts.started ? counts.interrupted/counts.started : null};
    }
    return summary;
  } catch { return null; }
}

function clearInquiryMetrics() {
  if(activeInquiryCount) return false;
  try {
    for(const group of ["multi","other"])
      for(const event of inquiryEvents) sessionStorage.removeItem("soford.metrics."+group+"."+event);
    return true;
  } catch { return false; }
}

// Tab-local counts only. Never persist field values, request identifiers or errors.
function inquiryMetrics(form) {
  let group, failed=false, pending=false, stage;
  const visited=new Set();
  const dialog=form.closest?.("dialog");
  function count(event) {
    if(!inquiryEvents.has(event)) return;
    try {
      const key="soford.metrics."+group+"."+event;
      sessionStorage.setItem(key,String((Number(sessionStorage.getItem(key))||0)+1));
    } catch { /* Storage may be disabled. */ }
  }
  function start() {
    if(group) return;
    activeInquiryCount++;
    group=form.querySelectorAll?.(".basket-row").length>1 ? "multi" : "other";
    count("started");
  }
  function finish(event) {
    if(!group) return;
    count(event);
    activeInquiryCount--;
    group=null;
    visited.clear();
    stage=null;
    failed=pending=false;
  }
  function leave() {
    if(group && stage && !pending) count("left_"+stage);
    finish(pending ? "unconfirmed" : "interrupted");
  }
  function edit({target}) {
    start();
    stage=target.type==="file" ? "attachment" : target.closest(".basket-row") ? "items"
      : target.name==="message" ? "message" : "contact";
    if(!visited.has(stage)) count(stage);
    visited.add(stage);
  }
  form.addEventListener("input",edit);
  form.addEventListener("change",edit);
  form.addEventListener("invalid",()=>{
    if(group) count("invalid");
  },true);
  addEventListener("pagehide",leave);
  dialog?.addEventListener("close",()=>{
    leave();
    removeEventListener("pagehide",leave);
  },{once:true});
  return {
    attempt() {
      start();
      if(failed) count("retry");
      count("attempt");
      pending=true;
    },
    failure(reason) {
      if(!pending) return;
      count(reason);
      failed=true;
      pending=false;
    },
    received() { finish("received"); },
    recovered() { start(); finish("recovered"); }
  };
}

function bindInquiryForm(form, product) {
  const button = form.querySelector('[type="submit"]');
  const note = form.querySelector(".form-note");
  const label = button.textContent;
  const fields = typeof inquiryFields==="function" ? inquiryFields(form,product) : null;
  const metrics=inquiryMetrics(form);
  form.onReceiptRecovered=metrics.recovered;
  const clearDraft = typeof bindDraft === "function" ? bindDraft(form,product) : () => {};
  const dismiss = form.closest?.("dialog")?.querySelector(".dismiss");
  let sending = false;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending || !form.reportValidity()) return;
    sending = true;
    metrics.attempt();
    if (fields) {
      form.inert = true;
      form.closest("dialog")?.querySelectorAll(":scope > .btn").forEach(b=>b.disabled=true);
    }
    if (dismiss) dismiss.disabled = true;
    button.disabled = true;
    button.textContent = t("form.sending", "Sending…");
    form.setAttribute("aria-busy", "true");
    note.removeAttribute?.("data-error");
    note.textContent = t("form.sendingNote", "Sending your inquiry…");
    const f = form.elements;
    const body = Object.fromEntries(["name", "company", "email", "country", "product", "quantity", "message", "website"]
      .map((key) => [key, f[key].value.trim()]));
    const selectedBuyer = form.querySelector('input[name="buyerType"]:checked');
    if (selectedBuyer?.value) body.buyerType=selectedBuyer.value;
    body.productId = product && body.product === product.title ? product.id : "";
    body.pageUrl = location.href;
    let failure="prepare";
    try {
      if (fields) await fields.prepare(body);
      failure="network";
      const response = await fetch(SITE.inquiryEndpoint, {
        method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) {
        failure=response.status===429 ? "limited" : "rejected";
        const problem = await response.json().catch(() => ({}));
        throw new Error(response.status === 429
          ? t("form.rate", "Too many inquiries. Please try again later, or contact us by email.")
          : problem.detail || problem.title || t("form.fail", "Unable to send. Please try again, or contact us by email."));
      }
      failure="unconfirmed";
      const result = await response.json();
      if (result.received !== true) throw new Error(t("form.unconfirmed", "Unable to confirm delivery. Please contact us by email."));
      metrics.received();
      const sent = t("form.sent", "Thank you! Your inquiry has been received. Our team will contact you by email.");
      const emailLine = tf("form.sentEmail", "We will reply to {email}.", { email: body.email });
      fields?.clear();
      clearDraft();
      form.reset();
      form.classList?.add("is-sent");
      const confirm = form.querySelector("[data-confirm]");
      if (confirm && confirm !== button) {
        const copy = confirm.querySelector("[data-confirm-copy]");
        const emailEl = confirm.querySelector("[data-confirm-email]");
        if (copy) copy.textContent = sent + (result.number ? " · "+result.number : "");
        confirm.tabIndex=-1;
        if (emailEl) emailEl.textContent = emailLine;
        confirm.hidden = false;
        confirm.scrollIntoView?.({block:"center"});
        requestAnimationFrame(()=>confirm.focus?.({preventScroll:true}));
      }
      note.textContent = sent;
    } catch (error) {
      metrics.failure(error.name==="TimeoutError" ? "timeout" : failure);
      if (error.message) note.setAttribute?.("data-error","true");
      note.textContent = error.name === "TimeoutError"
        ? t("form.timeout", "Delivery could not be confirmed. Please contact us by email before sending again.")
        : error instanceof TypeError ? t("form.network", "Unable to connect. Please check your connection or contact us by email.") : error.message;
      note.scrollIntoView?.({block:"nearest"});
    } finally {
      if (fields) {
        form.inert = false;
        form.closest("dialog")?.querySelectorAll(":scope > .btn").forEach(b=>b.disabled=false);
      }
      if (dismiss) dismiss.disabled = false;
      sending = false;
      button.disabled = false;
      button.textContent = label;
      form.setAttribute("aria-busy", "false");
    }
  });
}

/* ---------- Catalog page ---------- */

function renderCatalog() {
  const PAGE = 24;
  const params = new URLSearchParams(location.search);
  const sorts = ["featured", "price-asc", "price-desc", "moq"];
  const thicks = ["all", "10", "25", "50"];
  const state = {
    cat: categoryOf(params.get("cat")) ? params.get("cat") : "all",
    q: params.get("q") ?? "",
    sort: sorts.includes(params.get("sort")) ? params.get("sort") : "featured",
    thick: thicks.includes(params.get("thick")) ? params.get("thick") : "all",
    shown: restoreCount(),
  };

  const list = document.querySelector("[data-cat-filter]");
  const thickList = document.querySelector("[data-thick-filter]");
  const chips = document.querySelector("[data-chips]");
  const grid = document.querySelector("[data-grid]");
  const count = document.querySelector("[data-count]");
  const more = document.querySelector("[data-more]");
  const search = document.querySelector("[data-search]");
  const sort = document.querySelector("[data-sort]");
  const heading = document.querySelector("[data-heading]");
  const sub = document.querySelector("[data-sub]");
  search.value = state.q;
  sort.value = state.sort;
  if (catalogError) {
    heading.textContent = t("catalog.all", "All products");
    grid.innerHTML = `<div class="empty"><p>${escapeHtml(catalogError)}</p></div>`;
    return;
  }
  const thickOptions = [
    ["all", t("catalog.thickAny", "Any thickness")],
    ["10", t("catalog.thick10", "≤10 mm")],
    ["25", t("catalog.thick25", "15–25 mm")],
    ["50", t("catalog.thick50", "30–50 mm")],
  ];
  thickList.innerHTML = thickOptions
    .map(([id, label]) => `<button type="button" data-thick="${id}">${escapeHtml(label)}</button>`)
    .join("");

  list.innerHTML = [{ id: "all", name: "All products" }, ...CATEGORIES]
    .map((c) => {
      const n = c.id === "all" ? (summary?.size ?? PRODUCTS.length) : (groupInfo(c.id)?.count ?? inCategory(c.id).length);
      return `<button type="button" data-cat="${c.id}">${escapeHtml(c.id === "all" ? t("catalog.all", c.name) : catName(c))}<span>${n}</span></button>`;
    })
    .join("");

  function results() {
    const terms = normalizeSearch(state.q).split(/\s+/).filter(Boolean);
    let items = PRODUCTS.filter((p) => (state.cat === "all" || p.category === state.cat) && matchesThick(productThickRaw(p), state.thick));
    items = items.filter(p => (!state.basis || state.basis===p.currency+"/"+p.unit) && (!state.min || p.priceMin>=Number(state.min)) && (!state.moq || p.moq <= Number(state.moq)) && (!state.price || p.priceMin <= Number(state.price)) &&
      [["material","Material"],["color","Color"],["use","Application"],["size","Size"]].every(([key,name]) =>
        !state[key] || normalizeSearch(spec(p,name) || "").includes(normalizeSearch(state[key]))));
    if (terms.length) {
      items = items.filter((p) => {
        const hay = normalizeSearch(`${p.title} ${p.keywords.join(" ")} ${p.specs.map((s) => s[1]).join(" ")}`);
        return terms.every((t) => hay.includes(t));
      });
    }
    if (state.sort === "price-asc") items = [...items].sort(comparePrice);
    if (state.sort === "price-desc") items = [...items].sort((a, b) => currencyOf(a).localeCompare(currencyOf(b)) || a.unit.localeCompare(b.unit) || b.priceMin - a.priceMin);
    if (state.sort === "moq") items = [...items].sort((a, b) => a.unit.localeCompare(b.unit) || a.moq - b.moq);
    return items;
  }

  const categories = list.cloneNode(true);
  categories.removeAttribute("data-cat-filter");
  categories.className = "filter-list category-strip";
  categories.querySelectorAll("span").forEach(n=>n.remove());
  categories.onclick = e => {
    const key = e.target.closest("[data-cat]")?.dataset.cat;
    if (key) list.querySelector('[data-cat="'+key+'"]').click();
  };
  grid.parentElement.prepend(categories);
  const facets = ["material","color","use","size","min","basis","moq","price"];
  function resetFilters() {
    Object.assign(state, {cat:"all", thick:"all", q:"", sort:"featured"});
    search.value = "";
    sort.value = state.sort;
    panel.querySelectorAll("[data-facet]").forEach(input => { state[input.dataset.facet] = input.value = ""; });
    render();
  }
  const panel = filterControls(resetFilters);
  const done = panel.querySelector(".filter-done");
  const resetAll = document.createElement("button");
  resetAll.className = "reset-filters";
  resetAll.textContent = label("clear");
  resetAll.hidden = true;
  chips.after(resetAll);
  resetAll.onclick = () => {
    resetFilters();
    sort.focus({preventScroll:true});
  };
  suggest(search);
  const layout = document.createElement("button");
  layout.className = "chip";
  sort.before(layout);
  let renderedWidth=0;
  const upgradeImages=()=>{
    const width=catalogImageWidth();
    if(!renderedWidth || width<=renderedWidth) return;
    renderedWidth=width;
    for(const img of grid.querySelectorAll(".card-img > img:first-child:not([data-failed]):not([data-small-retry])")) {
      const url=thumbUrl(img.dataset.fallback,width);
      if(img.dataset.cardSrc) img.dataset.cardSrc=url;
      else if(img.src!==img.dataset.fallback && img.src!==url) img.src=url;
    }
  };
  addEventListener("resize",upgradeImages);
  const mode = list => {
    grid.classList.toggle("rows",list);
    layout.textContent = label(list?"grid":"list");
    save("list",list);
    upgradeImages();
  };
  mode(saved("list",false));
  layout.onclick = () => mode(!grid.classList.contains("rows"));
  const moreBtn = more.querySelector("button");
  const progress = document.createElement("p");
  more.before(progress);
  progress.className = "progress";
  let pending;
  let timer;
  const imageObserver = typeof IntersectionObserver==="function" ? new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const img=entry.target;
      if(!entry.isIntersecting || !img.isConnected || !img.dataset.cardSrc) continue;
      imageObserver.unobserve(img);
      img.src=img.dataset.cardSrc;
      delete img.dataset.cardSrc;
    }
  },{rootMargin:navigator.connection?.effectiveType==="3g" && innerWidth<=600
    ? "32px 0px" : lightCatalog() ? "200px 0px" : "480px 0px"}) : null;
  function markUpdating() {
    grid.setAttribute("aria-busy","true");
    moreBtn.disabled = true;
    done.disabled = true;
    done.textContent = label("updating");
    count.textContent = done.textContent;
  }
  function delayedRender() {
    clearTimeout(timer);
    pending?.abort();
    markUpdating();
    request++; timer = setTimeout(render, 220);
  }
  panel.querySelectorAll("[data-facet]").forEach(input => {
    const key = input.dataset.facet;
    input.value = params.get(key) || "";
    state[key] = input.value;
    input.oninput = () => { state[key] = input.value.trim(); delayedRender(); };
  });
  let request = 0;
  let cardEntrance;
  async function render(append = false, initial = false, start = 0) {
    clearTimeout(timer);
    pending?.abort();
    pending=new AbortController();
    const version = ++request;
    const offset = append ? state.shown : initial ? pageOffset(params) : start;
    const limit = initial ? state.shown : PAGE;
    const cat = categoryOf(state.cat);
    heading.textContent = cat ? catName(cat) : t("catalog.all","All products");
    sub.textContent = cat ? catBlurb(cat) : t("catalog.subAll","");
    document.title = heading.textContent+" — Soford";
    document.querySelector('meta[name="description"]').content = sub.textContent || heading.textContent;
    for (const group of [list,categories])
      group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === state.cat));
    if (categories.clientWidth) {
      const activeButton = categories.querySelector('[aria-pressed="true"]');
      const button = activeButton.getBoundingClientRect(), strip = categories.getBoundingClientRect();
      if (button.left < strip.left || button.right > strip.right)
        categories.scrollLeft += button.left - strip.left - (strip.width-button.width)/2;
    }
    thickList.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.thick === state.thick));
    const url = new URL(location.href);
    if (!append && offset) url.searchParams.set("offset",offset);
    else if (!append) url.searchParams.delete("offset");
    if ((state.min || state.price || state.moq) && !state.basis) {
      const select = panel.querySelector("[data-facet=basis]");
      state.basis = select.value = select.options[1]?.value || "";
    }
    const active = [];
    for (const key of ["cat","q","thick","sort",...facets]) {
      const value = state[key];
      url.searchParams.delete(key);
      if (!value || (["cat","thick"].includes(key) && value === "all") || (key === "sort" && value === "featured")) continue;
      url.searchParams.set(key,value);
      if (key === "sort") continue;
      let title = key === "cat" ? catName(cat) : key === "thick" ? thickOptions.find(x => x[0] === value)[1] : value;
      if (facets.includes(key)) title = panel.querySelector('[data-facet="'+key+'"]').parentElement.firstChild.textContent + " · " + value;
      active.push(`<button class="chip chip-x" data-clear="${key}">${escapeHtml(title)} ×</button>`);
    }
    chips.innerHTML = active.join("");
    resetAll.hidden = !active.length && state.sort === "featured";
    const trigger = document.querySelector(".filter-open");
    trigger.textContent = label("filter") + (active.length ? " ("+active.length+")" : "");
    markUpdating();
    try {
      let rows, total;
      if (summary) {
        const result = initial && (!state.basis || params.get("basis")===state.basis) ? summary : await fetchView("list", {...state,offset,limit},pending.signal);
        if (version !== request) return;
        rows = result.items;
        total = result.total;
        if (result.counts) list.querySelectorAll("[data-cat]").forEach(button=>{
          const key = button.dataset.cat;
          button.querySelector("span").textContent = key==="all" ? Object.values(result.counts).reduce((a,b)=>a+b,0) : result.counts[key]||0;
        });
        rows.forEach(p => byId.set(p.id,p));
      } else {
        const items = results();
        rows = items.slice(offset,offset+limit);
        total = items.length;
      }
      if (!rows.length && offset && !append) return render();
      if (!append) cardEntrance?.disconnect();
      state.shown = offset + rows.length;
      if (!append) { imageObserver?.disconnect(); grid.replaceChildren(); }
      if(!append) renderedWidth=catalogImageWidth();
      const imageWidth=renderedWidth;
      const prioritize = initial && !history.state?.y;
      grid.insertAdjacentHTML("beforeend",rows.map((p,i)=>{
        const priority=prioritize && i<2;
        return cardHtml(p,imageWidth,priority,!!imageObserver && !priority);
      }).join(""));
      if (prioritize) cardEntrance = observeEntrance(grid.children);
      if(imageObserver) {
        for(let i=grid.children.length-rows.length;i<grid.children.length;i++) {
          const img=grid.children[i].querySelector("[data-card-src]");
          if(img) imageObserver.observe(img);
        }
      }
      if (!total) {
        grid.innerHTML = `<div class="empty">${tf("catalog.empty","No matches",{q:escapeHtml(state.q || heading.textContent)})}<p><button class="btn btn-line">${label("clear")}</button></p></div>`;
        grid.querySelector("button").onclick = resetAll.onclick;
      }
      count.textContent = tf(total === 1 ? "catalog.count1" : "catalog.count","{n} products",{n:total.toLocaleString(document.documentElement.lang)});
      done.textContent = label("results")+" · "+total.toLocaleString(document.documentElement.lang);
      done.onclick = () => done.closest("dialog")?.close();
      progress.textContent = total ? state.shown+" / "+total : "";
      more.hidden = total <= state.shown;
      const first = Number(url.searchParams.get("offset"))||0;
      if (first || total > state.shown) {
        const page = target => {
          render(false,false,target);
          grid.scrollIntoView({block:"start"});
        };
        const button = (symbol,target) => {
          const btn = document.createElement("button");
          btn.className = "chip pager"+(target>first?" forward":"");
          btn.textContent = symbol;
          btn.onclick = ()=>page(target);
          return btn;
        };
        if (first) progress.prepend(button("‹ "+Math.ceil(first/PAGE),Math.max(0,first-PAGE)));
        if (total > state.shown) progress.append(button(Math.floor(state.shown/PAGE)+1+" ›",state.shown));
      }
      history.replaceState({shown:state.shown-first, y:initial ? history.state?.y : 0}, "", url);
      if (!append) metadata();
      if (initial && history.state.y) window.scrollTo({top:history.state.y,behavior:"instant"});
    } catch {
      if (version !== request) return;
      done.textContent = label("retry");
      progress.innerHTML = '<button class="btn btn-line">'+label("retry")+'</button>';
      done.onclick = progress.firstChild.onclick = () => render(append,false,start);
      count.textContent = t("catalog.unavailable","Unavailable");
      if (!append) { imageObserver?.disconnect(); grid.replaceChildren(); }
      more.hidden = true;
    } finally {
      if (version === request) {
        grid.removeAttribute("aria-busy");
        done.disabled = false;
        moreBtn.disabled = false;
      }
    }
  }
  list.onclick = e => {
    const btn = e.target.closest("[data-cat]");
    if (btn) { state.cat = btn.dataset.cat; render(); }
  };
  thickList.onclick = e => {
    const btn = e.target.closest("[data-thick]");
    if (btn) { state.thick = btn.dataset.thick; render(); }
  };
  chips.onclick = e => {
    const key = e.target.closest("[data-clear]")?.dataset.clear;
    if (!key) return;
    state[key] = ["cat","thick"].includes(key) ? "all" : "";
    if (key === "q") search.value = "";
    if (key === "basis") for (const k of ["price","min","moq"]) state[k] = panel.querySelector('[data-facet="'+k+'"]').value = "";
    if (facets.includes(key)) panel.querySelector('[data-facet="'+key+'"]').value = "";
    const index = [...chips.children].indexOf(e.target.closest("[data-clear]"));
    render();
    (chips.children[index] || chips.lastElementChild || sort).focus({preventScroll:true});
  };
  search.oninput = () => { state.q = search.value.trim(); delayedRender(); };
  search.onchange = () => { if (state.q) save("queries",[state.q,...saved("queries",[]).filter(q=>q!==state.q)].slice(0,6)); };
  sort.onchange = () => { state.sort = sort.value; render(); };
  moreBtn.onclick = () => render(true);
  addEventListener("pagehide", () => history.replaceState({...history.state,y:scrollY},""));
  render(false,true);

  // A late site profile may customize labels. Keep loaded images, filter state and focus.
  if (!publicProfile) profileReady.then(()=>{
    if(!publicProfile) return;
    const cat=categoryOf(state.cat);
    if(cat) {
      heading.textContent=catName(cat);
      sub.textContent=catBlurb(cat);
      document.title=heading.textContent+" — Soford";
      document.querySelector('meta[name="description"]').content=sub.textContent || heading.textContent;
      const chip=chips.querySelector('[data-clear="cat"]');
      if(chip) chip.textContent=catName(cat)+" ×";
    }
    for(const group of [list,categories]) group.querySelectorAll("[data-cat]").forEach(btn=>{
      const category=categoryOf(btn.dataset.cat);
      if(category) btn.firstChild.textContent=catName(category);
    });
    document.querySelectorAll(".card[data-id] .card-tag").forEach(tag=>{
      const item=byId.get(tag.closest(".card").dataset.id);
      if(item) tag.textContent=cardTag(item);
    });
    document.querySelectorAll(".mega-line").forEach(link=>{
      const category=categoryOf(new URL(link.href).searchParams.get("cat"));
      if(category) link.querySelector("b").textContent=catName(category);
    });
    metadata();
  });
}

function loadMenuImages() {
  document.querySelectorAll("[data-menu-src]").forEach(img=>{
    img.src=img.dataset.menuSrc;
    delete img.dataset.menuSrc;
  });
}

function renderMega() {
  document.querySelectorAll("[data-mega]").forEach((mega) => {
    const lines = CATEGORIES.map((c) => {
      const items = summary ? [groupInfo(c.id)?.first].filter(Boolean) : inCategory(c.id);
      if (!items.length) return "";
      const price = SITE.showPrices && groupPrice(c.id,items) ? tf("catalog.from", "From {price}", { price: groupPrice(c.id, items) }) : "";
      return `<a class="mega-line" href="products.html?cat=${c.id}">
        <img data-fallback="${escapeHtml(items[0].images[0])}" data-menu-src="${escapeHtml(thumbUrl(items[0].images[0],100))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        <span><b>${escapeHtml(catName(c))}</b><small>${escapeHtml(tf("catalog.models", "{n} models", { n: groupInfo(c.id)?.count ?? items.length }))}${price ? ` · ${escapeHtml(price)}` : ""}</small></span>
      </a>`;
    }).join("");
    mega.innerHTML = `<div class="mega-lines">${lines}</div><a class="mega-all" href="products.html">${escapeHtml(t("catalog.all", "All products"))}</a>`;
    const trigger=mega.closest(".nav-products");
    trigger.addEventListener("pointerenter",loadMenuImages,{once:true});
    trigger.addEventListener("focusin",loadMenuImages,{once:true});
    if(nav.classList.contains("open") || trigger.matches(":hover,:focus-within")) loadMenuImages();
  });
}

// The first observation establishes visibility without a synchronous layout read.
// Leave content visible even if the observer is delayed or unavailable.
function observeEntrance(nodes) {
  if (!nodes.length || typeof IntersectionObserver !== "function" || lightCatalog()) return;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  if (!motion.matches) return;
  const below = new WeakSet();
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting && entry.boundingClientRect.top >= innerHeight) {
        below.add(el);
        continue;
      }
      observer.unobserve(el);
      if (motion.matches && entry.isIntersecting && below.has(el) &&
          entry.boundingClientRect.top > innerHeight / 2 && !el.matches(":focus-within, :target")) {
        const clear = event => {
          if (event.target !== el || event.animationName !== "section-in") return;
          el.classList.remove("entered");
          el.removeEventListener("animationend",clear);
          el.removeEventListener("animationcancel",clear);
        };
        el.addEventListener("animationend",clear);
        el.addEventListener("animationcancel",clear);
        el.classList.add("entered");
      }
    }
  });
  for (const node of nodes) observer.observe(node);
  return observer;
}

async function boot() {
  const fonts = document.querySelector("link[data-fonts]");
  if (fonts) {
    if (fonts.sheet) fonts.media = "all";
    else fonts.addEventListener("load", () => { fonts.media = "all"; }, {once:true});
  }
  siteControls();
  const skeleton = document.querySelector("[data-grid] .skeleton");
  if (skeleton) {
    const params = new URLSearchParams(location.search);
    if (["cat","q","thick","material","color","use","size","min","basis","moq","price"].some(key=>params.get(key)))
      skeleton.classList.add("filtered");
  }
  try {
    await loadCatalog();
  } catch {
    catalogError = t("catalog.unavailable", "Products are temporarily unavailable. Please try again, or contact us by email.");
  }
  if (document.body.dataset.page === "home") {
    // A slow profile must not leave the main photo blank. Reuse a featured thumbnail
    // as a temporary preview without taking over the configured banner's img.
    const area = document.querySelector(".hero-visual");
    const tiles = inCategory("gym-tiles");
    const sample = tiles[1] || tiles[0] || PRODUCTS[0];
    const preview = setTimeout(() => {
      if (!sample || publicProfile) return;
      const img = new Image();
      img.alt = "";
      img.className = "hero-preview";
      img.referrerPolicy = "no-referrer";
      img.src = thumbUrl(sample.images[0],350);
      area.append(img);
    }, 350);
    await profileReady;
    clearTimeout(preview);
    const temporary = area.querySelector(".hero-preview");
    if (temporary) {
      const main = area.querySelector(".hero-main");
      for (const event of ["load","error"])
        main.addEventListener(event,()=>temporary.remove(),{once:true});
    }
  }
  renderMega();
  if (document.body.dataset.page === "home") { renderHome(); await operations(); }
  if (document.body.dataset.page === "catalog") renderCatalog();
  if (document.body.dataset.page === "product") await renderProduct();
  if (publicProfile) applyProfile(publicProfile);
  if (catalogError) {
    document.querySelectorAll(".empty").forEach(el => {
      const retry = document.createElement("button");
      retry.className = "btn btn-dark";
      retry.textContent = label("retry");
      retry.onclick = () => location.reload();
      el.append(retry);
    });
  } else shopping();
  metadata();
  if (history.state?.languageChange) {
    window.scrollTo({top:history.state.y,behavior:"instant"});
    history.replaceState({...history.state,languageChange:false},"");
  } else if (document.body.dataset.page === "home" && location.hash)
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"instant"});

  observeEntrance(document.querySelectorAll("main > .section, .pd-detail, .pd-related, .pd-inquiry-block, .recent"));

}

if (document.body?.dataset?.page) boot();

let deepLink = "";
try { deepLink = decodeURIComponent(location.hash.match(/^#p=(.+)$/)?.[1] ?? ""); } catch { /* Ignore malformed links. */ }
if (deepLink && document.body.dataset.page !== "product" && typeof window.open === "function") {
  window.open(`product.html?id=${encodeURIComponent(deepLink)}`, "_blank", "noopener,noreferrer");
}
