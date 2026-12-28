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
})();
