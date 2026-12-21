(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Contrast = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function parseHex(input) {
    if (typeof input !== "string") return null;
    var s = input.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
    return {
      r: parseInt(s.slice(0, 2), 16),
      g: parseInt(s.slice(2, 4), 16),
      b: parseInt(s.slice(4, 6), 16)
    };
  }

  function clamp(n) {
    return Math.max(0, Math.min(255, Math.round(n)));
  }

  function toHex(rgb) {
    var part = function (n) {
      var v = clamp(n).toString(16);
      return v.length === 1 ? "0" + v : v;
    };
    return "#" + part(rgb.r) + part(rgb.g) + part(rgb.b);
  }

  function channel(v) {
    var s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }

  function luminance(rgb) {
    return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
  }

  function ratio(a, b) {
    var la = luminance(a);
    var lb = luminance(b);
    var hi = Math.max(la, lb);
    var lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function verdicts(r) {
    return {
      aaText: r >= 4.5,
      aaLarge: r >= 3,
      aaaText: r >= 7,
      aaaLarge: r >= 4.5,
      ui: r >= 3
    };
  }

  function mix(from, to, t) {
    return {
      r: from.r + (to.r - from.r) * t,
      g: from.g + (to.g - from.g) * t,
      b: from.b + (to.b - from.b) * t
    };
  }

  function toward(fg, bg, target, extreme) {
    if (ratio(extreme, bg) < target) return null;
    var lo = 0;
    var hi = 1;
    var mid;
    var c;
    for (var i = 0; i < 24; i++) {
      mid = (lo + hi) / 2;
      c = mix(fg, extreme, mid);
      if (ratio(c, bg) >= target) hi = mid;
      else lo = mid;
    }
    var t = hi;
    for (var k = 0; k < 80; k++) {
      c = mix(fg, extreme, Math.min(1, t));
      var rounded = { r: Math.round(c.r), g: Math.round(c.g), b: Math.round(c.b) };
      if (ratio(rounded, bg) >= target) return { color: rounded, mix: t };
      t += 0.01;
    }
    return null;
  }

  function fix(fg, bg, target) {
    target = target || 4.5;
    var now = ratio(fg, bg);
    if (now >= target) return { changed: false, impossible: false, color: toHex(fg), ratio: round2(now) };
    var black = { r: 0, g: 0, b: 0 };
    var white = { r: 255, g: 255, b: 255 };
    var darker = toward(fg, bg, target, black);
    var lighter = toward(fg, bg, target, white);
    var pick = null;
    if (darker && lighter) pick = darker.mix <= lighter.mix ? darker : lighter;
    else pick = darker || lighter;
    if (!pick) return { changed: false, impossible: true, color: toHex(fg), ratio: round2(now) };
    return {
      changed: true,
      impossible: false,
      color: toHex(pick.color),
      ratio: round2(ratio(pick.color, bg))
    };
  }

  function check(fgInput, bgInput) {
    var fg = parseHex(fgInput);
    var bg = parseHex(bgInput);
    if (!fg || !bg) return { ok: false, error: !fg ? "text" : "background" };
    var r = ratio(fg, bg);
    return {
      ok: true,
      text: toHex(fg),
      background: toHex(bg),
      ratio: round2(r),
      verdicts: verdicts(r)
    };
  }

  return {
    parseHex: parseHex,
    toHex: toHex,
    luminance: luminance,
    ratio: ratio,
    verdicts: verdicts,
    fix: fix,
    check: check,
    round2: round2
  };
});
