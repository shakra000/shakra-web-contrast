(function () {
  "use strict";

  var C = window.Contrast;
  var textField = document.getElementById("text");
  var bgField = document.getElementById("bg");
  var textPick = document.getElementById("text-pick");
  var bgPick = document.getElementById("bg-pick");
  var statusEl = document.getElementById("status");
  var ratioEl = document.getElementById("ratio");
  var summaryEl = document.getElementById("summary");
  var rowsEl = document.getElementById("verdicts");
  var previewEl = document.getElementById("preview");
  var fixBox = document.getElementById("fix");
  var fixSw = document.getElementById("fix-sw");
  var fixText = document.getElementById("fix-text");
  var fixUse = document.getElementById("fix-use");
  var suggestion = null;

  var LEVELS = [
    { key: "aaText", label: "AA · body text", need: 4.5, hint: "paragraphs, labels, anything read" },
    { key: "aaLarge", label: "AA · large text", need: 3, hint: "24px, or 19px bold" },
    { key: "aaaText", label: "AAA · body text", need: 7, hint: "the stricter level" },
    { key: "aaaLarge", label: "AAA · large text", need: 4.5, hint: "headings at the strict level" },
    { key: "ui", label: "Icons and borders", need: 3, hint: "anything that carries meaning" }
  ];

  function setPair(text, bg) {
    textField.value = text;
    bgField.value = bg;
    render();
  }

  function syncPicker(field, picker) {
    var rgb = C.parseHex(field.value);
    if (rgb) picker.value = C.toHex(rgb);
  }

  function render() {
    var res = C.check(textField.value, bgField.value);
    if (!res.ok) {
      statusEl.textContent = res.error === "text"
        ? "The text colour is not a hex colour. Try #777777 or #fff."
        : "The background colour is not a hex colour. Try #ffffff or #fff.";
      ratioEl.textContent = "—";
      ratioEl.className = "num";
      summaryEl.textContent = "";
      rowsEl.innerHTML = "";
      fixBox.hidden = true;
      return;
    }
    statusEl.textContent = "";
    ratioEl.textContent = res.ratio.toFixed(2);
    ratioEl.className = "num " + (res.verdicts.aaText ? "pass" : "fail");
    summaryEl.textContent = res.verdicts.aaaText
      ? "Passes AAA for body text."
      : res.verdicts.aaText
        ? "Passes AA for body text."
        : "Fails AA for body text.";

    rowsEl.innerHTML = "";
    LEVELS.forEach(function (level) {
      var ok = res.verdicts[level.key];
      var row = document.createElement("div");
      row.className = "vrow";
      row.setAttribute("role", "row");
      var label = document.createElement("span");
      label.className = "vlabel";
      label.textContent = level.label;
      var small = document.createElement("small");
      small.textContent = level.hint;
      label.appendChild(small);
      var need = document.createElement("span");
      need.className = "vneed";
      need.textContent = level.need + ":1";
      var tag = document.createElement("span");
      tag.className = "vtag " + (ok ? "yes" : "no");
      tag.textContent = ok ? "PASS" : "FAIL";
      row.appendChild(label);
      row.appendChild(need);
      row.appendChild(tag);
      rowsEl.appendChild(row);
    });

    previewEl.style.color = res.text;
    previewEl.style.background = res.background;
    previewEl.style.borderColor = res.background === "#ffffff" ? "#d8dee8" : res.background;

    if (res.verdicts.aaText) {
      suggestion = null;
      fixBox.hidden = true;
      return;
    }
    var fix = C.fix(C.parseHex(res.text), C.parseHex(res.background), 4.5);
    if (fix.impossible || !fix.changed) {
      suggestion = null;
      fixBox.hidden = false;
      fixSw.style.background = res.background;
      fixText.textContent = "No text colour can reach 4.5:1 on this background. Move the background towards white or black first.";
      fixUse.hidden = true;
      return;
    }
    suggestion = fix.color;
    fixBox.hidden = false;
    fixUse.hidden = false;
    fixSw.style.background = fix.color;
    fixText.innerHTML = "Closest fix: <code>" + fix.color + "</code> reaches " + fix.ratio.toFixed(2) + ":1 on this background.";
  }

  [textField, bgField].forEach(function (field) {
    field.addEventListener("input", function () {
      syncPicker(field, field === textField ? textPick : bgPick);
      render();
    });
  });

  textPick.addEventListener("input", function () {
    textField.value = textPick.value;
    render();
  });
  bgPick.addEventListener("input", function () {
    bgField.value = bgPick.value;
    render();
  });

  document.getElementById("swap").addEventListener("click", function () {
    var t = textField.value;
    setPair(bgField.value, t);
  });

  document.getElementById("sample").addEventListener("click", function () {
    setPair("#7f8ea6", "#05070b");
  });

  document.getElementById("reset").addEventListener("click", function () {
    setPair("#777777", "#ffffff");
  });

  fixUse.addEventListener("click", function () {
    if (suggestion) setPair(suggestion, bgField.value);
  });

  render();
})();
