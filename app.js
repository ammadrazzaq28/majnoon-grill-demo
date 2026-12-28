(function () {
  "use strict";
  var D = window.MAJNOON;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rs = function (n) { return "Rs " + Number(n).toLocaleString("en-PK"); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  var TYPES = { delivery: "Delivery", takeaway: "Takeaway", car: "Car dine-in" };
  var EXTRA = {}; D.extras.forEach(function (e) { EXTRA[e.id] = e; });
  var REMOVE = {}; D.removes.forEach(function (e) { REMOVE[e.id] = e; });
  var ITEMS = {};
  D.categories.forEach(function (c) { c.items.forEach(function (i) { i.cat = c.id; ITEMS[i.id] = i; }); });
  D.deals.forEach(function (d) { d.cat = "deals"; ITEMS[d.id] = d; });

  /* ---------- state (kept after refresh) ---------- */
  var KEY = "majnoon-demo-v1";
  var state = { type: null, cart: [], form: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved) state = Object.assign(state, saved); } catch (e) {}
  state.cart = (state.cart || []).filter(function (l) { return ITEMS[l.id] && !ITEMS[l.id].soldOut; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- pricing ---------- */
  function unitPrice(item, o) {
    var p = (o && o.size === "Large" && item.large) ? item.large : item.price;
    ((o && o.extras) || []).forEach(function (id) { if (EXTRA[id]) p += EXTRA[id].price; });
    return p;
  }
  function optText(item, o) {
    var parts = [];
    if (!o) return "";
    if (o.fill && o.fill.length) {
      var nb = o.fill.filter(function (f) { return f === "Beef"; }).length, nc = o.fill.length - nb, fp = [];
      if (nb) fp.push(nb + " beef"); if (nc) fp.push(nc + " chicken");
      parts.push(fp.join(" + ") + " shawarma");
    }
    if (item.large && o.size) parts.push(o.size);
    if (o.spice) parts.push(o.spice === "Majnoon hot" ? o.spice : o.spice + " spice");
    var XT = { garlic: "extra garlic", cheese: "cheese", fries: "fries inside", pickles: "extra pickles" };
    (o.extras || []).forEach(function (id) { if (EXTRA[id]) parts.push(XT[id] || EXTRA[id].name.toLowerCase()); });
    (o.remove || []).forEach(function (id) { if (REMOVE[id]) parts.push(REMOVE[id].name.toLowerCase()); });
    return parts.join(", ");
  }
  function total() { return state.cart.reduce(function (s, l) { return s + unitPrice(ITEMS[l.id], l.opts) * l.qty; }, 0); }
  function count() { return state.cart.reduce(function (s, l) { return s + l.qty; }, 0); }

  /* ---------- order type ---------- */
  function typeButtons(container) {
    container.innerHTML = $("#types").innerHTML;
  }
  typeButtons($("#typeSheet .types"));
  function setType(t, silent) {
    state.type = t; save();
    $$('[data-type]').forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.type === t)); });
    $("#typePillText").textContent = t ? TYPES[t] : "Choose order type";
    $("#typePill").classList.toggle("unset", !t);
    if (!silent && t) toast(TYPES[t] + " selected");
    if (!$("#cart").hidden) renderCart();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-type]");
    if (!b) return;
    setType(b.dataset.type);
    if (b.closest("#typeSheet")) closeSheet($("#typeSheet"));
  });
  $("#typePill").addEventListener("click", function () { openSheet($("#typeSheet")); });

  /* ---------- render menu ---------- */
  function photo(item) {
    return '<div class="ph">' + (item.img ? '<img src="img/' + item.img + '" alt="' + esc(item.name) + '" loading="lazy" decoding="async" width="800" height="600" onerror="this.remove()">' : "") +
      '<span class="fb" aria-hidden="true">' + esc(item.name) + "</span></div>";
  }
  function addBtn(item, cls) {
    return item.soldOut
      ? '<button class="btn add ' + (cls || "") + '" type="button" disabled aria-disabled="true">Sold out</button>'
      : '<button class="btn btn-fire add ' + (cls || "") + '" type="button" data-add="' + item.id + '" aria-label="Add ' + esc(item.name) + '">Add</button>';
  }
  var best = [];
  D.categories.forEach(function (c) { c.items.forEach(function (i) { if (i.best) best.push(i); }); });
  $("#bestGrid").innerHTML = best.slice(0, 4).map(function (i) {
    return '<article class="card">' + photo(i) + '<div class="card-b"><h3>' + esc(i.name) + "</h3><p>" + esc(i.desc) + '</p><div class="card-f"><span class="price">' + rs(i.price) + "</span>" + addBtn(i) + "</div></div></article>";
  }).join("");

  $("#tabsIn").innerHTML = D.categories.map(function (c, n) {
    return '<a href="#cat-' + c.id + '" data-tab="' + c.id + '"' + (n === 0 ? ' aria-current="true"' : "") + ">" + esc(c.name) + "</a>";
  }).join("");
  $("#menuList").innerHTML = D.categories.map(function (c) {
    return '<section class="cat" id="cat-' + c.id + '" aria-labelledby="h-' + c.id + '"><h3 id="h-' + c.id + '">' + esc(c.name) + '</h3><ul class="rows">' +
      c.items.map(function (i) {
        return '<li class="row' + (i.soldOut ? " is-out" : "") + '"><div class="row-t"><b>' + esc(i.name) + "</b><span>" + esc(i.desc) + '</span></div><div class="row-r"><span class="price">' + rs(i.price) + "</span>" +
          (i.soldOut ? '<span class="soldout">Sold out</span>' : "") + addBtn(i) + "</div></li>";
      }).join("") + "</ul></section>";
  }).join("");

  $("#dealGrid").innerHTML = D.deals.map(function (d) {
    var tag = d.id === "deal-solo" ? "For 1" : d.id === "deal-duo" ? "For 2" : "For 4 to 5";
    return '<article class="card deal"><div class="ph">' + (d.img ? '<img src="img/' + d.img + '" alt="' + esc(d.name) + '" loading="lazy" decoding="async" width="800" height="500" onerror="this.remove()">' : "") +
      '<span class="fb" aria-hidden="true">' + esc(d.name) + '</span><span class="tag">' + tag + '</span></div><div class="card-b"><h3>' + esc(d.name) + "</h3><p>" + esc(d.desc) +
      '</p><div class="card-f"><span class="price">' + rs(d.price) + "</span>" + addBtn(d) + "</div></div></article>";
  }).join("");

  /* sticky tabs: highlight + keep active tab in view */
  var tabLinks = $$("#tabsIn a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id.replace("cat-", "");
        tabLinks.forEach(function (a) { var on = a.dataset.tab === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
      });
    }, { rootMargin: "-140px 0px -60% 0px" });
    $$(".cat").forEach(function (s) { io.observe(s); });
  }

  /* ---------- customise window ---------- */
  var cu = { item: null, qty: 1, editIndex: -1 }, nudge;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    var item = ITEMS[b.dataset.add];
    if (!item || item.soldOut) return;
    if (!item.opts || !item.opts.length) { addLine(item, {}, 1); return; }
    openCustom(item, null, -1);
  });

  function radio(name, val, label, checked, extra, cls) {
    return '<label class="opt ' + (cls || "") + '"><input type="radio" name="' + name + '" value="' + esc(val) + '"' + (checked ? " checked" : "") + "><span>" + esc(label) + (extra ? " <em>" + extra + "</em>" : "") + "</span></label>";
  }
  function check(name, val, label, checked, extra) {
    return '<label class="opt"><input type="checkbox" name="' + name + '" value="' + esc(val) + '"' + (checked ? " checked" : "") + "><span>" + esc(label) + (extra ? " <em>" + extra + "</em>" : "") + "</span></label>";
  }
  function openCustom(item, opts, editIndex) {
    cu.item = item; cu.editIndex = editIndex; cu.qty = editIndex >= 0 ? state.cart[editIndex].qty : 1;
    opts = opts || {};
    $("#cu-h").textContent = item.name;
    $("#cuDesc").textContent = item.desc;
    var h = "";
    var o = item.opts;
    if (o.indexOf("size") > -1 && item.large) {
      h += '<fieldset><legend>Size</legend><div class="opts">' +
        radio("size", "Regular", "Regular", opts.size !== "Large", rs(item.price)) +
        radio("size", "Large", "Large", opts.size === "Large", rs(item.large)) + "</div></fieldset>";
    }
    if (item.shawarmas) {
      for (var k = 0; k < item.shawarmas; k++) {
        var cf = (opts.fill && opts.fill[k]) || "Beef";
        h += '<fieldset><legend>Shawarma ' + (k + 1) + '</legend><div class="opts">' +
          radio("fill" + k, "Beef", "Beef", cf === "Beef") + radio("fill" + k, "Chicken", "Chicken", cf === "Chicken") + "</div></fieldset>";
      }
    }
    if (o.indexOf("spice") > -1) {
      h += '<fieldset><legend>Spice</legend><div class="opts">' + D.spices.map(function (s, n) {
        var cur = opts.spice || "Medium";
        return radio("spice", s, s, cur === s, "", n === 2 ? "hot" : "");
      }).join("") + "</div></fieldset>";
    }
    if (o.indexOf("extras") > -1) {
      h += '<fieldset><legend>Extras <small>optional</small></legend><div class="opts">' + D.extras.map(function (x) {
        return check("extras", x.id, x.name, (opts.extras || []).indexOf(x.id) > -1, "+" + rs(x.price));
      }).join("") + "</div></fieldset>";
    }
    if (o.indexOf("remove") > -1) {
      h += '<fieldset><legend>Remove <small>optional</small></legend><div class="opts">' + D.removes.map(function (x) {
        return check("remove", x.id, x.name, (opts.remove || []).indexOf(x.id) > -1);
      }).join("") + "</div></fieldset>";
    }
    $("#cuForm").innerHTML = h;
    updateCustom();
    openSheet($("#custom"));
  }
  function readCustom() {
    var f = $("#cuForm"), o = {};
    var s = f.querySelector('[name="size"]:checked'); if (s) o.size = s.value;
    var p = f.querySelector('[name="spice"]:checked'); if (p) o.spice = p.value;
    if (cu.item && cu.item.shawarmas) {
      o.fill = [];
      for (var k = 0; k < cu.item.shawarmas; k++) { var c = f.querySelector('[name="fill' + k + '"]:checked'); o.fill.push(c ? c.value : "Beef"); }
    }
    o.extras = $$('[name="extras"]:checked', f).map(function (i) { return i.value; });
    o.remove = $$('[name="remove"]:checked', f).map(function (i) { return i.value; });
    return o;
  }
  function updateCustom() {
    $("#cuQty").textContent = cu.qty;
    var p = unitPrice(cu.item, readCustom()) * cu.qty;
    $("#cuAdd").textContent = (cu.editIndex >= 0 ? "Update · " : "Add · ") + rs(p);
  }
  var CLASH = { "extras:pickles": "remove:pickles", "remove:pickles": "extras:pickles", "extras:garlic": "remove:sauce", "remove:sauce": "extras:garlic" };
  $("#cuForm").addEventListener("change", function (e) {
    var t = e.target, other = CLASH[t.name + ":" + t.value];
    if (t.checked && other) {
      var p = other.split(":"), el = $("#cuForm").querySelector('[name="' + p[0] + '"][value="' + p[1] + '"]');
      if (el) el.checked = false;
    }
    updateCustom();
  });
  $("#cuMinus").addEventListener("click", function () { if (cu.qty > 1) { cu.qty--; updateCustom(); } });
  $("#cuPlus").addEventListener("click", function () { if (cu.qty < 20) { cu.qty++; updateCustom(); } });
  $("#cuAdd").addEventListener("click", function () {
    var o = readCustom();
    if (cu.editIndex >= 0) {
      state.cart[cu.editIndex].opts = o; state.cart[cu.editIndex].qty = cu.qty;
      save(); closeSheet($("#custom")); renderBar(); renderCart(); toast("Item updated");
    } else {
      addLine(cu.item, o, cu.qty); closeSheet($("#custom"));
    }
  });

  function sameOpts(a, b) { return JSON.stringify(a || {}) === JSON.stringify(b || {}); }
  function addLine(item, opts, qty) {
    var ex = state.cart.filter(function (l) { return l.id === item.id && sameOpts(l.opts, opts); })[0];
    if (ex) ex.qty += qty; else state.cart.push({ id: item.id, opts: opts, qty: qty });
    save(); renderBar(true);
    toast(qty + " × " + item.name + " added");
    if (!state.type) nudge = setTimeout(function () { if ($("#cart").hidden) toast("Now choose Delivery, Takeaway or Car dine-in"); }, 1600);
  }

  /* ---------- bottom bar ---------- */
  function renderBar(bump) {
    var c = count();
    $("#barCount").textContent = c + (c === 1 ? " item" : " items");
    $("#barTotal").textContent = rs(total());
    if (bump) { var b = $("#bar"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
  }
  $("#barBtn").addEventListener("click", function () { hideToast(); renderCart(); openSheet($("#cart")); });

  /* ---------- cart ---------- */
  var FIELDS = {
    delivery: [["name", "Your name", "text", "name"], ["phone", "Mobile number", "tel", "tel"], ["address", "Full address", "textarea", "street-address"], ["landmark", "Nearest landmark", "text", ""]],
    takeaway: [["name", "Your name", "text", "name"], ["phone", "Mobile number", "tel", "tel"], ["pickup", "Pickup time", "select", ""]],
    car: [["name", "Your name", "text", "name"], ["phone", "Mobile number", "tel", "tel"], ["carModel", "Car model", "text", ""], ["carColour", "Car colour", "text", ""], ["plate", "Number plate", "text", ""]]
  };
  var PH = { name: "e.g. Ali Raza", phone: "03XX XXXXXXX", address: "House, street, block, area", landmark: "e.g. near Valencia Club gate", carModel: "e.g. Alto", carColour: "e.g. White", plate: "e.g. LEA-1234", notes: "e.g. extra napkins, ring the bell" };
  var PICKUP = ["As soon as possible", "In 30 minutes", "In 45 minutes", "In 1 hour", "In 1.5 hours"];
  var CHANGE = ["Exact cash", "Change for Rs 1,000", "Change for Rs 5,000"];

  function field(f) {
    var id = "f-" + f[0], v = esc(state.form[f[0]] || ""), inp;
    if (f[2] === "textarea") inp = '<textarea id="' + id + '" name="' + f[0] + '" autocomplete="' + f[3] + '" placeholder="' + PH[f[0]] + '" rows="2">' + v + "</textarea>";
    else if (f[2] === "select") inp = '<select id="' + id + '" name="' + f[0] + '">' + PICKUP.map(function (p) { return "<option" + (state.form[f[0]] === p ? " selected" : "") + ">" + p + "</option>"; }).join("") + "</select>";
    else inp = '<input id="' + id + '" name="' + f[0] + '" type="' + f[2] + '"' + (f[2] === "tel" ? ' inputmode="tel" maxlength="14"' : "") + (f[3] ? ' autocomplete="' + f[3] + '"' : "") + ' placeholder="' + (PH[f[0]] || "") + '" value="' + v + '">';
    var err = f[0] === "phone" ? "Enter a Pakistani mobile number like 03001234567" : "Please fill this in";
    return '<div class="field" data-f="' + f[0] + '"><label for="' + id + '">' + f[1] + "</label>" + inp + '<span class="err" id="' + id + '-err">' + err + "</span></div>";
  }

  function renderCart() {
    var body = $("#cartBody");
    renderBar();
    $("#cartTotal").textContent = rs(total());
    if (!state.cart.length) {
      body.innerHTML = '<div class="c-empty"><b>Your order is empty</b>Add a shawarma, a platter or a deal to get started.<br><br><button class="btn btn-fire" type="button" data-close>Browse the menu</button></div>';
      $("#sendBtn").disabled = true; return;
    }
    $("#sendBtn").disabled = false;
    var h = state.cart.map(function (l, n) {
      var it = ITEMS[l.id], t = optText(it, l.opts), canEdit = it.opts && it.opts.length;
      return '<div class="c-line"><div class="t"><b>' + esc(it.name) + "</b>" + (t ? "<span>" + esc(t) + "</span>" : "") + "<span>" + rs(unitPrice(it, l.opts)) + ' each</span><div class="acts">' +
        (canEdit ? '<button type="button" data-edit="' + n + '">Edit</button>' : "") + '<button type="button" data-remove="' + n + '">Remove</button></div></div>' +
        '<div class="r"><b>' + rs(unitPrice(it, l.opts) * l.qty) + '</b><div class="qty sm"><button type="button" data-dec="' + n + '" aria-label="One less ' + esc(it.name) + '">−</button><span>' + l.qty + '</span><button type="button" data-inc="' + n + '" aria-label="One more ' + esc(it.name) + '">+</button></div></div></div>';
    }).join("");

    if (!state.type) {
      h += '<div class="pick-type"><b>How do you want it?</b><div class="types types-sheet" style="padding:12px 0 0">' + $("#types").innerHTML + "</div></div>";
    } else {
      h += '<div class="c-type"><span>Order type:</span><b>' + TYPES[state.type] + '</b><button type="button" id="changeType">Change</button></div>';
      h += '<form id="orderForm" novalidate>' + FIELDS[state.type].map(field).join("") +
        '<div class="field"><label for="f-change">Change needed</label><select id="f-change" name="change">' + CHANGE.map(function (c) { return "<option" + (state.form.change === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="f-notes">Notes <small>(optional)</small></label><textarea id="f-notes" name="notes" rows="2" placeholder="' + PH.notes + '">' + esc(state.form.notes || "") + "</textarea></div></form>";
    }
    body.innerHTML = h;
    $$("[data-type]", body).forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.type === state.type)); });
    var ct = $("#changeType"); if (ct) ct.onclick = function () { openSheet($("#typeSheet")); };
    var of = $("#orderForm");
    if (of) of.addEventListener("input", function (e) { if (e.target.name) { state.form[e.target.name] = e.target.value; save(); e.target.closest(".field").classList.remove("bad"); } });
    if (of) of.addEventListener("change", function (e) { if (e.target.name) { state.form[e.target.name] = e.target.value; save(); } });
  }

  $("#cartBody").addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return;
    var d = t.dataset;
    if (d.inc) state.cart[+d.inc].qty = Math.min(20, state.cart[+d.inc].qty + 1);
    else if (d.dec) { var l = state.cart[+d.dec]; if (l.qty > 1) l.qty--; else state.cart.splice(+d.dec, 1); }
    else if (d.remove) state.cart.splice(+d.remove, 1);
    else if (d.edit) { var ln = state.cart[+d.edit]; openCustom(ITEMS[ln.id], ln.opts, +d.edit); return; }
    else return;
    save(); renderCart();
  });

  /* ---------- validation + WhatsApp ---------- */
  function cleanPhone(v) { return String(v || "").replace(/[\s\-()]/g, "").replace(/^\+92/, "0").replace(/^92(?=3)/, "0"); }
  function validate() {
    var ok = true, first = null;
    FIELDS[state.type].forEach(function (f) {
      var el = $("#f-" + f[0]), v = (el.value || "").trim(), good = v.length > 0;
      if (f[0] === "phone") good = /^03\d{9}$/.test(cleanPhone(v));
      if (f[0] === "name") good = v.length >= 2;
      el.closest(".field").classList.toggle("bad", !good);
      el.setAttribute("aria-invalid", String(!good));
      if (!good) { el.setAttribute("aria-describedby", el.id + "-err"); ok = false; if (!first) first = el; }
    });
    if (first) { first.focus(); first.scrollIntoView({ block: "center" }); }
    return ok;
  }
  function buildMessage() {
    var f = state.form, L = [];
    L.push("NEW ORDER: " + TYPES[state.type].toUpperCase());
    state.cart.forEach(function (l) {
      var it = ITEMS[l.id], t = optText(it, l.opts);
      L.push(l.qty + " x " + it.name + (t ? " (" + t + ")" : ""));
    });
    L.push("TOTAL: " + rs(total()));
    L.push("");
    var p = cleanPhone(f.phone);
    L.push((f.name || "").trim() + " / " + p.slice(0, 4) + " " + p.slice(4));
    if (state.type === "delivery") { L.push("Address: " + (f.address || "").trim()); L.push("Landmark: " + (f.landmark || "").trim()); }
    if (state.type === "takeaway") L.push("Pickup: " + (f.pickup || PICKUP[0]));
    if (state.type === "car") L.push("Car: " + (f.carColour || "").trim() + " " + (f.carModel || "").trim() + ", " + (f.plate || "").trim().toUpperCase());
    L.push("Payment: " + (f.change || CHANGE[0]));
    L.push("Notes: " + ((f.notes || "").trim() || "None"));
    return L.join("\n");
  }
  $("#sendBtn").addEventListener("click", function () {
    if (!state.cart.length) return;
    if (!state.type) { toast("Choose Delivery, Takeaway or Car dine-in first"); var pt = $(".pick-type"); if (pt) pt.scrollIntoView({ block: "center" }); return; }
    var sel = $("#f-pickup"); if (sel) state.form.pickup = sel.value;
    var ch = $("#f-change"); if (ch) state.form.change = ch.value;
    if (!validate()) { toast("Please check the highlighted fields"); return; }
    save();
    var msg = buildMessage();
    window.__lastOrderMessage = msg;
    var url = "https://wa.me/" + (D.whatsapp || "") + "?text=" + encodeURIComponent(msg);
    window.open(url, "_blank", "noopener");
    toast("Your order is confirmed once the shop replies on WhatsApp.");
  });

  /* ---------- sheets ---------- */
  var lastFocus = null;
  function openSheet(el) {
    lastFocus = document.activeElement;
    el.hidden = false; document.body.style.overflow = "hidden";
    var f = el.querySelector("input,button:not([data-close]),select,textarea") || el.querySelector("button");
    setTimeout(function () { if (f) f.focus({ preventScroll: true }); }, 50);
  }
  function closeSheet(el) {
    el.hidden = true;
    if ($$(".sheet-wrap").every(function (s) { return s.hidden; })) document.body.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  $$(".sheet-wrap").forEach(function (w) {
    w.addEventListener("click", function (e) { if (e.target === w || e.target.closest("[data-close]")) closeSheet(w); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = $$(".sheet-wrap").filter(function (s) { return !s.hidden; }).pop();
    if (open) closeSheet(open);
  });

  /* ---------- toast ---------- */
  var tt;
  function hideToast() { clearTimeout(tt); clearTimeout(nudge); $("#toast").classList.remove("on"); }
  function toast(m) { var t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2200); }

  /* ---------- init ---------- */
  setType(state.type, true);
  renderBar();
})();
