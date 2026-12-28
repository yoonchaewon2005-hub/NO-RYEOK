/* 원본 사이트의 인터랙션 (외부 라이브러리 없음) */
(function () {
  'use strict';

  /* ---------- 마우스 호버 시 상태가 바뀌는 카드/말풍선 ----------
     <template data-hover="클래스"> 안의 마크업이 호버 상태입니다.
     원본과 같이 터치 입력에는 반응하지 않습니다. */
  document.querySelectorAll('template[data-hover]').forEach(function (tpl) {
    document.querySelectorAll('.' + tpl.dataset.hover).forEach(function (card) {
      if (tpl.dataset.hover === 'framer-n33xip') return setupButtons(card);
      var base = Array.prototype.slice.call(card.childNodes);
      var over = Array.prototype.slice.call(tpl.content.cloneNode(true).childNodes);
      var isOver = false;
      // 호버용 이미지를 미리 받아 전환 시 깜빡임을 막음
      over.forEach(function (n) {
        if (n.querySelectorAll) n.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; new Image().src = i.src; });
      });
      onHover(card, function (state) {
        if (state === isOver) return;
        isOver = state;
        card.classList.toggle('hover', state);
        card.replaceChildren.apply(card, state ? over : base);
      });
    });
  });

  function onHover(el, fn) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') fn(true); });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') fn(false); });
  }

  /* ---------- UX Writing: "잠시 쉴래요 / 1분만 더 하기" 버튼 색 전환 ----------
     원본 전환값: spring, duration 0.4s, bounce 0.2 */
  function setupButtons(card) {
    var right = card.querySelector('.framer-xdakr3');
    var left = card.querySelector('.framer-7ibpja');
    var rightText = card.querySelector('.framer-11ec28p .framer-text');
    var leftText = card.querySelector('.framer-2e6clk .framer-text');
    var BLUE = [33, 119, 254], CREAM = [255, 253, 238];
    var p = 0, v = 0, target = 0, raf = 0, last = 0;
    // 원본의 색 변화를 측정해 맞춘 스프링 상수
    var zeta = 0.8, omega = 23.2;

    function mix(a, b, t) {
      return 'rgb(' + a.map(function (x, i) {
        var s = x * x + t * (b[i] * b[i] - x * x);
        return Math.round(Math.min(255, Math.sqrt(Math.max(0, s))));
      }).join(',') + ')';
    }
    function paint() {
      right.style.backgroundColor = mix(BLUE, CREAM, p);
      left.style.backgroundColor = mix(CREAM, BLUE, p);
      leftText.style.color = target ? 'rgba(255,255,255,' + Math.min(1, Math.max(0, p)) + ')' : '';
      rightText.style.color = target ? 'rgb(0,0,0)' : '';
    }
    function tick(now) {
      var dt = Math.min(0.064, (now - last) / 1000); last = now;
      for (var i = 0; i < 16; i++) {
        var h = dt / 16;
        v += (omega * omega * (target - p) - 2 * zeta * omega * v) * h;
        p += v * h;
      }
      if (Math.abs(target - p) < 0.001 && Math.abs(v) < 0.01) { p = target; v = 0; raf = 0; paint(); return; }
      paint();
      raf = requestAnimationFrame(tick);
    }
    onHover(card, function (state) {
      card.classList.toggle('hover', state);
      target = state ? 1 : 0;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      paint();
    });
  }

  /* ---------- UX Writing: 가이드 팝업 ---------- */
  var modal = document.getElementById('ux-guide-modal');
  var trigger = document.querySelector('.framer-g0c226');
  if (modal && trigger) {
    var layer = document.getElementById('overlay');
    var isOpen = false, fade = null, closing = 0;

    var show = function () {
      if (isOpen) return;
      clearTimeout(closing);
      if (fade) { fade.cancel(); layer.replaceChildren(); }
      isOpen = true;
      layer.appendChild(modal.content.cloneNode(true));
      var backdrop = layer.querySelector('.framer-1auajq2');
      backdrop.addEventListener('click', hide);
      document.documentElement.style.overflow = 'hidden';
      fade = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, easing: 'cubic-bezier(.5,0,.88,.77)', fill: 'both' });
    };
    var hide = function () {
      if (!isOpen) return;
      isOpen = false;
      document.documentElement.style.overflow = '';
      var backdrop = layer.querySelector('.framer-1auajq2');
      var from = getComputedStyle(backdrop).opacity;
      fade.cancel();
      fade = backdrop.animate([{ opacity: from }, { opacity: 0 }], { duration: 1000, easing: 'cubic-bezier(.12,.23,.5,1)', fill: 'both' });
      // 화면이 가려져 애니메이션이 멈춰도 반드시 닫히도록 타이머로 제거
      closing = setTimeout(function () { layer.replaceChildren(); fade = null; }, 1000);
    };
    trigger.addEventListener('click', show);
    trigger.addEventListener('keydown', function (e) { if (e.key === 'Enter') show(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  }

  /* ---------- 메인: 영상 썸네일을 누르면 재생 ---------- */
  document.querySelectorAll('.yt-play').forEach(function (btn) {
    var box = btn.parentElement;
    box.addEventListener('click', function play() {
      box.removeEventListener('click', play);
      var frame = box.querySelector('iframe');
      frame.removeAttribute('loading');
      frame.src = frame.src.replace('autoplay=0', 'autoplay=1');
      frame.style.display = '';
      box.querySelectorAll('img').forEach(function (i) { i.remove(); });
      btn.remove();
    });
  });

  /* ---------- 메인 Background 구간 ----------
     1) 화면에 들어오면 말풍선이 차례로, 이어서 두 줄 문장이 나타남 (한 번만)
     2) 뒤쪽 흐린 문장들은 스크롤에 맞춰 줄마다 좌우로 천천히 흐름
     '동작 줄이기'를 켠 기기에서는 실행하지 않음 */
  var scene = document.querySelector('[data-framer-name="물음표5"]');
  if (scene && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var headline = document.querySelector('[data-framer-name^="편집된 소통에 익숙해진"]');
    var lines = headline ? Array.prototype.slice.call(headline.querySelectorAll('p')) : [];
    // 등장 순서와 말풍선 꼬리 위치 (꼬리 쪽에서 커지도록)
    var bubbles = [['b5', '80% 100%'], ['b1', '88% 100%'], ['b4', '14% 100%'], ['b2', '85% 0%'], ['b3', '14% 0%']];
    var CARD = { b1: 'framer-jy6wl7', b2: 'framer-17bo8qi', b3: 'framer-18zckdp', b4: 'framer-1pr240v', b5: 'framer-o527ue' };
    bubbles = bubbles.map(function (b) {
      var el = scene.querySelector('.' + CARD[b[0]]).parentElement;
      el.style.transformOrigin = b[1];
      return el;
    });
    var parts = bubbles.concat(lines);
    parts.forEach(function (el) { el.classList.add('bg-wait'); });

    var enter = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      enter.disconnect();
      parts.forEach(function (el, i) {
        var isBubble = i < bubbles.length;
        el.style.animationDelay = (isBubble ? i * 0.13 : 0.6 + (i - bubbles.length) * 0.18) + 's';
        el.classList.add(isBubble ? 'bg-bubble' : 'bg-line');
        el.classList.remove('bg-wait');
      });
    }, { rootMargin: '0px 0px -30% 0px' });
    enter.observe(headline || scene);

    // 흐린 문장: 같은 높이에 있는 것끼리 한 줄로 묶음
    var wall = document.querySelector('[data-framer-name="Group 995"]');
    if (wall) {
      var rows = [];
      Array.prototype.forEach.call(wall.children, function (el) {
        var y = el.offsetTop;
        var row = rows.find(function (r) { return Math.abs(r.y - y) < 20; });
        if (!row) rows.push(row = { y: y, els: [] });
        row.els.push(el);
      });
      rows.sort(function (a, b) { return a.y - b.y; });
      var DRIFT = 70, now = null, moving = 0;
      var goal = function () { // 구간이 화면을 지나는 정도: -1 ~ 1
        var r = wall.getBoundingClientRect();
        var t = (r.top + r.height / 2 - innerHeight / 2) / ((innerHeight + r.height) / 2);
        return Math.max(-1, Math.min(1, t));
      };
      var drift = function () {
        var g = goal();
        now = now === null ? g : now + (g - now) * 0.12;
        if (Math.abs(g - now) < 0.001) now = g;
        rows.forEach(function (row, i) {
          var x = (now * DRIFT * (i % 2 ? -1 : 1)).toFixed(1) + 'px';
          row.els.forEach(function (el) { el.style.translate = x; });
        });
        moving = now === g ? 0 : requestAnimationFrame(drift);
      };
      drift();
      addEventListener('scroll', function () { if (!moving) moving = requestAnimationFrame(drift); }, { passive: true });
      addEventListener('resize', function () { if (!moving) moving = requestAnimationFrame(drift); });
    }
  }

  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 가벼운 등장 효과 ----------
     요소가 화면에 들어올 때 한 번만 나타남.
     [선택자(쉼표로 묶으면 동시에), 효과, 추가 지연(초)]
     up: 살짝 올라옴 / pop: 살짝 커짐 / line: 점선이 위에서 아래로 그려짐 */
  function named(n) { return '[data-framer-name="' + n + '"]'; }
  var home = named('메인') + ' ', persona = named('페르소나2') + ' ', solution = named('솔루션3') + ' ';
  var REVEAL = [
    // 메인: User Personas
    [named('User Personas'), 'up'],
    [persona + named('김은지'), 'up'],
    [persona + named('박민수'), 'up', .06],
    [persona + named('Rectangle 3024') + ',' + persona + '[data-framer-name^="“ 싫은데도"]', 'pop', .3],
    [persona + named('Rectangle 3028') + ',' + persona + '[data-framer-name^="“ 전화만"]', 'pop', .3],
    // 메인: Solution
    [home + named('Ellipse 34'), 'pop'], [home + named('Ellipse 33'), 'pop'], [home + named('Ellipse 32'), 'pop'],
    [home + named('Ellipse 35') + ',' + home + named('Ellipse 91'), 'pop'],
    [named('Solution'), 'up'],
    ['[data-framer-name^="NO력은 ‘콜포비아’"]', 'up'],
    [solution + named('성장 연습실'), 'pop'],
    [solution + named('ai페르소나'), 'pop', .06],
    [solution + named('다정한 소통 리포트'), 'pop', .12],
    // 기능: 텍스트 훈련
    ['.framer-1ptisme', 'up'], ['.framer-1sd9rle', 'up'], ['.framer-2a3711', 'line', .2],
    ['.framer-onw91q,.framer-1gqlzwc', 'up'], ['.framer-1n9bxku', 'up'], ['.framer-9c43ff', 'up'],
    ['.framer-nyzclk', 'up'], ['.framer-1droep8', 'up'], ['.framer-ltxme0', 'line', .2],
    ['.framer-btxc41,.framer-aqn6wm', 'up'], ['.framer-34f0zc', 'up'], ['.framer-1kwhuqo', 'up'],
    ['.framer-14fr09u', 'line'], ['.framer-pazm3g', 'up'],
    ['.framer-1266lwi,.framer-1eqvixb', 'up'], ['.framer-ynn3px', 'up'],
    ['.framer-131kkn3', 'up'], ['.framer-1clx7br', 'up'], ['.framer-i95v1x', 'line', .2], ['.framer-1ma88a9', 'up'],
    ['.framer-14u7wn8', 'line'], ['.framer-1713tbn', 'up'], ['.framer-ex6j9,.framer-1bc2sbb', 'up'], ['.framer-11jhk2h', 'up'],
    // 기능: 전화 훈련
    ['.framer-14bbylu', 'up'],
    ['.framer-1753juv', 'up'], ['.framer-k8xquw', 'up'], ['.framer-9wr1pg', 'up', .06], ['.framer-19i45g2', 'up'],
    ['.framer-15mky9u', 'line'],
    ['.framer-16km8u0', 'up'], ['.framer-1wqva63', 'up'], ['.framer-d7ktg5', 'up', .06],
    ['.framer-agz6y2,.framer-11hwvv7', 'up'], ['.framer-1bh4h2i', 'up'], ['.framer-oi2n9x', 'line'],
    ['.framer-xc3ktg', 'up'], ['.framer-u3fnq2', 'up'], ['.framer-p7h151', 'up', .06],
    ['.framer-184emwh,.framer-nfa58w', 'up'], ['.framer-1ku70qw', 'up']
  ];
  if (!calm) {
    var units = new Map();
    var seen = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; })
        .map(function (e) { seen.unobserve(e.target); return units.get(e.target); })
        .sort(function (a, b) { return a.order - b.order; })
        .forEach(function (u, i) {
          u.els.forEach(function (el) {
            el.style.animationDelay = (Math.min(i, 5) * 0.09 + u.delay).toFixed(2) + 's';
            el.classList.add('rv-' + u.type);
            el.classList.remove('rv-wait');
            el.addEventListener('animationend', function done(e) {
              if (e.target !== el) return;
              el.removeEventListener('animationend', done);
              el.classList.remove('rv-' + u.type);
              el.style.animationDelay = '';
            });
          });
        });
    }, { rootMargin: '0px 0px -14% 0px' });
    REVEAL.forEach(function (r, order) {
      var els = Array.prototype.slice.call(document.querySelectorAll(r[0]));
      if (!els.length) return;
      // 페이지를 열 때 이미 보이거나 지나친 부분은 그대로 둠
      if (els[0].getBoundingClientRect().top < innerHeight) return;
      els.forEach(function (el) { el.classList.add('rv-wait'); });
      units.set(els[0], { els: els, type: r[1], delay: r[2] || 0, order: order });
      seen.observe(els[0]);
    });
  }

  /* ---------- 맨 위로 버튼 ---------- */
  var top = document.createElement('button');
  top.type = 'button';
  top.className = 'to-top';
  top.setAttribute('aria-label', '맨 위로');
  top.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  var overlay = document.getElementById('overlay');
  overlay.parentNode.insertBefore(top, overlay); // 가이드 팝업보다 뒤에 오도록
  top.addEventListener('click', function () { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
  var toggleTop = function () { top.classList.toggle('on', scrollY > innerHeight * 0.8); };
  addEventListener('scroll', toggleTop, { passive: true });
  toggleTop();
})();
