
/* ============ The Alima Suites, Accra — site scripts ============ */
/* CENTRAL CONFIG — edit the numbers here and the whole site follows. */
var ALIMA = {
  name: 'The Alima Suites',
  phone: '024 611 6666',
  phoneIntl: '+233 24 611 6666',
  phoneHref: '0246116666',
  /* WhatsApp line, confirmed by the user 2026-11-28: same number as the
     phone, 024 611 6666 (wa.me/233246116666). Booking and contact enquiries
     are sent to the hotel's WhatsApp, and a floating WhatsApp button is
     shown on every page. */
  whatsapp: '233246116666',
  address: '49 Ndabaningi Sithole Rd, Accra, Ghana',
  plusCode: 'HRCJ+G6 Accra',
  latitude: 5.5713219,
  longitude: -0.1694573,
  mapsUrl: 'https://maps.app.goo.gl/zgh3pTBiwADxtszk8'
};

(function () {
  'use strict';

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.classList.remove('open');
      });
    });
  }

  /* ---- Footer year ---- */
  var yr = document.getElementById('year');
  if (yr) { yr.textContent = new Date().getFullYear(); }

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Date minimums (no past dates) ---- */
  var today = new Date().toISOString().split('T')[0];
  document.querySelectorAll('input[type="date"]').forEach(function (inp) {
    inp.setAttribute('min', today);
  });

  /* ---- Shared form helpers ---- */
  function fmtDate(v) { return v || 'Not set'; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function summaryRows(rows) {
    return rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
  }
  function wireForm(form, fields, validate, buildSummary, onSuccess) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = form.querySelector('.form-error');
      var f = {};
      fields.forEach(function (name) {
        f[name] = form.querySelector('[name="' + name + '"]');
      });
      function fail(msg) {
        err.textContent = msg;
        err.classList.add('show');
        err.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      err.classList.remove('show');
      var problem = validate(f);
      if (problem) { return fail(problem); }
      /* The demo dashboard store (assets/js/alima-store.js) records the
         enquiry as "New" for staff — it does not confirm a booking. */
      if (onSuccess) { onSuccess(f, form); }
      /* No backend: show the enquiry back to the guest. The booking and
         contact forms also open WhatsApp with the details pre-filled, so
         the guest can send it to the hotel — or call instead. */
      var sum = form.querySelector('.form-summary');
      if (sum) { sum.innerHTML = buildSummary(f); }
      var fieldsEl = form.querySelector('.form-fields');
      var ok = form.querySelector('.form-ok');
      if (fieldsEl) { fieldsEl.style.display = 'none'; }
      if (ok) { ok.classList.add('show'); ok.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
    var again = form.querySelector('[data-again]');
    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        var fieldsEl = form.querySelector('.form-fields');
        var ok = form.querySelector('.form-ok');
        if (fieldsEl) { fieldsEl.style.display = ''; }
        if (ok) { ok.classList.remove('show'); }
      });
    }
  }
  function needDate(f) {
    if (!f.checkin.value) { return 'Please choose a check-in date.'; }
    if (!f.checkout.value) { return 'Please choose a check-out date.'; }
    if (f.checkout.value <= f.checkin.value) { return 'Check-out must be after check-in.'; }
    return null;
  }

  /* ---- Booking enquiry -> WhatsApp (booking form) ---- */
  function bookingWhatsAppUrl(f) {
    var inD = new Date(f.checkin.value + 'T00:00:00');
    var outD = new Date(f.checkout.value + 'T00:00:00');
    var nights = Math.round((outD - inD) / 86400000);
    var lines = ['Hello The Alima Suites, I would like to book:'];
    lines.push('Room: ' + f.room.value);
    lines.push('Check-in: ' + f.checkin.value);
    lines.push('Check-out: ' + f.checkout.value);
    lines.push('Nights: ' + nights);
    var guests = f.adults.value;
    if (f.children.value && f.children.value !== 'No children') { guests += ', ' + f.children.value; }
    lines.push('Guests: ' + guests);
    lines.push('Name: ' + f.name.value.trim());
    lines.push('Phone: ' + f.phone.value.trim());
    if (f.email.value.trim()) { lines.push('Email: ' + f.email.value.trim()); }
    if (f.requests.value.trim()) { lines.push('Special requests: ' + f.requests.value.trim()); }
    /* The WhatsApp number comes from the demo store when the staff
       dashboard has changed it; otherwise the confirmed number. */
    var wa = (window.AlimaDemo && AlimaDemo.getSettings().whatsapp) || ALIMA.whatsapp;
    return 'https://wa.me/' + wa + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /* ---- Contact message -> WhatsApp (contact form) ---- */
  function contactWhatsAppUrl(f) {
    var lines = ['Hello The Alima Suites,'];
    lines.push('Name: ' + f.name.value.trim());
    lines.push('Phone: ' + f.phone.value.trim());
    if (f.email.value.trim()) { lines.push('Email: ' + f.email.value.trim()); }
    lines.push('Subject: ' + (f.subject.value.trim() || 'General enquiry'));
    lines.push('Message: ' + f.message.value.trim());
    var wa = (window.AlimaDemo && AlimaDemo.getSettings().whatsapp) || ALIMA.whatsapp;
    return 'https://wa.me/' + wa + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /* ---- Room booking enquiry forms ---- */
  var demoStore = window.AlimaDemo || null;
  document.querySelectorAll('.booking-form').forEach(function (form) {
    wireForm(form,
      ['name', 'phone', 'email', 'room', 'checkin', 'checkout', 'adults', 'children', 'requests'],
      function (f) {
        if (!f.name.value.trim()) { return 'Please enter your full name.'; }
        if (!f.phone.value.trim()) { return 'Please enter your phone number so the hotel can reach you.'; }
        var dateProblem = needDate(f);
        if (dateProblem) { return dateProblem; }
        /* Availability from the demo store: a blocked night or a room type
           already full for those dates is refused here, before saving. */
        if (demoStore) {
          var chk = demoStore.check(f.room.value, f.checkin.value, f.checkout.value);
          if (!chk.ok) { return chk.reason; }
        }
        return null;
      },
      function (f) {
        return summaryRows([
          ['Room', f.room.value],
          ['Check-in', fmtDate(f.checkin.value)],
          ['Check-out', fmtDate(f.checkout.value)],
          ['Adults', f.adults.value],
          ['Children', f.children.value],
          ['Name', f.name.value.trim()],
          ['Phone', f.phone.value.trim()],
          ['Email', f.email.value.trim() || 'Not given'],
          ['Special requests', f.requests.value.trim() || 'None']
        ]);
      },
      function (f, form) {
        /* Demo store: save the enquiry for the staff dashboard first, so
           it shows in the bookings list as "New". */
        if (demoStore) {
          var guests = f.adults.value;
          if (f.children.value && f.children.value !== 'No children') { guests += ', ' + f.children.value.toLowerCase(); }
          demoStore.addBooking({
            guest: f.name.value.trim(),
            phone: f.phone.value.trim(),
            email: f.email.value.trim(),
            room: f.room.value,
            checkin: f.checkin.value,
            checkout: f.checkout.value,
            guests: guests,
            requests: f.requests.value.trim(),
            status: 'New'
          });
        }
        /* WhatsApp: open the enquiry pre-filled, and point the green
           "Send via WhatsApp" button on the confirmation at the same URL. */
        var url = bookingWhatsAppUrl(f);
        var waBtn = form.querySelector('[data-whatsapp]');
        if (waBtn) { waBtn.href = url; }
        window.open(url, '_blank');
      });
  });

  /* ---- Contact forms ---- */
  document.querySelectorAll('.contact-form').forEach(function (form) {
    wireForm(form,
      ['name', 'phone', 'email', 'subject', 'message'],
      function (f) {
        if (!f.name.value.trim()) { return 'Please enter your full name.'; }
        if (!f.phone.value.trim()) { return 'Please enter your phone number so the hotel can reach you.'; }
        if (!f.message.value.trim()) { return 'Please write your message.'; }
        return null;
      },
      function (f) {
        return summaryRows([
          ['Name', f.name.value.trim()],
          ['Phone', f.phone.value.trim()],
          ['Email', f.email.value.trim() || 'Not given'],
          ['Subject', f.subject.value.trim() || 'General enquiry'],
          ['Message', f.message.value.trim()]
        ]);
      },
      function (f, form) {
        /* WhatsApp: open the message pre-filled, and point the green
           "Send via WhatsApp" button on the confirmation at the same URL. */
        var url = contactWhatsAppUrl(f);
        var waBtn = form.querySelector('[data-whatsapp]');
        if (waBtn) { waBtn.href = url; }
        window.open(url, '_blank');
      });
  });

  /* ---- Scroll helper: re-aims after lazy images settle ---- */
  function scrollToBook(target) {
    target.scrollIntoView({ behavior: 'smooth' });
    setTimeout(function () {
      var top = target.getBoundingClientRect().top;
      if (top > 120 || top < -120) { target.scrollIntoView({ behavior: 'smooth' }); }
    }, 900);
  }

  /* ---- Prices from the staff dashboard (demo store) ---- */
  /* Room cards and detail pages carry a <span data-price-for="room-id">
     around the displayed price; booking-form options carry
     data-room="room-id"; "Rooms from" lines carry [data-min-price].
     When the dashboard changes a price, the public site shows it on the
     next load. Hardcoded prices stay as the fallback when the store is
     unavailable. */
  if (window.AlimaDemo) {
    var money = function (n) { return 'GH\u20b5' + Number(n).toLocaleString('en-GH'); };
    window.AlimaDemo.getRooms().forEach(function (r) {
      document.querySelectorAll('[data-price-for="' + r.id + '"]').forEach(function (el) {
        el.textContent = money(r.price);
      });
      document.querySelectorAll('option[data-room="' + r.id + '"]').forEach(function (opt) {
        opt.textContent = r.name + ' \u2014 ' + money(r.price) + ' / night';
      });
    });
    document.querySelectorAll('[data-min-price]').forEach(function (el) {
      el.textContent = money(window.AlimaDemo.getMinPrice());
    });
  }

  /* ---- Hero availability search -> checks the staff dashboard store,
     then fills the booking form for the room type the visitor picks.
     The price shown is the dashboard price for that room type. ---- */
  var searchForm = document.querySelector('.hero-search');
  if (searchForm) {
    var heroResult = document.getElementById('heroResult');
    function showHeroResult(kind, html) {
      if (!heroResult) { return; }
      heroResult.className = 'hero-result show ' + kind;
      heroResult.innerHTML = html;
    }
    function fillBookingForm(roomName) {
      var target = document.querySelector('#book');
      if (!target) { return null; }
      var bookForm = target.querySelector('.booking-form') || document.querySelector('.booking-form');
      if (bookForm) {
        var map = { checkin: 'checkin', checkout: 'checkout', adults: 'adults', children: 'children' };
        Object.keys(map).forEach(function (k) {
          var src = searchForm.querySelector('[name="' + k + '"]');
          var dst = bookForm.querySelector('[name="' + map[k] + '"]');
          if (src && dst && src.value) { dst.value = src.value; }
        });
        if (roomName) {
          var sel = bookForm.querySelector('[name="room"]');
          if (sel) { sel.value = roomName; }
        }
      }
      return target;
    }
    function continueToBooking(roomName) {
      var target = fillBookingForm(roomName);
      if (!target) { return; }
      scrollToBook(target);
      var bookForm = target.querySelector('.booking-form') || document.querySelector('.booking-form');
      var nameField = bookForm && bookForm.querySelector('[name="name"]');
      if (nameField) { setTimeout(function () { nameField.focus({ preventScroll: true }); }, 1700); }
    }
    function runHeroCheck() {
      var checkin = searchForm.querySelector('[name="checkin"]').value;
      var checkout = searchForm.querySelector('[name="checkout"]').value;
      if (!checkin) { showHeroResult('no', '<p>Please choose a check-in date.</p>'); return; }
      if (!checkout) { showHeroResult('no', '<p>Please choose a check-out date.</p>'); return; }
      var today = new Date().toISOString().split('T')[0];
      if (checkin < today) { showHeroResult('no', '<p>Check-in cannot be in the past.</p>'); return; }
      if (checkout <= checkin) { showHeroResult('no', '<p>Check-out must be after check-in.</p>'); return; }
      var demo = window.AlimaDemo;
      if (!demo) { continueToBooking(); return; }
      var nights = demo.nightsBetween(checkin, checkout);
      var nightWord = nights === 1 ? ' night' : ' nights';
      var available = demo.checkAll(checkin, checkout, 1).filter(function (r) { return r.available; });
      if (available.length) {
        var html = '';
        available.forEach(function (r) {
          html += '<button type="button" class="hero-alt" data-hero-room="' + esc(r.name) + '">' +
            esc(r.name) + ' is available from ' + esc(demo.prettyDate(checkin)) + ' to ' + esc(demo.prettyDate(checkout)) +
            ' (' + nights + nightWord + ') — GH₵' + demo.fmt(r.price) + ' / night</button>';
        });
        showHeroResult('ok', html);
        return;
      }
      showHeroResult('no', '<p>Sorry — no rooms are available from ' + esc(demo.prettyDate(checkin)) +
        ' to ' + esc(demo.prettyDate(checkout)) + '. Please pick different dates.</p>');
    }
    searchForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      runHeroCheck();
    });
    if (heroResult) {
      heroResult.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-hero-room]');
        if (btn) { continueToBooking(btn.getAttribute('data-hero-room')); }
      });
    }
  }

  /* ---- "Book This Room" buttons ---- */
  document.querySelectorAll('[data-book-room]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var room = btn.getAttribute('data-book-room');
      var target = document.querySelector('#book');
      if (!target) { return; }
      var bookForm = target.querySelector('.booking-form') || document.querySelector('.booking-form');
      if (bookForm) {
        var sel = bookForm.querySelector('[name="room"]');
        if (sel) { sel.value = room; }
      }
      scrollToBook(target);
    });
  });

  /* ---- Room detail thumbnails ---- */
  var mainImg = document.querySelector('.room-detail .img-frame img');
  document.querySelectorAll('.thumb-row img').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      if (!mainImg) { return; }
      mainImg.src = thumb.getAttribute('data-full') || thumb.src;
      mainImg.alt = thumb.alt;
      document.querySelectorAll('.thumb-row img').forEach(function (t) { t.classList.remove('active'); });
      thumb.classList.add('active');
    });
  });

  /* ---- Gallery filter + lightbox ---- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var items = document.querySelectorAll('.masonry figure');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      items.forEach(function (it) {
        it.style.display = (cat === 'all' || it.getAttribute('data-cat') === cat) ? '' : 'none';
      });
    });
  });

  var lb = document.querySelector('.lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var lbCap = lb.querySelector('.lb-cap');
    var figures = Array.prototype.slice.call(document.querySelectorAll('.masonry figure'));
    var current = 0;
    function visibleFigures() { return figures.filter(function (f) { return f.style.display !== 'none'; }); }
    function show(i) {
      var vis = visibleFigures();
      if (!vis.length) { return; }
      current = (i + vis.length) % vis.length;
      var img = vis[current].querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = vis[current].querySelector('figcaption').textContent;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; }
    figures.forEach(function (fig, i) {
      fig.addEventListener('click', function () { show(i); });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(current - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) { close(); } });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) { return; }
      if (e.key === 'Escape') { close(); }
      if (e.key === 'ArrowLeft') { show(current - 1); }
      if (e.key === 'ArrowRight') { show(current + 1); }
    });
  }
  /* ---- Back to top ---- */
  var toTop = document.getElementById('toTop');
  if (toTop) {
    var toTopShown = false;
    function onScrollTop() {
      var shouldShow = window.scrollY > 300;
      if (shouldShow !== toTopShown) {
        toTopShown = shouldShow;
        toTop.classList.toggle('show', toTopShown);
      }
    }
    window.addEventListener('scroll', onScrollTop, { passive: true });
    onScrollTop();
    toTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
})();
