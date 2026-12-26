/* Kettle: language, cart, sheet, paratha maker, karak, menu, order and the turntable. The menu lives in data.js and /admin. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var H = document.documentElement, RM = matchMedia('(prefers-reduced-motion: reduce)').matches, D = window.KETTLE;
  var ar = function () { return H.lang === 'ar'; }, tr = function (e, a) { return ar() ? a : e; }, tx = function (o) { return (o && (ar() ? o.ar || o.en : o.en)) || ''; };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var track = function (n, p) { if (window.va) window.va('event', { name: n, data: p }); };
  var has = function (n) { return n != null && n !== '' && !isNaN(n); };
  /* prices are in LBP; the dollar price next to them is rounded to the nearest quarter */
  var ll = function (n) { return '\u2066' + Math.round(n).toLocaleString('en-US') + (ar() ? ' ل.ل' : ' LL') + '\u2069'; };
  var usd = function (n) { var u = Math.round(n / (+D.info.rate || 90000) * 4) / 4; return '\u2066$' + (u % 1 ? u.toFixed(2) : u) + '\u2069'; };
  var pr = function (n, plus) { return has(n) ? (plus || '') + ll(n) + ' <small>' + usd(n) + '</small>' : tr('Ask us', 'اسألنا'); };
  if (window.LIVE) window.LIVE.money = function (n) { return ll(n); };
  var item = function (id) { return D.menu.find(function (m) { return m.id === id; }); };
  var byCat = function (c) { return D.menu.filter(function (m) { return m.cat === c && !m.hidden; }); };
  var low = function (m) { return m.opts && m.opts.length ? Math.min.apply(0, m.opts.map(function (o) { return +o.price; })) : m.price; };
  var from = function (m) { return (m.opts && m.opts.length ? tr('from ', 'من ') : '') + ll(low(m)); };
  var pic = function (m, a) { return m.img ? '<img src="' + esc(m.img) + '" alt="' + (a ? esc(tx(m.name)) : '') + '" loading="lazy" width="640" height="640">' : ''; };

  /* cart: "id|o:1|p:0,2|f:f-feta,f-honey" = quantity */
  var cart = get('kt-cart', {});
  function key(id, o) { return [id, has(o.o) ? 'o:' + o.o : '', o.p && o.p.length ? 'p:' + o.p.slice().sort().join(',') : '', o.f && o.f.length ? 'f:' + o.f.slice().sort().join(',') : ''].filter(Boolean).join('|'); }
  function parse(k) {
    var a = k.split('|'), m = item(a[0]); if (!m || m.soldout || m.hidden) return null;
    var g = {}; a.slice(1).forEach(function (x) { g[x[0]] = x.slice(2).split(','); });
    var o = null, price = m.price, ex = [];
    if (m.opts && m.opts.length) { o = m.opts[g.o ? +g.o[0] : 0]; if (!o) return null; price = o.price; ex.push(tx(o)); }
    if (g.p && m.pick) g.p.forEach(function (i) { if (m.pick.of[i]) ex.push(tx(m.pick.of[i])); });
    if (g.f) g.f.map(item).forEach(function (f) { if (f && !f.soldout) { price += +f.price; ex.push(tx(f.name)); } });
    return { k: k, m: m, x: ex, q: cart[k], price: has(price) ? +price : null };
  }
  var lines = function () { return Object.keys(cart).map(parse).filter(Boolean); };
  var sum = function () { var t = 0, n = 0; lines().forEach(function (l) { n += l.q; t += (l.price || 0) * l.q; }); return { t: t, n: n }; };
  var count = function (id) { return lines().reduce(function (n, l) { return n + (l.m.id === id ? l.q : 0); }, 0); };
  var set = function (k, q) { if (q > 0) cart[k] = Math.min(q, 50); else delete cart[k]; put('kt-cart', cart); counts(); scene(); };

  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>', CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
  var stepper = function (at, n, min) { return '<div class="qb" ' + at + '><button type="button" data-d="-1"' + (n <= (min || 0) ? ' disabled' : '') + ' aria-label="' + tr('One less', 'نقّص واحد') + '">' + MINUS + '</button><b>' + n + '</b><button type="button" data-d="1" aria-label="' + tr('One more', 'زيد واحد') + '">' + PLUS + '</button></div>'; };
  var addBtn = function (m, w) { var n = count(m.id); return m.soldout ? '<span class="sold">' + tr('Sold out', 'خلص') + '</span>' : '<button type="button" class="add" data-add="' + esc(m.id) + '" aria-label="' + esc(tr('Add ', 'زيد ') + tx(m.name)) + '">' + (w ? '<span>' + tr('Add', 'زيد') + '</span>' : '') + PLUS + (n ? '<b>' + n + '</b>' : '') + '</button>'; };
  /* photo and words swap sides on every item, so the menu reads like a board */
  function board(L) {
    return L.map(function (m, i) {
      var r4 = Math.floor(i / 2), odd = r4 % 2, c = (i % 2) * 2 + 1, last = i === L.length - 1 && i % 2 === 0, d = tx(m.desc);
      var st = '--r:' + (i + 1) + ';--r4:' + (r4 + 1) + ';--i4:' + (odd ? (last ? '3/5' : c + 1) : last ? '1/3' : c) + ';--t4:' + (odd ? (last ? '1/3' : c) : last ? '3/5' : c + 1);
      return '<article class="sq' + (i % 2 ? ' r' : '') + (last ? ' ls' : '') + (m.soldout ? ' so' : '') + '" style="' + st + '" data-id="' + esc(m.id) + '"><button type="button" class="im" data-add="' + esc(m.id) + '" tabindex="-1" aria-hidden="true">' + pic(m) + '</button><div class="tx"><h3>' + esc(tx(m.name)) + '</h3>' + (d ? '<p>' + esc(d) + '</p>' : m.opts ? '<p>' + esc(m.opts.map(function (o) { return tx(o).split(/[,،]/)[0]; }).join(ar() ? '، ' : ', ')) + '</p>' : '') + '<div class="ft"><span class="pr">' + (m.opts ? '<small>' + tr('from', 'من') + '</small>' + ll(low(m)) : pr(m.price)) + '</span>' + addBtn(m) + '</div></div></article>';
    }).join('');
  }
  var deal = function (m, i) { return '<article class="dl1 rv' + (m.soldout ? ' so' : '') + '" style="--i:' + (i % 3) + '" data-id="' + esc(m.id) + '"><button type="button" class="im on" data-add="' + esc(m.id) + '" tabindex="-1" aria-hidden="true">' + pic(m) + '</button><h3>' + esc(tx(m.name)) + '</h3><p>' + esc(tx(m.desc)) + '</p><div class="ft"><span class="pr">' + pr(m.price) + '</span>' + addBtn(m, 1) + '</div></article>'; };

  /* adding */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]'); if (!a) return; var m = item(a.dataset.add); if (!m || m.soldout) return;
    if (m.pick || (m.opts && m.opts.length && !a.dataset.now)) return open(m, a);
    put1(key(m.id, m.opts ? { o: 1 } : {}), m, 1, a);
  });
  function put1(k, m, q, a) {
    set(k, (cart[k] || 0) + q); $('#say').textContent = tx(m.name) + tr(' added', ' انزاد'); track('add_to_cart', { item: m.name.en }); fly(m, a);
    $$('article[data-id="' + m.id + '"]').forEach(function (c) { var o = $('.add', c); if (o) o.outerHTML = addBtn(m, c.classList.contains('dl1')); c.classList.add('hit'); setTimeout(function () { c.classList.remove('hit'); }, 650); });
    var b = a && a.isConnected && a.classList.contains('btn') && $('span', a); if (b && !a.classList.contains('ok')) { var t = b.textContent; a.classList.add('ok'); b.textContent = tr('Added', 'انزاد'); setTimeout(function () { a.classList.remove('ok'); b.textContent = t; }, 1500); }
    if ($('#oform')) order();
  }
  function bump() { var c = $('#cart'); c.classList.remove('bump'); c.offsetWidth; c.classList.add('bump'); }
  function fly(m, a) {
    var c = $('#cart'); if (!c || RM) return; if (!m.img || !a || !a.isConnected) return bump();
    var o = (a.closest('article') && $('.im', a.closest('article')) || a).getBoundingClientRect(), z = c.getBoundingClientRect(), f = document.createElement('img'), s = 110; f.src = m.img; f.className = 'fly'; f.alt = '';
    f.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (o.left + o.width / 2 - s / 2) + 'px;top:' + (o.top + Math.min(o.height, 240) / 2 - s / 2) + 'px'; document.body.appendChild(f);
    var x = z.left + z.width / 2 - (o.left + o.width / 2), y = z.top + z.height / 2 - (o.top + Math.min(o.height, 240) / 2);
    f.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .16 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(.16) rotate(200deg)', opacity: .8 }], { duration: 680, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () { f.remove(); bump(); };
  }

  /* the sheet: sizes, choices, quantity */
  var sh = $('#sheet'), B = null;
  function open(m, a) {
    B = { m: m, o: m.opts ? Math.min(1, m.opts.length - 1) : null, p: [], q: 1, a: a }; var P = m.pick;
    sh.innerHTML = '<button type="button" class="x" aria-label="' + tr('Close', 'سكّر') + '">' + CLOSE + '</button><div class="sc">' + (m.img ? '<div class="shi">' + pic(m, 1) + '</div>' : '') + '<h2 id="shn">' + esc(tx(m.name)) + '</h2>' + (tx(m.desc) ? '<p>' + esc(tx(m.desc)) + '</p>' : '') +
      (m.opts ? '<h4>' + tr('Size', 'الحجم') + '</h4><div class="sz" role="radiogroup">' + m.opts.map(function (o, i) { return '<button type="button" role="radio" data-o="' + i + '" aria-checked="' + (i === B.o) + '">' + esc(tx(o)) + '<small>' + ll(o.price) + '</small></button>'; }).join('') + '</div>' : '') +
      (P ? '<h4>' + esc(tx(P.q)) + '</h4><div class="pk">' + P.of.map(function (o, i) { return '<button type="button" data-p="' + i + '">' + (o.img ? '<img src="' + esc(o.img) + '" alt="">' : '<i></i>') + '<span>' + esc(tx(o)) + '</span><b></b></button>'; }).join('') + '</div>' : '') +
      '</div><div class="sb">' + stepper('data-n', 1, 1) + '<button type="button" class="btn" id="sha"><span></span><b class="pr"></b></button></div>';
    sh.classList.remove('bye'); sh.showModal(); document.body.style.overflow = 'hidden'; $('.sc', sh).scrollTop = 0; total();
  }
  function total() {
    var m = B.m, P = m.pick, left = P ? P.n - B.p.length : 0, l = parse(key(m.id, B));
    if (P) $$('[data-p]', sh).forEach(function (b, i) { var n = B.p.filter(function (x) { return x === i; }).length; b.classList.toggle('on', n > 0); $('b', b).textContent = n || ''; });
    $('#sha').disabled = left > 0; $('#sha span').textContent = left > 0 ? tr('Pick ' + left + ' more', left > 1 ? 'نقّي ' + left + ' كمان' : 'نقّي واحد كمان') : tr('Add', 'زيد'); $('#sha b').innerHTML = !left && l && has(l.price) ? ll(l.price * B.q) : '';
  }
  function close() { if (!sh.open || sh.classList.contains('bye')) return; sh.classList.add('bye'); setTimeout(function () { sh.close(); sh.classList.remove('bye'); document.body.style.overflow = ''; }, RM ? 0 : 250); }
  if (sh) {
    sh.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    sh.addEventListener('click', function (e) {
      if (e.target === sh || e.target.closest('.x')) return close();
      var o = e.target.closest('[data-o]'), p = e.target.closest('[data-p]'), d = e.target.closest('[data-d]');
      if (o) { B.o = +o.dataset.o; $$('[data-o]', sh).forEach(function (b) { b.setAttribute('aria-checked', b === o); }); return total(); }
      if (p) { var i = +p.dataset.p, N = B.m.pick.n; if (N === 1) B.p = [i]; else if (B.p.length < N) B.p.push(i); else if (B.p.indexOf(i) > -1) B.p = B.p.filter(function (x) { return x !== i; }); else B.p = B.p.slice(1).concat(i); return total(); }
      if (d) { B.q = Math.max(1, Math.min(20, B.q + +d.dataset.d)); var q = d.closest('.qb'); $('b', q).textContent = B.q; q.firstElementChild.disabled = B.q < 2; return total(); }
      if (e.target.closest('#sha')) { var a = B.a, m = B.m, k = key(m.id, B), n = B.q; close(); setTimeout(function () { put1(k, m, n, a.isConnected ? a : $('article[data-id="' + m.id + '"] .add')); }, RM ? 0 : 270); }
    });
  }

  /* make your own paratha */
  var own = [];
  function maker() {
    var P = item('plain'), F = byCat('fill').filter(function (f) { return !f.soldout; });
    $$('[data-build]').forEach(function (el) {
      if (!P || P.hidden) { el.closest('section').hidden = true; return; }
      own = own.filter(function (i) { return F.some(function (f) { return f.id === i; }); });
      el.innerHTML = '<h2>' + tr('Make your own paratha', 'اعمل باراتا ع ذوقك') + '</h2><p>' + tr('A hot plain paratha is ' + ll(P.price) + '. Tap what goes inside.', 'الباراتا السخنة السادة بـ ' + ll(P.price) + '. كبّس على شو بدّك جوّا.') + '</p><div class="fls">' + F.map(function (f) { return '<button type="button" class="fl" role="checkbox" data-f="' + esc(f.id) + '" aria-checked="' + (own.indexOf(f.id) > -1) + '"><span class="o">' + pic(f) + '</span><span>' + esc(tx(f.name)) + '<small>+' + ll(f.price) + '</small></span></button>'; }).join('') + '</div><div class="bt"><p aria-live="polite"></p><div class="ctas"><b class="pr"></b><button type="button" class="btn" data-own><span>' + tr('Add to order', 'زيد عالطلب') + '</span></button></div></div>';
      mk(el);
    });
  }
  function mk(el) {
    var n = own.map(item).map(function (f) { return tx(f.name); }), l = parse(key('plain', { f: own }));
    $('.bt p', el).textContent = n.length ? tr('Paratha with ', 'باراتا مع ') + n.slice(0, -1).join(tr(', ', '، ')) + (n.length > 1 ? tr(' and ', ' و') : '') + n[n.length - 1] : tr('Plain paratha', 'باراتا سادة'); if (l) $('.bt .pr', el).innerHTML = pr(l.price);
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-f]'), o = e.target.closest('[data-own]'); if (!f && !o) return; var el = e.target.closest('[data-build]');
    if (f) { var i = own.indexOf(f.dataset.f); if (i > -1) own.splice(i, 1); else own.push(f.dataset.f); f.setAttribute('aria-checked', i < 0); return mk(el); }
    put1(key('plain', { f: own }), item('plain'), 1, o); own = []; setTimeout(function () { $$('[data-f]', el).forEach(function (b) { b.setAttribute('aria-checked', false); }); mk(el); }, 900);
  });

  /* karak: flavour, then size */
  var kf = 0, ks = 1;
  function karak() {
    var L = byCat('karak').filter(function (m) { return m.opts && !m.soldout; }), b = $('#kfl') && $('#karak'); if (!b) return; b.hidden = !L.length; if (!L.length) return; kf = Math.min(kf, L.length - 1); var m = L[kf]; ks = Math.min(ks, m.opts.length - 1);
    var K = $('#kim'), sig = L.map(function (x) { return x.id; }).join(); if (K.dataset.s !== sig) { K.dataset.s = sig; K.innerHTML = L.map(function (x) { return '<img src="' + ({ royal: 'img/w-royal.webp', original: 'img/w-original.webp', saffron: 'img/w-saffron.webp', ginger: 'img/w-original.webp' }[x.id] || esc(x.img)) + '" alt="" loading="lazy">'; }).join(''); }
    $$('img', K).forEach(function (e, i) { e.classList.toggle('on', i === kf); }); K.parentNode.style.setProperty('--z', [.76, .9, 1.04][ks] || 1);
    $('#kfl').innerHTML = L.map(function (x, i) { return '<button type="button" role="radio" data-kf="' + i + '" aria-checked="' + (i === kf) + '">' + esc(tx(x.name)) + '</button>'; }).join('');
    $('#ksz').innerHTML = m.opts.map(function (o, i) { return '<button type="button" role="radio" data-ks="' + i + '" aria-checked="' + (i === ks) + '">' + esc(tx(o)) + '</button>'; }).join('');
    $('#kpr').innerHTML = pr(m.opts[ks].price); $('#kad').dataset.id = m.id;
  }
  if ($('#kfl')) $('#karak').onclick = function (e) {
    var f = e.target.closest('[data-kf]'), s = e.target.closest('[data-ks]'), a = e.target.closest('#kad');
    if (f && +f.dataset.kf !== kf) { kf = +f.dataset.kf; var o = $$('#kfl button'), n = o[kf]; o.forEach(function (b, i) { b.setAttribute('aria-checked', i === kf); }); var y = kf; setTimeout(function () { karak(); $$('#kfl button')[y].focus({ preventScroll: true }); }, RM ? 0 : 200); }
    if (s) { ks = +s.dataset.ks; karak(); $$('#ksz button')[ks].focus({ preventScroll: true }); }
    if (a) { var m = item(a.dataset.id); put1(key(m.id, { o: ks }), m, 1, a); }
  };

  function counts() {
    var s = sum(), c = $('#cn'), bar = $('#bar'); if (!c) return; c.textContent = s.n; c.classList.toggle('on', s.n > 0);
    bar.href = s.n ? 'order.html' : 'menu.html'; bar.classList.toggle('nil', !s.n); bar.innerHTML = s.n ? '<span>' + tr('View order', 'شوف طلبك') + ' (' + s.n + ')</span><b class="pr">' + ll(s.t) + '</b>' : '<span>' + tr('Start your order', 'ابدأ طلبك') + '</span>';
  }

  /* opening hours in Beirut. After midnight it is still yesterday's shift */
  var hr = function (h) { h = h % 24; var f = Math.floor(h); return (f % 12 || 12) + (h % 1 ? ':30' : '') + (ar() ? (h < 4 ? ' بعد نص الليل' : h < 12 ? ' الصبح' : h < 18 ? ' الظهر' : ' بالليل') : h < 12 ? ' AM' : ' PM'); };
  function now() { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Beirut', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(window.KT_NOW ? new Date(window.KT_NOW) : new Date()).forEach(function (x) { p[x.type] = x.value; }); return { h: +p.hour % 24 + +p.minute / 60, d: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(p.weekday) }; }
  var DAY = [['Sundays', 'الأحد'], ['Mondays', 'الاتنين'], ['Tuesdays', 'التلاتا'], ['Wednesdays', 'الأربعا'], ['Thursdays', 'الخميس'], ['Fridays', 'الجمعة'], ['Saturdays', 'السبت']];
  function status() {
    var W = D.info.hours || { open: 9.5, close: 1 }, off = has(D.info.off) ? +D.info.off : -1, t = now(), late = W.close <= W.open, y = (t.d + 6) % 7, shut = D.info.closed && D.info.closed.on;
    var op = !shut && (late && t.h < W.close ? y !== off : t.d !== off && t.h >= W.open && (late || t.h < W.close));
    var say = op ? tr('Open now, until ', 'فاتحين هلّق لـ ') + hr(W.close) : shut ? tr('Closed today', 'مسكّرين اليوم') : tr('Closed now, we open at ', 'مسكّرين هلّق، منفتح الساعة ') + hr(W.open);
    $$('[data-st]').forEach(function (s) { s.classList.toggle('op', op); s.lastElementChild.textContent = say; });
    $$('[data-hours]').forEach(function (e) { e.textContent = tr('Open ' + hr(W.open) + ' to ' + hr(W.close) + (off < 0 ? ' every day' : ', closed on ' + DAY[off][0]), 'فاتحين من ' + hr(W.open) + ' لـ ' + hr(W.close) + (off < 0 ? ' كل يوم' : '، مسكّرين ' + DAY[off][1])); });
    var c = $('#clo'); if (c) c.textContent = op ? '' : say + tr('. You can still send your order and we answer when we open.', '. فيك تبعت طلبك ومنردّ عليك وقت نفتح.');
  }

  /* pages */
  var WAN = function () { var w = String(D.info.wa || '').replace(/\D/g, ''); return w.length <= 8 ? '961' + w.replace(/^0/, '') : w; };
  function home() {
    if (!$('#hero')) return;
    $$('.step').forEach(function (b) { var m = item(b.dataset.item); if (!m) return; $('.nm', b).textContent = tx(m.name); $('.ds', b).textContent = tx(m.desc) || (m.cat === 'karak' ? tr('Karak chai in three sizes.', 'شاي كرك بتلات أحجام.') : ''); $('.pr', b).innerHTML = m.opts ? from(m) : pr(m.price); $('[data-add]', b).hidden = !!m.soldout; });
    var g = D.menu.filter(function (m) { return m.best && !m.hidden && m.img && !m.pick; }); if (g.length < 2) g = byCat('salty').slice(0, 6); $('#picks').innerHTML = board(g.slice(0, 6));
    $('#dls').innerHTML = byCat('deals').filter(function (m) { return m.img && m.id !== 'c-fries'; }).slice(0, 6).map(deal).join('');
  }
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); };
  function menu() {
    var L = $('#list'); if (!L) return; var q = norm($('#q').value.trim());
    var hit = function (m, c) { return !q || norm([m.name.en, m.name.ar, m.desc && m.desc.en, m.desc && m.desc.ar, c.en, c.ar].join(' ')).indexOf(q) > -1; };
    var show = D.cats.filter(function (c) { return c.id !== 'fill'; }).map(function (c) { return { c: c, m: c.id === 'own' ? (byCat('own').concat(byCat('fill')).some(function (m) { return hit(m, c); }) ? byCat('own') : []) : byCat(c.id).filter(function (m) { return hit(m, c); }) }; }).filter(function (x) { return x.m.length; });
    $('#none').hidden = !!show.length; $('#tabs div').innerHTML = show.map(function (x, i) { return '<a href="#' + esc(x.c.id) + '" class="' + (i ? '' : 'on') + '">' + esc(tx(x.c)) + '</a>'; }).join('');
    L.innerHTML = show.map(function (x) { var c = x.c.id; return '<section id="' + esc(c) + '" class="s-' + esc(c) + '">' + (c === 'own' ? '<div class="wrap bld sec"><div class="bph rv"><img src="img/plain.webp" width="1000" height="1000" loading="lazy" alt=""></div><div class="bui" data-build></div></div>' : '<h2 class="rv">' + esc(tx(x.c)) + '</h2>' + (c === 'deals' ? '<div class="dls">' + x.m.map(deal).join('') + '</div>' : '<div class="chk">' + board(x.m) + '</div>')) + '</section>'; }).join('');
  }
  var lock = 0;
  function mark(id) { $$('#tabs a').forEach(function (a, i) { var on = id ? a.getAttribute('href') === '#' + id : !i; if (on !== a.classList.contains('on')) { a.classList.toggle('on', on); if (on) { var p = a.parentNode; p.scrollTo({ left: a.offsetLeft - p.offsetLeft - (p.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); } } }); }
  function tabs() { if (!$('#tabs') || lock > Date.now()) return; var cur = null, A = $$('#list>section'); A.forEach(function (s) { if (s.getBoundingClientRect().top < 220) cur = s.id; }); if (A.length && scrollY + innerHeight > document.body.scrollHeight - 40) cur = A[A.length - 1].id; mark(cur); }
  function table() {
    var t = $('#tbl'); if (!t) return;
    t.innerHTML = D.cats.map(function (c) { var m = byCat(c.id); return m.length ? '<section><h2>' + esc(tx(c)) + '</h2>' + m.map(function (x) { var d = tx(x.desc); return '<div class="tr' + (x.img ? '' : ' np') + '">' + (x.img ? '<div class="pi">' + pic(x) + '</div>' : '') + '<div><h3>' + esc(tx(x.name)) + '</h3>' + (d ? '<p>' + esc(d) + '</p>' : '') + (x.soldout ? '<p><b>' + tr('Sold out', 'خلص') + '</b></p>' : '') + '</div>' + (x.opts ? '<div class="zz">' + x.opts.map(function (o) { return '<span>' + esc(tx(o)) + ' <span class="pr">' + ll(o.price) + '</span></span>'; }).join('') + '</div>' : '<span class="pr">' + pr(x.price, c.id === 'fill' ? '+' : '') + '</span>') + '</div>'; }).join('') + '</section>' : ''; }).join('');
  }
  function order() {
    var F = $('#oform'); if (!F) return; var s = sum(); F.hidden = !s.n; $('#empty').hidden = !!s.n; if (!s.n) return;
    $('#lines').innerHTML = lines().map(function (l) { return '<div class="lnr">' + '<div class="pi">' + pic(l.m) + '</div><div><b class="n">' + esc(tx(l.m.name)) + '</b>' + (l.x.length ? '<small>' + esc(l.x.join(tr(', ', '، '))) + '</small>' : '') + '</div><div class="rt"><span class="pr">' + (has(l.price) ? ll(l.price * l.q) : tr('Ask us', 'اسألنا')) + '</span>' + stepper('data-k="' + esc(l.k) + '"', l.q) + '</div></div>'; }).join('');
    var up = ['c-fries', 'original', 'puffs', 'choco', 'saffron'].map(item).filter(function (m) { return m && !m.soldout && !m.hidden && !count(m.id); }).slice(0, 3);
    $('#more').innerHTML = up.length ? '<p>' + tr('Add something?', 'بدّك تزيد شي؟') + '</p><div>' + up.map(function (m) { return '<button type="button" data-add="' + esc(m.id) + '">' + esc(tx(m.name)) + ', ' + from(m) + '</button>'; }).join('') + '</div>' : '';
    $('#total').innerHTML = '<span class="pr">' + pr(s.t) + '</span>'; var del = F.t.value === 'delivery'; $('#af').hidden = $('#dn').hidden = !del;
  }
  function form() {
    var F = $('#oform'); if (!F) return; var me = get('kt-me', {}); if (me.n) F.n.value = me.n; if (me.a) F.a.value = me.a; if (me.t) F.t.value = me.t;
    $$('[name=t]', F).forEach(function (r) { r.onchange = order; });
    $('#lines').onclick = function (e) { var d = e.target.closest('[data-d]'); if (!d) return; var k = d.closest('.qb').dataset.k, ln = d.closest('.lnr'); set(k, (cart[k] || 0) + +d.dataset.d); if (!cart[k] && !RM) { ln.classList.add('go'); setTimeout(order, 220); } else order(); };
    F.onsubmit = function (e) {
      e.preventDefault(); var del = F.t.value === 'delivery', n = F.n.value.trim(), a = F.a.value.trim(), er = $('#err'); er.textContent = '';
      if (!n) { er.textContent = tr('Write your name so we know whose order it is.', 'اكتب اسمك لنعرف الطلب لمين.'); return F.n.focus(); }
      if (del && !a) { er.textContent = tr('Write your address so we can deliver.', 'اكتب عنوانك لنوصّلك.'); return F.a.focus(); }
      put('kt-me', { n: n, a: a, t: F.t.value }); var s = sum(), u = function (v) { return String(v).replace(/[\u2066\u2069]/g, ''); };
      var m = [tr('Hi Kettle! My order:', 'مرحبا Kettle! طلبي:'), ''].concat(lines().map(function (l) { return l.q + ' x ' + tx(l.m.name) + (l.x.length ? ' (' + l.x.join(tr(', ', '، ')) + ')' : '') + ': ' + (has(l.price) ? u(ll(l.price * l.q)) : tr('ask us', 'اسألنا')); }), ['', tr('Total: ', 'المجموع: ') + u(ll(s.t)) + ' (' + u(usd(s.t)) + ')', del ? tr('Delivery to: ', 'توصيل لـ: ') + a : tr('Pickup', 'استلام'), tr('Name: ', 'الاسم: ') + n], F.o.value.trim() ? [tr('Notes: ', 'ملاحظات: ') + F.o.value.trim()] : []).join('\n');
      track('send_order', { total: s.t, items: s.n }); var b = $('.send span', F), t = b.textContent; b.textContent = tr('Opening WhatsApp...', 'عم يفتح الواتساب...'); var U = 'https://wa.me/' + WAN() + '?text=' + encodeURIComponent(m);
      window.open(U, '_blank') || (location.href = U); setTimeout(function () { b.textContent = t; }, 2500);
    };
  }

  function paint() {
    var k = ar() ? 'ar' : 'en', A = ar() ? 'phAr' : 'phEn', I = D.info;
    $$('[data-en]').forEach(function (e) { e.textContent = e.dataset[k]; }); $$('[data-ph-en]').forEach(function (e) { e.placeholder = e.dataset[A]; }); $('#lang').textContent = ar() ? 'EN' : 'عربي';
    $$('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + WAN() + '?text=' + encodeURIComponent(tr('Hi Kettle! ', 'مرحبا Kettle! ')); });
    $$('[data-ig]').forEach(function (a) { a.href = 'https://www.instagram.com/' + I.insta + '/'; var s = $('span[dir]', a); if (s) s.textContent = '@' + I.insta; });
    $$('[data-map]').forEach(function (a) { $('span', a).textContent = tx(I.addr); a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(I.map || I.addr.en); });
    $$('[data-phonetxt]').forEach(function (e) { e.textContent = I.phone; e.closest('a').href = 'tel:+961' + String(I.phone).replace(/\D/g, '').replace(/^(961|0)/, ''); });
    home(); menu(); maker(); karak(); table(); order(); counts(); status(); watch();
  }

  /* language and page change: a round golden wipe opens from where you tapped */
  var pl = $('#plate'), pt = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', function (e) { pt = { x: e.clientX, y: e.clientY }; }, true);
  function down(then) { if (RM) return then(); pl.style.setProperty('--px', pt.x + 'px'); pl.style.setProperty('--py', pt.y + 'px'); pl.className = 'plate'; pl.offsetWidth; pl.className = 'plate dn'; setTimeout(then, 470); }
  function up() { pl.className = 'plate st0'; H.classList.remove('pg'); pl.offsetWidth; setTimeout(function () { pl.className = 'plate up'; }, 90); setTimeout(function () { pl.className = 'plate'; }, 700); }
  $('#lang').onclick = function () { down(function () { var a = !ar(); H.lang = a ? 'ar' : 'en'; H.dir = a ? 'rtl' : 'ltr'; try { localStorage.setItem('kt-lang', H.lang); } catch (e) {} paint(); scene(); if (!RM) up(); }); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a || a.target || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; var u = new URL(a.href, location.href); if (u.origin !== location.origin || !/^https?:/.test(u.protocol)) return; toggle(false);
    var P = function (p) { return p.replace(/(index)?(\.html)?$/, ''); }; if (P(u.pathname) === P(location.pathname)) { if (u.hash && a.closest('#tabs')) { lock = Date.now() + 1100; mark(u.hash.slice(1)); } return; }
    if (RM) return; e.preventDefault(); try { sessionStorage.setItem('kt-pg', '1'); } catch (x) {} down(function () { location.href = a.href; });
  });
  addEventListener('pageshow', function (e) { try { sessionStorage.removeItem('kt-pg'); } catch (x) {} if (e.persisted) { pl.className = 'plate'; H.classList.remove('pg'); cart = get('kt-cart', {}); paint(); } });
  if (H.classList.contains('pg')) up();

  var mob = $('#mob'), brg = $('#brg');
  function toggle(on) { if (!mob || H.classList.contains('mo') === on) return; if (on) { mob.hidden = false; mob.offsetWidth; } H.classList.toggle('mo', on); brg.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; if (!on) setTimeout(function () { if (!H.classList.contains('mo')) mob.hidden = true; }, 560); }
  if (brg) brg.onclick = function () { toggle(!H.classList.contains('mo')); }; addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });

  /* turntable: scrolling brings the next dish to the front, with a short stop at each one */
  var hero = $('#hero'), stage = $('#stage'), whl = $('#whl'), bar = $('#bar'), N = -1, rot = 0, want = 0, raf = 0;
  var cl = function (v) { return Math.max(0, Math.min(1, v)); };
  function turn(p) { var x = p * 3, i = Math.min(2, Math.floor(x)), f = cl((x - i - .22) / .56); f = f * f * (3 - 2 * f); return i + f; }
  function spin() { rot += (want - rot) * .16; if (Math.abs(want - rot) < .0008) rot = want; whl.style.transform = 'rotate(' + (-48 * rot * 1) + 'deg)'; raf = rot === want ? 0 : requestAnimationFrame(spin); }
  function scene() {
    var vh = innerHeight, y = scrollY, n = Object.keys(cart).length; tabs(); var past = hero ? y > hero.offsetHeight - vh * .75 : true;
    if (bar) bar.classList.toggle('on', $('#oform') ? false : past || n > 0); if ($('.wa')) $('.wa').classList.toggle('on', past && !$('#oform'));
    if (!hero || RM) { if (stage) stage.dataset.n = 0; return; }
    want = turn(cl(y / (hero.offsetHeight - vh))); var k = Math.round(want); if (k !== N) stage.dataset.n = N = k; if (!raf) raf = requestAnimationFrame(spin);
  }
  var tk = 0; function on() { if (!tk) { tk = 1; requestAnimationFrame(function () { tk = 0; scene(); }); } }
  addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);

  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -4% 0px' });
  function watch() { $$('.rv:not(.on),.im:not(.on)').forEach(function (e) { io.observe(e); }); }
  if ($('#q')) $('#q').oninput = function () { menu(); maker(); $$('#list .rv,#list .im').forEach(function (e) { e.classList.add('on'); }); };
  $$('[data-wa]').forEach(function (a) { a.addEventListener('click', function () { track('whatsapp_click'); }); });
  addEventListener('lv:data', function () { D = window.KETTLE; paint(); scene(); });
  form(); paint(); scene(); setInterval(status, 60000);
  if (location.hash && $('#list')) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant' }); }
})();
