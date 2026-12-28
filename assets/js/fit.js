/* 1920px 기준 디자인을 화면 너비에 맞춰 같은 비율로 확대·축소 */
(function () {
  var DESIGN_WIDTH = 1920;
  var root = document.documentElement;
  function fit() {
    root.style.setProperty('--fit', (root.clientWidth / DESIGN_WIDTH).toFixed(5));
  }
  fit(); // 첫 화면이 그려지기 전에 적용
  document.addEventListener('DOMContentLoaded', fit);
  window.addEventListener('load', fit);
  window.addEventListener('resize', fit);
})();
