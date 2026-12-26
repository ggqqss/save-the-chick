/* 救救小鸡 · 界面语言（zh / en / ja / ko / ru）
   文案字典由 window.__DSH_I18N_DATA__ 提供；中文是源语言，不替换 DOM。 */
(function () {
  'use strict';
  var KEY = 'std_savetheduck_lang_v1';
  var LANGS = ['zh', 'en', 'ja', 'ko', 'ru'];
  var HTML_LANG = { zh: 'zh-CN', en: 'en', ja: 'ja', ko: 'ko', ru: 'ru' };
  var NAMES = { zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어', ru: 'Русский' };
  var lang = 'zh';
  try { lang = localStorage.getItem(KEY) || 'zh'; } catch (e) {}
  if (LANGS.indexOf(lang) < 0) lang = 'zh';
  window.DSHI18N = {
    current: function () { return lang; },
    names: NAMES,
    set: function (next) {
      if (LANGS.indexOf(next) < 0) return;
      try { localStorage.setItem(KEY, next); } catch (e) {}
      location.reload();
    }
  };

  function bindSelector() {
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'langSelect') window.DSHI18N.set(e.target.value);
    });
  }
  if (lang === 'zh') { bindSelector(); return; }

  var dict = (window.__DSH_I18N_DATA__ || {})[lang] || {};
  document.documentElement.lang = HTML_LANG[lang] || lang;
  var HAN = /[\u3400-\u9fff\uf900-\ufaff]/;
  var EXACT = Object.create(null);
  var TEMPLATES = [];
  var PLAIN = [];
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  Object.keys(dict).forEach(function (src) {
    var val = dict[src];
    if (!val || src === val) return;
    EXACT[norm(src)] = val;
    if (src.indexOf('${') >= 0) {
      var names = [];
      var pat = src.replace(/\$\{([^}]+)\}/g, function (_, n) {
        names.push(n.trim());
        return '\u0001';
      });
      if (names.length) {
        TEMPLATES.push({
          re: new RegExp('^' + esc(pat).replace(/\u0001/g, '(.+?)') + '$'),
          names: names,
          out: val
        });
      }
    } else if (norm(src).length >= 2) {
      PLAIN.push([norm(src), val]);
    }
  });
  PLAIN.sort(function (a, b) { return b[0].length - a[0].length; });
  var PLAIN_RE = PLAIN.length ? new RegExp(PLAIN.map(function (p) { return esc(p[0]); }).join('|'), 'g') : null;
  var PLAIN_MAP = Object.create(null);
  PLAIN.forEach(function (p) { PLAIN_MAP[p[0]] = p[1]; });

  function translateString(text) {
    if (!text || !HAN.test(text)) return text;
    var lead = (text.match(/^\s*/) || [''])[0];
    var tail = (text.match(/\s*$/) || [''])[0];
    var mid = text.slice(lead.length, text.length - tail.length);
    var key = norm(mid);
    if (EXACT[key]) return lead + EXACT[key] + tail;
    for (var i = 0; i < TEMPLATES.length; i++) {
      var t = TEMPLATES[i];
      var m = mid.match(t.re);
      if (!m) continue;
      var out = t.out;
      for (var j = 1; j < m.length; j++) {
        var name = t.names[j - 1];
        out = out.split('${' + name + '}').join(m[j]);
        out = out.split('$' + j).join(m[j]);
      }
      return lead + out + tail;
    }
    if (PLAIN_RE) {
      var replaced = mid.replace(PLAIN_RE, function (hit) { return PLAIN_MAP[hit] || hit; });
      if (replaced !== mid) return lead + replaced + tail;
    }
    return text;
  }

  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  function translateElementAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.id === 'langSelect') return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute && el.getAttribute(a);
      if (v && HAN.test(v)) {
        var nv = translateString(v);
        if (nv !== v) el.setAttribute(a, nv);
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      var nv = translateString(root.nodeValue);
      if (nv !== root.nodeValue) root.nodeValue = nv;
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) translateElementAttrs(root);
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
  }

  var pending = false;
  var observer = new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'childList') {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 3 || n.nodeType === 1 || n.nodeType === 11) walk(n);
        });
      } else if (m.type === 'characterData') {
        var nv = translateString(m.target.nodeValue);
        if (nv !== m.target.nodeValue) m.target.nodeValue = nv;
      } else if (m.type === 'attributes') {
        translateElementAttrs(m.target);
      }
    });
  });

  function start() {
    document.documentElement.lang = HTML_LANG[lang] || lang;
    var dt = translateString(document.title);
    if (dt !== document.title) document.title = dt;
    walk(document.body);
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS
    });
    bindSelector();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
