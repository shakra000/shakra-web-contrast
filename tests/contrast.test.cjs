const assert = require("node:assert/strict");
const C = require("../docs/contrast.js");

let pass = 0;
function t(name, fn) {
  fn();
  pass++;
  console.log("ok  " + name);
}

t("parses a six digit hex with and without #", () => {
  assert.deepEqual(C.parseHex("#ff2f4d"), { r: 255, g: 47, b: 77 });
  assert.deepEqual(C.parseHex("ff2f4d"), { r: 255, g: 47, b: 77 });
  assert.deepEqual(C.parseHex("  #FF2F4D "), { r: 255, g: 47, b: 77 });
});

t("expands three digit hex", () => {
  assert.deepEqual(C.parseHex("#fff"), { r: 255, g: 255, b: 255 });
  assert.deepEqual(C.parseHex("f00"), { r: 255, g: 0, b: 0 });
  assert.deepEqual(C.parseHex("abc"), { r: 170, g: 187, b: 204 });
});

t("rejects anything that is not a hex colour", () => {
  ["", "#", "abcd", "#12345", "#gggggg", "rgb(1,2,3)", "red", null, undefined, 12].forEach((bad) => {
    assert.equal(C.parseHex(bad), null, "should reject " + String(bad));
  });
});

t("black on white is 21:1", () => {
  assert.equal(C.round2(C.ratio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })), 21);
});

t("a colour on itself is 1:1", () => {
  assert.equal(C.round2(C.ratio({ r: 18, g: 52, b: 86 }, { r: 18, g: 52, b: 86 })), 1);
});

t("the order of the two colours does not matter", () => {
  const a = C.ratio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 });
  const b = C.ratio({ r: 255, g: 255, b: 255 }, { r: 0, g: 0, b: 0 });
  assert.equal(C.round2(a), C.round2(b));
});

t("#767676 on white passes AA text", () => {
  const r = C.check("#767676", "#ffffff");
  assert.equal(r.ok, true);
  assert.equal(r.ratio, 4.54);
  assert.equal(r.verdicts.aaText, true);
});

t("#777777 on white fails AA text but passes AA large", () => {
  const r = C.check("#777777", "#ffffff");
  assert.equal(r.ratio, 4.48);
  assert.equal(r.verdicts.aaText, false);
  assert.equal(r.verdicts.aaLarge, true);
  assert.equal(r.verdicts.aaaText, false);
  assert.equal(r.verdicts.ui, true);
});

t("verdicts follow the WCAG thresholds", () => {
  assert.deepEqual(C.verdicts(7), { aaText: true, aaLarge: true, aaaText: true, aaaLarge: true, ui: true });
  assert.deepEqual(C.verdicts(4.5), { aaText: true, aaLarge: true, aaaText: false, aaaLarge: true, ui: true });
  assert.deepEqual(C.verdicts(2.9), { aaText: false, aaLarge: false, aaaText: false, aaaLarge: false, ui: false });
});

t("check reports which field was wrong", () => {
  assert.deepEqual(C.check("nope", "#fff"), { ok: false, error: "text" });
  assert.deepEqual(C.check("#fff", "nope"), { ok: false, error: "background" });
});

t("check normalises short hex", () => {
  const r = C.check("#000", "#fff");
  assert.equal(r.text, "#000000");
  assert.equal(r.background, "#ffffff");
  assert.equal(r.ratio, 21);
});

t("fix leaves a pairing that already passes alone", () => {
  const f = C.fix(C.parseHex("#000000"), C.parseHex("#ffffff"), 4.5);
  assert.equal(f.changed, false);
  assert.equal(f.color, "#000000");
});

t("fix darkens text on a light background until AA passes", () => {
  const bg = C.parseHex("#ffffff");
  const f = C.fix(C.parseHex("#777777"), bg, 4.5);
  assert.equal(f.changed, true);
  assert.ok(C.ratio(C.parseHex(f.color), bg) >= 4.5, f.color + " should pass");
});

t("fix lightens text on a dark background until AA passes", () => {
  const bg = C.parseHex("#05070b");
  const f = C.fix(C.parseHex("#333333"), bg, 4.5);
  assert.equal(f.changed, true);
  assert.ok(C.luminance(C.parseHex(f.color)) > C.luminance(C.parseHex("#333333")));
  assert.ok(C.ratio(C.parseHex(f.color), bg) >= 4.5, f.color + " should pass");
});

t("fix never returns a colour that only passes before rounding", () => {
  const bg = C.parseHex("#ffffff");
  ["#7a7a7a", "#808080", "#8b8b8b", "#9a9a9a"].forEach((start) => {
    const f = C.fix(C.parseHex(start), bg, 4.5);
    assert.ok(C.ratio(C.parseHex(f.color), bg) >= 4.5, start + " -> " + f.color);
  });
});

t("fix says when nothing can pass, on a mid grey background", () => {
  const f = C.fix(C.parseHex("#808080"), C.parseHex("#808080"), 7);
  assert.equal(f.impossible, true);
  assert.equal(f.changed, false);
});

t("toHex pads short channels", () => {
  assert.equal(C.toHex({ r: 0, g: 0, b: 0 }), "#000000");
  assert.equal(C.toHex({ r: 5, g: 10, b: 255 }), "#050aff");
});

t("luminance of white is 1 and of black is 0", () => {
  assert.equal(C.luminance({ r: 255, g: 255, b: 255 }), 1);
  assert.equal(C.luminance({ r: 0, g: 0, b: 0 }), 0);
});

t("the Shakra palette passes AA for body text", () => {
  const r = C.check("#dce7f5", "#05070b");
  assert.equal(r.ok, true);
  assert.ok(r.ratio >= 7, "body text should reach AAA, got " + r.ratio);
  assert.equal(r.verdicts.aaaText, true);
});

console.log("\n" + pass + " checks passed");
