(function () {
  'use strict';

  var mqMobile = window.matchMedia('(max-width: 991px)');

  // ---------- 移动端导航：汉堡按钮 ----------
  var toggle = document.querySelector('.ref-nav-toggle');
  var nav = document.querySelector('.ref-nav');

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('.ref-nav-item.is-open').forEach(function (item) {
      item.classList.remove('is-open');
      var link = item.querySelector('.ref-has-dropdown');
      if (link) link.setAttribute('aria-expanded', 'false');
    });
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.querySelectorAll('a:not(.ref-has-dropdown)').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });
  }

  // ---------- 产品子菜单：桌面 hover，移动/触屏点击展开 ----------
  document.querySelectorAll('.ref-has-dropdown').forEach(function (link) {
    var item = link.closest('.ref-nav-item');
    if (!item) return;

    link.addEventListener('click', function (e) {
      if (mqMobile.matches) {
        e.preventDefault();
        var willOpen = !item.classList.contains('is-open');
        document.querySelectorAll('.ref-nav-item.is-open').forEach(function (other) {
          other.classList.remove('is-open');
          var otherLink = other.querySelector('.ref-has-dropdown');
          if (otherLink) otherLink.setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle('is-open', willOpen);
        link.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      }
    });
  });

  // 点击页面其它区域 / ESC 关闭菜单
  document.addEventListener('click', function (e) {
    if (!nav || !nav.classList.contains('is-open')) return;
    if (nav.contains(e.target) || (toggle && toggle.contains(e.target))) return;
    closeNav();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  function onViewportChange() {
    if (!mqMobile.matches) closeNav();
  }
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onViewportChange);
  else if (mqMobile.addListener) mqMobile.addListener(onViewportChange);

  // ---------- 语言切换：国旗图标下拉菜单（原生 details，无 JS 也可展开） ----------
  var langSwitch = document.querySelector('[data-lang-switch]');
  if (langSwitch) {
    var langMenu = langSwitch.querySelector('.ref-lang-menu');
    function setLangOpen(open) { langSwitch.open = !!open; }
    document.addEventListener('click', function (e) {
      if (!langSwitch.contains(e.target)) setLangOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setLangOpen(false);
    });
    langMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setLangOpen(false);
        closeNav();
      });
    });
  }

  // ---------- 首页轮播 ----------
  var slides = Array.prototype.slice.call(document.querySelectorAll('.ref-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.ref-slide-indicators button'));
  var hero = document.querySelector('.ref-hero');

  if (slides.length) {
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) { slide.classList.toggle('is-active', i === current); });
      dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === current); });
    }
    function start() {
      stop();
      if (slides.length < 2) return;
      timer = window.setInterval(function () { show(current + 1); }, 6000);
    }
    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(parseInt(dot.getAttribute('data-slide'), 10));
        start();
      });
    });

    var prev = document.querySelector('.ref-slide-prev');
    var next = document.querySelector('.ref-slide-next');
    if (prev) prev.addEventListener('click', function () { show(current - 1); start(); });
    if (next) next.addEventListener('click', function () { show(current + 1); start(); });

    if (hero) {
      hero.addEventListener('mouseenter', stop);
      hero.addEventListener('mouseleave', start);

      // 触屏左右滑动切换
      var startX = 0, startY = 0, deltaX = 0, deltaY = 0;
      hero.addEventListener('touchstart', function (e) {
        var t = e.changedTouches[0];
        startX = t.clientX;
        startY = t.clientY;
        stop();
      }, { passive: true });
      hero.addEventListener('touchmove', function (e) {
        var t = e.changedTouches[0];
        deltaX = t.clientX - startX;
        deltaY = t.clientY - startY;
      }, { passive: true });
      hero.addEventListener('touchend', function () {
        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
          show(deltaX < 0 ? current + 1 : current - 1);
        }
        deltaX = 0; deltaY = 0;
        start();
      }, { passive: true });
    }

    // 页面切到后台时暂停，回来再继续，省电省资源
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    // 尊重系统「减少动态效果」偏好
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stop();
    else start();
  }

  // ---------- 站内搜索：按标题/摘要过滤 ----------
  var searchInput = document.getElementById('ref-search-input');
  var searchResults = document.getElementById('ref-search-results');
  if (searchInput && searchResults) {
    var items = Array.prototype.slice.call(searchResults.querySelectorAll('[data-search-item]'));
    var filter = function () {
      var q = searchInput.value.trim().toLowerCase();
      items.forEach(function (item) {
        var text = (item.getAttribute('data-search-item') || '').toLowerCase();
        item.style.display = !q || text.indexOf(q) !== -1 ? '' : 'none';
      });
    };
    searchInput.addEventListener('input', filter);
  }

  // ---------- 搅拌机产品详情：图片轮播 ----------
  document.querySelectorAll('[data-mixer-gallery]').forEach(function (gallery) {
    var mains = Array.prototype.slice.call(gallery.querySelectorAll('[data-mixer-main]'));
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('[data-mixer-thumb]'));
    if (!mains.length) return;
    var idx = 0;
    function show(i) {
      idx = (i + mains.length) % mains.length;
      mains.forEach(function (m, n) {
        m.classList.toggle('is-active', n === idx);
        if (m.tagName === 'VIDEO' && n !== idx) { try { m.pause(); } catch (e) {} }
      });
      thumbs.forEach(function (t, n) { t.classList.toggle('is-active', n === idx); });
    }
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { show(parseInt(t.getAttribute('data-mixer-thumb'), 10)); });
    });
    var prev = gallery.querySelector('[data-mixer-prev]');
    var next = gallery.querySelector('[data-mixer-next]');
    if (prev) prev.addEventListener('click', function () { show(idx - 1); });
    if (next) next.addEventListener('click', function () { show(idx + 1); });
  });

  // ---------- 搅拌机/设备详情：标签栏锚点跳转 + 选中态（按 panel 独立） ----------
  document.querySelectorAll('.ref-mxd-tabs').forEach(function (tabsNav) {
    var tabs = Array.prototype.slice.call(tabsNav.querySelectorAll('.ref-mxd-tab'));
    // 只处理带锚点的标签，"更多产品"跳转链接不参与选中态
    var anchorTabs = tabs.filter(function (t) { return (t.getAttribute('href') || '').indexOf('#') === 0; });
    anchorTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        anchorTabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
      });
    });
    if (anchorTabs.length) anchorTabs[0].classList.add('is-active');
    var mxdHash = window.location.hash;
    if (mxdHash) {
      var matched = tabsNav.querySelector('[href="' + mxdHash + '"]');
      if (matched) {
        anchorTabs.forEach(function (t) { t.classList.remove('is-active'); });
        matched.classList.add('is-active');
      }
    }
  });

  // ---------- 产品目录：左右分类切换 ----------
  var catLinks = Array.prototype.slice.call(document.querySelectorAll('.ref-cat-link'));
  var catPanels = Array.prototype.slice.call(document.querySelectorAll('.ref-cat-panel'));
  function activateCat(id) {
    catLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('data-cat') === id); });
    catPanels.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-panel') === id); });
  }
  catLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      activateCat(link.getAttribute('data-cat'));
    });
  });
  if (catLinks.length) {
    var catHash = window.location.hash.replace('#cat-', '');
    if (catHash && catPanels.some(function (p) { return p.getAttribute('data-panel') === catHash; })) activateCat(catHash);
    window.addEventListener('hashchange', function () {
      var h = window.location.hash.replace('#cat-', '');
      if (h && catPanels.some(function (p) { return p.getAttribute('data-panel') === h; })) activateCat(h);
    });
  }

  // ---------- 配件图库：分类切换 ----------
  var partsTabs = Array.prototype.slice.call(document.querySelectorAll('.ref-parts-tab'));
  var partsPanels = Array.prototype.slice.call(document.querySelectorAll('.ref-parts-panel'));
  if (partsTabs.length && partsPanels.length) {
    partsTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var group = tab.getAttribute('data-group');
        partsTabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        partsPanels.forEach(function (panel) {
          var active = panel.getAttribute('data-panel') === group;
          panel.classList.toggle('is-active', active);
          panel.hidden = !active;
        });
      });
    });
  }

  // ---------- GMT 托板质量检测视频：缩略图切换 ----------
  var gmtGalleries = Array.prototype.slice.call(document.querySelectorAll('[data-gmt-video-gallery]'));
  gmtGalleries.forEach(function (gallery) {
    var videos = Array.prototype.slice.call(gallery.querySelectorAll('[data-gmt-video]'));
    var thumbs = Array.prototype.slice.call(gallery.querySelectorAll('[data-gmt-thumb]'));
    var caption = gallery.querySelector('[data-gmt-video-caption]');
    function activate(idx) {
      videos.forEach(function (v) {
        var active = v.getAttribute('data-gmt-video') === idx;
        v.classList.toggle('is-active', active);
        if (!active) { try { v.pause(); } catch (e) {} }
      });
      thumbs.forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-gmt-thumb') === idx); });
      if (caption) {
        var activeThumb = thumbs.filter(function (t) { return t.getAttribute('data-gmt-thumb') === idx; })[0];
        if (activeThumb) caption.textContent = activeThumb.getAttribute('data-title') || '';
      }
    }
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { activate(t.getAttribute('data-gmt-thumb')); });
    });
  });
})();
