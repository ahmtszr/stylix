// Form Oluşturucu — araç paleti, canlı önizleme ve özellik paneli.
// Stylix JS'i (stylix.js) yalnızca tema ve modal/toast davranışını
// yönetir; form şeması, doğrulama ve dışa aktarma bu dosyadadır.
// Telefon ve TC Kimlik No alanları otomatik biçimlenir ve doğrulanır.

(function () {
  "use strict";

  var STORAGE_KEY = "stylix-form-builder-v1";
  var counter = 0;

  function uid() {
    counter += 1;
    return "f" + Date.now().toString(36) + "-" + counter;
  }

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return String(text || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/[^a-z0-9çğışöü]+/gi, "-")
      .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
      .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ü/g, "u")
      .replace(/^-+|-+$/g, "") || "alan";
  }

  var TEXT_LIKE = ["text", "email", "tel", "tckno", "number", "date", "password", "textarea"];

  var FIELD_TYPES = {
    text: { label: "Metin Kutusu", placeholder: "Metin yaz…" },
    textarea: { label: "Uzun Metin", placeholder: "Mesajını yaz…" },
    email: { label: "E-posta", placeholder: "ornek@eposta.com" },
    tel: { label: "Telefon", placeholder: "0(5__) ___ __ __" },
    tckno: { label: "TC Kimlik No", placeholder: "11 haneli kimlik no" },
    number: { label: "Sayı", placeholder: "0" },
    date: { label: "Tarih", placeholder: "" },
    password: { label: "Şifre", placeholder: "Şifren" },
    select: { label: "Açılır Liste", options: ["Seçenek 1", "Seçenek 2", "Seçenek 3"] },
    radio: { label: "Radyo Butonlar", options: ["Seçenek 1", "Seçenek 2"] },
    checkbox: { label: "Onay Kutusu" },
    checkboxGroup: { label: "Çoklu Seçim", options: ["Seçenek 1", "Seçenek 2", "Seçenek 3"] },
    range: { label: "Kaydırıcı", min: 0, max: 100, step: 1, defaultValue: "50" },
    file: { label: "Dosya" },
    heading: { label: "Başlık" },
    paragraph: { label: "Açıklama Metni" },
    divider: { label: "Ayraç" }
  };

  function makeField(type) {
    var meta = FIELD_TYPES[type];
    var field = {
      id: uid(),
      type: type,
      label: meta.label,
      placeholder: meta.placeholder || "",
      help: "",
      required: type === "heading" || type === "paragraph" || type === "divider" ? false : type === "text" || type === "email",
      name: "",
      defaultValue: type === "checkbox" ? false : (meta.defaultValue || ""),
      size: "",
      floating: false,
      min: meta.min != null ? String(meta.min) : "",
      max: meta.max != null ? String(meta.max) : "",
      step: meta.step != null ? String(meta.step) : "",
      options: meta.options ? meta.options.slice() : []
    };
    return field;
  }

  function fieldName(field) {
    return field.name || slugify(field.label);
  }

  var PRESETS = {
    iletisim: {
      title: "İletişim Formu",
      description: "Bize mesaj gönder, en kısa sürede dönelim.",
      fields: [
        { type: "heading", label: "İletişim Formu" },
        { type: "text", label: "Ad Soyad", required: true, placeholder: "Adını yaz" },
        { type: "email", label: "E-posta", required: true },
        { type: "tel", label: "Telefon" },
        { type: "textarea", label: "Mesaj", required: true, help: "En az bir cümle yaz." },
        { type: "checkbox", label: "Bültene katılmak istiyorum" }
      ]
    },
    kayit: {
      title: "Kayıt Formu",
      description: "Hesabını oluşturmak için bilgilerini gir.",
      fields: [
        { type: "heading", label: "Kayıt Ol" },
        { type: "text", label: "Ad Soyad", required: true, placeholder: "Adını yaz" },
        { type: "email", label: "E-posta", required: true },
        { type: "tckno", label: "TC Kimlik No", required: true },
        { type: "tel", label: "Telefon", required: true },
        { type: "date", label: "Doğum Tarihi" },
        { type: "password", label: "Şifre", required: true },
        { type: "select", label: "Şehir", required: true, options: ["İstanbul", "Ankara", "İzmir", "Bursa", "Diğer"] },
        { type: "checkbox", label: "Kullanım koşullarını kabul ediyorum", required: true }
      ]
    },
    anket: {
      title: "Haftalık Anket",
      description: "Görüşlerin bize yardımcı olur.",
      fields: [
        { type: "heading", label: "Anket" },
        { type: "radio", label: "En sevdiğin kategori", required: true, options: ["Roman", "Şiir", "Çocuk", "Bilim"] },
        { type: "range", label: "Memnuniyet", min: "1", max: "10", step: "1", defaultValue: "7" },
        { type: "checkboxGroup", label: "Kullandığın araçlar", options: ["Metin kutusu", "Seçim listesi", "Kaydırıcı", "Dosya yükleme"] },
        { type: "textarea", label: "Yorum", placeholder: "Eklemek istediklerin…" },
        { type: "paragraph", label: "Teşekkürler! Gönderdiğin için minnettarız." }
      ]
    },
    bos: {
      title: "Yeni Form",
      description: "",
      fields: []
    }
  };

  var state = { title: "İletişim Formu", description: "", fields: [] };
  var selectedId = null;

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) { /* depolama kapalıysa form yine de çalışır */ }
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.fields)) return false;
      state = parsed;
      return true;
    } catch (error) {
      return false;
    }
  }

  function selectedField() {
    return state.fields.find(function (field) { return field.id === selectedId; }) || null;
  }

  function showToast(message) {
    var toast = $("#builderToast");
    if (!toast) return;
    $("#builderToastBody").textContent = message;
    if (window.Stylix && window.Stylix.showToast) window.Stylix.showToast(toast);
    else toast.classList.add("show");
  }

  // ---------- Biçimlendirme ve doğrulama ----------

  function formatTel(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (d.indexOf("90") === 0) d = d.slice(2);
    if (d.charAt(0) === "0") d = d.slice(1);
    d = d.slice(0, 10);
    if (!d) return "";
    var out = "0(" + d.slice(0, 3);
    if (d.length > 3) out += ") " + d.slice(3, 6);
    if (d.length > 6) out += " " + d.slice(6, 8);
    if (d.length > 8) out += " " + d.slice(8, 10);
    return out;
  }

  function validateTCKNO(value) {
    var d = String(value || "").replace(/\D/g, "");
    if (d.length !== 11 || d.charAt(0) === "0") return false;
    var n = d.split("").map(Number);
    var odd = n[0] + n[2] + n[4] + n[6] + n[8];
    var even = n[1] + n[3] + n[5] + n[7];
    var d10 = (((odd * 7 - even) % 10) + 10) % 10;
    if (d10 !== n[9]) return false;
    var sum = 0;
    for (var i = 0; i < 10; i++) sum += n[i];
    return sum % 10 === n[10];
  }

  function controlAttributes(field) {
    var attrs = 'name="' + escapeHtml(fieldName(field)) + '"';
    if (field.required) attrs += " required";
    if (field.placeholder && !field.floating) attrs += ' placeholder="' + escapeHtml(field.placeholder) + '"';
    if (field.type === "number") {
      if (field.min !== "") attrs += ' min="' + escapeHtml(field.min) + '"';
      if (field.max !== "") attrs += ' max="' + escapeHtml(field.max) + '"';
      if (field.step !== "") attrs += ' step="' + escapeHtml(field.step) + '"';
    }
    if (field.defaultValue && typeof field.defaultValue === "string" && field.type !== "select" && field.type !== "radio" && field.type !== "range") {
      attrs += ' value="' + escapeHtml(field.defaultValue) + '"';
    }
    return attrs;
  }

  function renderControl(field) {
    var id = "field-" + field.id;
    var sizeClass = field.size ? " form-control-" + field.size : "";
    var attrs = controlAttributes(field);
    var inputType = field.type === "tckno" ? "text" : field.type;
    var extra = "";
    if (field.type === "tckno") extra = ' inputmode="numeric" maxlength="11" autocomplete="off"';
    if (field.type === "tel") extra = ' inputmode="tel" autocomplete="tel"';
    if (field.type === "email") extra = ' autocomplete="email"';
    if (field.type === "password") extra = ' autocomplete="new-password"';

    var control;
    if (field.type === "textarea") {
      control = '<textarea class="form-control' + sizeClass + '" id="' + id + '" ' + attrs + extra + ">" + escapeHtml(field.defaultValue) + "</textarea>";
    } else if (field.type === "select") {
      var options = ['<option value="">Seçiniz…</option>'].concat(field.options.map(function (option) {
        var selected = field.defaultValue === option ? ' selected' : "";
        return '<option value="' + escapeHtml(option) + '"' + selected + ">" + escapeHtml(option) + "</option>";
      })).join("");
      control = '<select class="form-select" id="' + id + '" ' + attrs + ">" + options + "</select>";
    } else if (field.type === "range") {
      control = '<input class="form-range" id="' + id + '" type="range" ' + attrs +
        ' min="' + escapeHtml(field.min || 0) + '" max="' + escapeHtml(field.max || 100) + '" step="' + escapeHtml(field.step || 1) +
        '" value="' + escapeHtml(field.defaultValue || field.min || 0) + '">' +
        '<div class="form-text range-value">Değer: <strong>' + escapeHtml(field.defaultValue || field.min || 0) + "</strong></div>";
    } else if (field.type === "file") {
      control = '<input class="form-control" id="' + id + '" type="file" name="' + escapeHtml(fieldName(field)) + '"' + (field.required ? " required" : "") + ">";
    } else {
      control = '<input class="form-control' + sizeClass + '" id="' + id + '" type="' + inputType + '" ' + attrs + extra + ">";
    }

    if (field.floating && TEXT_LIKE.indexOf(field.type) !== -1 && field.type !== "range" && field.type !== "date") {
      // Yüzer etiket: input önce, etiket sonra; placeholder boşluk olmalı.
      var withEmptyPlaceholder = control.replace(/placeholder="[^"]*"/, 'placeholder=" "');
      return '<div class="form-floating">' + withEmptyPlaceholder +
        '<label class="form-floating-label" for="' + id + '">' + escapeHtml(field.label) + "</label></div>";
    }

    return '<label class="form-label" for="' + id + '">' + escapeHtml(field.label) +
      (field.required ? ' <span aria-hidden="true">*</span>' : "") + "</label>" + control;
  }

  function renderChecks(field) {
    var html = "";
    if (field.type === "checkbox") {
      var id = "field-" + field.id;
      html = '<div class="form-check">' +
        '<input class="form-check-input" id="' + id + '" type="checkbox" name="' + escapeHtml(fieldName(field)) + '"' +
        (field.defaultValue === true ? " checked" : "") + (field.required ? " required" : "") + ">" +
        '<label class="form-check-label" for="' + id + '">' + escapeHtml(field.label) + (field.required ? ' <span aria-hidden="true">*</span>' : "") + "</label></div>";
    } else {
      html = '<p class="form-label">' + escapeHtml(field.label) + (field.required ? ' <span aria-hidden="true">*</span>' : "") + "</p>" +
        '<div class="builder-options d-flex flex-column gap-2">';
      field.options.forEach(function (option, index) {
        var id = "field-" + field.id + "-" + index;
        var checked = field.type === "radio" && field.defaultValue === option ? " checked" : "";
        html += '<div class="form-check">' +
          '<input class="form-check-input" id="' + id + '" type="' + field.type + '" name="' + escapeHtml(fieldName(field)) +
          '" value="' + escapeHtml(option) + '"' + checked + (field.required ? " required" : "") + ">" +
          '<label class="form-check-label" for="' + id + '">' + escapeHtml(option) + "</label></div>";
      });
      html += "</div>";
    }
    return html;
  }

  function renderField(field) {
    var inner = "";
    if (field.type === "heading") {
      inner = '<h3 class="mb-0">' + escapeHtml(field.label) + "</h3>";
    } else if (field.type === "paragraph") {
      inner = '<p class="text-muted mb-0">' + escapeHtml(field.label) + "</p>";
    } else if (field.type === "divider") {
      inner = "<hr>";
    } else if (field.type === "checkbox" || field.type === "radio" || field.type === "checkboxGroup") {
      inner = renderChecks(field);
    } else {
      inner = renderControl(field);
    }
    if (field.help && TEXT_LIKE.indexOf(field.type) !== -1 || field.help && field.type === "select") {
      inner += '<div class="form-text">' + escapeHtml(field.help) + "</div>";
    }
    if (field.type !== "heading" && field.type !== "paragraph" && field.type !== "divider" && field.type !== "range") {
      inner += '<div class="invalid-feedback" data-feedback></div>';
    }
    return '<div class="builder-field' + (field.id === selectedId ? " selected" : "") + '" data-field-id="' + field.id + '">' +
      '<div class="builder-tools" role="group" aria-label="Alan araçları">' +
        '<button class="btn btn-ghost-secondary btn-sm" type="button" data-move="-1" aria-label="Yukarı taşı">↑</button>' +
        '<button class="btn btn-ghost-secondary btn-sm" type="button" data-move="1" aria-label="Aşağı taşı">↓</button>' +
        '<button class="btn btn-ghost-danger btn-sm" type="button" data-delete aria-label="Alanı sil">Sil</button>' +
      "</div>" + inner + "</div>";
  }

  function updatePreviewHeader() {
    $("#previewTitle").textContent = state.title || "Yeni Form";
    $("#previewDescription").textContent = state.description || "";
  }

  // Yeniden çizimde önizlemeye yazılan değerlerin kaybolmaması için
  // önce alan bazında saklanır, çizimden sonra geri yüklenir.
  function snapshotPreviewValues() {
    var values = {};
    $all("#fieldList .builder-field").forEach(function (wrapper) {
      var id = wrapper.getAttribute("data-field-id");
      var radios = wrapper.querySelectorAll('input[type="radio"]');
      if (radios.length) {
        var checkedRadio = wrapper.querySelector('input[type="radio"]:checked');
        values[id] = { kind: "radio", value: checkedRadio ? checkedRadio.value : "" };
        return;
      }
      var checks = wrapper.querySelectorAll('input[type="checkbox"]');
      if (checks.length && wrapper.querySelector(".builder-options")) {
        values[id] = {
          kind: "checkboxGroup",
          values: Array.prototype.filter.call(checks, function (c) { return c.checked; }).map(function (c) { return c.value; })
        };
        return;
      }
      var single = wrapper.querySelector('input[type="checkbox"]');
      if (single) {
        values[id] = { kind: "checkbox", checked: single.checked };
        return;
      }
      var control = wrapper.querySelector(".form-control, .form-select, .form-range");
      if (control && control.type !== "file") values[id] = { kind: "value", value: control.value };
    });
    return values;
  }

  function restorePreviewValues(values) {
    $all("#fieldList .builder-field").forEach(function (wrapper) {
      var saved = values[wrapper.getAttribute("data-field-id")];
      if (!saved) return;
      if (saved.kind === "value") {
        var control = wrapper.querySelector(".form-control, .form-select, .form-range");
        if (control) {
          control.value = saved.value;
          if (control.type === "range") {
            var label = wrapper.querySelector(".range-value strong");
            if (label) label.textContent = saved.value;
          }
        }
      } else if (saved.kind === "checkbox") {
        var single = wrapper.querySelector('input[type="checkbox"]');
        if (single) single.checked = saved.checked;
      } else if (saved.kind === "radio") {
        if (saved.value) {
          wrapper.querySelectorAll('input[type="radio"]').forEach(function (radio) {
            radio.checked = radio.value === saved.value;
          });
        }
      } else if (saved.kind === "checkboxGroup") {
        wrapper.querySelectorAll('input[type="checkbox"]').forEach(function (box) {
          box.checked = saved.values.indexOf(box.value) !== -1;
        });
      }
    });
  }

  function renderPreview() {
    var savedValues = snapshotPreviewValues();
    updatePreviewHeader();
    $("#emptyState").classList.toggle("d-none", state.fields.length > 0);
    $("#fieldList").innerHTML = state.fields.map(renderField).join("");
    restorePreviewValues(savedValues);
  }

  // Seçim, önizlemeyi yeniden çizmeden yalnızca .selected sınıfıyla
  // işaretlenir. Aksi hâlde input'a tıklamak DOM'u yok eder: yazılan
  // değer ve odak kaybolur, radio/select değişikliği hiç uygulanmaz.
  function selectField(id) {
    if (selectedId === id) return;
    selectedId = id;
    $all("#fieldList .builder-field").forEach(function (el) {
      el.classList.toggle("selected", el.getAttribute("data-field-id") === id);
    });
    renderProps();
  }

  // ---------- Özellik paneli ----------

  function propField(label, id, inner) {
    return '<div><label class="form-label" for="' + id + '">' + label + "</label>" + inner + "</div>";
  }

  function renderProps() {
    var panel = $("#propsPanel");
    var field = selectedField();
    if (!field) {
      panel.innerHTML = '<p class="text-muted mb-0">Önizlemede bir alana tıkla; etiketi, zorunluluğu, ' +
        "seçeneklerini ve diğer özelliklerini buradan düzenleyebilirsin.</p>";
      return;
    }

    var html = '<p class="text-muted text-sm mb-4">' + escapeHtml(FIELD_TYPES[field.type].label) + " · " + escapeHtml(fieldName(field)) + "</p>";
    html += propField("Etiket", "props-label", '<input class="form-control" id="props-label" type="text" data-prop="label" value="' + escapeHtml(field.label) + '">');
    html += '<div class="mt-3">' + propField("İsim (name)", "props-name", '<input class="form-control" id="props-name" type="text" data-prop="name" value="' + escapeHtml(field.name) + '" placeholder="Boşsa etiketten üretilir">') + "</div>";
    if (TEXT_LIKE.indexOf(field.type) !== -1 || field.type === "select") {
      html += '<div class="mt-3">' + propField("Yer tutucu (placeholder)", "props-placeholder", '<input class="form-control" id="props-placeholder" type="text" data-prop="placeholder" value="' + escapeHtml(field.placeholder) + '">') + "</div>";
      html += '<div class="mt-3">' + propField("Yardım metni", "props-help", '<input class="form-control" id="props-help" type="text" data-prop="help" value="' + escapeHtml(field.help) + '">') + "</div>";
    }
    if (field.type !== "heading" && field.type !== "paragraph" && field.type !== "divider") {
      html += '<div class="form-check mt-3">' +
        '<input class="form-check-input" id="props-required" type="checkbox" data-prop="required"' + (field.required ? " checked" : "") + ">" +
        '<label class="form-check-label" for="props-required">Zorunlu alan</label></div>';
    }
    if (TEXT_LIKE.indexOf(field.type) !== -1 && field.type !== "date" && field.type !== "range") {
      html += '<div class="form-check mt-2">' +
        '<input class="form-check-input" id="props-floating" type="checkbox" data-prop="floating"' + (field.floating ? " checked" : "") + ">" +
        '<label class="form-check-label" for="props-floating">Yüzer etiket (floating)</label></div>';
      if (field.type !== "textarea") {
        html += '<div class="mt-3">' + propField("Boyut", "props-size",
          '<select class="form-select" id="props-size" data-prop="size">' +
          '<option value=""' + (field.size === "" ? " selected" : "") + ">Normal</option>" +
          '<option value="sm"' + (field.size === "sm" ? " selected" : "") + ">Küçük</option>" +
          '<option value="lg"' + (field.size === "lg" ? " selected" : "") + ">Büyük</option></select>") + "</div>";
      }
    }
    if (field.type === "number" || field.type === "range") {
      html += '<div class="row gap-3 mt-3"><div class="col-6">' + propField("Minimum", "props-min",
        '<input class="form-control" id="props-min" type="number" data-prop="min" value="' + escapeHtml(field.min) + '">') +
        '</div><div class="col-6">' + propField("Maksimum", "props-max",
        '<input class="form-control" id="props-max" type="number" data-prop="max" value="' + escapeHtml(field.max) + '">') + "</div></div>";
      if (field.type === "range") {
        html += '<div class="mt-3">' + propField("Adım (step)", "props-step",
          '<input class="form-control" id="props-step" type="number" data-prop="step" value="' + escapeHtml(field.step) + '">') + "</div>";
      }
    }
    if (field.type === "select" || field.type === "radio" || field.type === "checkboxGroup") {
      html += '<div class="mt-3">' + propField("Seçenekler (her satıra bir seçenek)", "props-options",
        '<textarea class="form-control" id="props-options" rows="4" data-prop="options">' + escapeHtml(field.options.join("\n")) + "</textarea>") + "</div>";
    }
    if (field.type === "checkbox") {
      html += '<div class="form-check mt-3">' +
        '<input class="form-check-input" id="props-default" type="checkbox" data-prop="defaultValue"' + (field.defaultValue === true ? " checked" : "") + ">" +
        '<label class="form-check-label" for="props-default">Varsayılan olarak işaretli</label></div>';
    } else if (TEXT_LIKE.indexOf(field.type) !== -1 || field.type === "select") {
      html += '<div class="mt-3">' + propField("Varsayılan değer", "props-default",
        '<input class="form-control" id="props-default" type="text" data-prop="defaultValue" value="' + escapeHtml(field.defaultValue || "") + '">') + "</div>";
    }
    panel.innerHTML = html;
  }

  // ---------- Doğrulama (önizleme) ----------

  function fieldWrapper(field) {
    return $("#fieldList").querySelector('[data-field-id="' + field.id + '"]');
  }

  function clearFieldError(field) {
    var wrapper = fieldWrapper(field);
    if (!wrapper) return;
    wrapper.querySelectorAll(".is-invalid").forEach(function (el) { el.classList.remove("is-invalid"); });
    var feedback = wrapper.querySelector("[data-feedback]");
    if (feedback) feedback.textContent = "";
  }

  function markFieldError(field, message) {
    var wrapper = fieldWrapper(field);
    if (!wrapper) return;
    clearFieldError(field);
    var target = null;
    if (field.type === "checkbox") target = wrapper.querySelector(".form-check");
    else if (field.type === "radio" || field.type === "checkboxGroup") target = wrapper.querySelector(".builder-options");
    else if (field.floating) target = wrapper.querySelector(".form-floating");
    else target = wrapper.querySelector(".form-control, .form-select");
    if (target) target.classList.add("is-invalid");
    var feedback = wrapper.querySelector("[data-feedback]");
    if (feedback) feedback.textContent = message;
  }

  function validateField(field) {
    var wrapper = fieldWrapper(field);
    if (!wrapper || field.type === "heading" || field.type === "paragraph" || field.type === "divider" || field.type === "range") return null;

    if (field.type === "checkbox") {
      var box = wrapper.querySelector('input[type="checkbox"]');
      if (field.required && !box.checked) return "Bu alan zorunludur.";
      return null;
    }
    if (field.type === "radio") {
      if (field.required && !wrapper.querySelector('input[type="radio"]:checked')) return "Bir seçenek işaretle.";
      return null;
    }
    if (field.type === "checkboxGroup") {
      if (field.required && !wrapper.querySelector('input[type="checkbox"]:checked')) return "En az bir seçenek işaretle.";
      return null;
    }
    if (field.type === "file") {
      var fileInput = wrapper.querySelector('input[type="file"]');
      if (field.required && !fileInput.files.length) return "Bir dosya seç.";
      return null;
    }

    var control = wrapper.querySelector(".form-control, .form-select");
    var value = (control.value || "").trim();
    if (field.required && !value) return "Bu alan zorunludur.";
    if (!value) return null;

    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Geçerli bir e-posta adresi gir.";
    if (field.type === "tel") {
      var digits = value.replace(/\D/g, "");
      if (digits.indexOf("90") === 0) digits = digits.slice(2);
      if (digits.charAt(0) === "0") digits = digits.slice(1);
      if (digits.length !== 10 || digits.charAt(0) !== "5") return "Geçerli bir telefon gir (05xx xxx xx xx).";
    }
    if (field.type === "tckno" && !validateTCKNO(value)) return "TC Kimlik No hatalı.";
    if (field.type === "number") {
      var num = parseFloat(value);
      if (isNaN(num)) return "Bir sayı gir.";
      if (field.min !== "" && num < parseFloat(field.min)) return "En az " + field.min + " olmalı.";
      if (field.max !== "" && num > parseFloat(field.max)) return "En fazla " + field.max + " olmalı.";
    }
    if (field.type === "password" && value.length < 6) return "Şifre en az 6 karakter olmalı.";
    return null;
  }

  function collectValues() {
    var values = [];
    state.fields.forEach(function (field) {
      if (field.type === "heading" || field.type === "paragraph" || field.type === "divider") return;
      var wrapper = fieldWrapper(field);
      if (!wrapper) return;
      var value;
      if (field.type === "checkbox") {
        value = wrapper.querySelector('input[type="checkbox"]').checked ? "Evet" : "Hayır";
      } else if (field.type === "radio") {
        var checked = wrapper.querySelector('input[type="radio"]:checked');
        value = checked ? checked.value : "";
      } else if (field.type === "checkboxGroup") {
        value = Array.prototype.map.call(wrapper.querySelectorAll('input[type="checkbox"]:checked'), function (el) { return el.value; }).join(", ");
      } else if (field.type === "file") {
        var fileInput = wrapper.querySelector('input[type="file"]');
        value = fileInput.files.length ? fileInput.files[0].name : "";
      } else if (field.type === "range") {
        value = wrapper.querySelector(".form-range").value;
      } else {
        value = wrapper.querySelector(".form-control, .form-select").value;
      }
      values.push({ label: field.label, value: value });
    });
    return values;
  }

  // ---------- Dışa aktarma ----------

  function exportHTML() {
    var lines = [
      "<!-- Stylix ile oluşturuldu. Kullanmak için dist/css/main.css gerekli. -->",
      '<form action="#" method="post">'
    ];
    if (state.title) lines.push("  <h2>" + escapeHtml(state.title) + "</h2>");
    if (state.description) lines.push('  <p class="text-muted">' + escapeHtml(state.description) + "</p>");

    state.fields.forEach(function (field, index) {
      var id = "f" + (index + 1);
      var name = escapeHtml(fieldName(field));
      var req = field.required ? " required" : "";
      if (field.type === "heading") {
        lines.push("  <h3>" + escapeHtml(field.label) + "</h3>");
      } else if (field.type === "paragraph") {
        lines.push('  <p class="text-muted">' + escapeHtml(field.label) + "</p>");
      } else if (field.type === "divider") {
        lines.push("  <hr>");
      } else if (field.type === "checkbox") {
        lines.push('  <div class="form-check">');
        lines.push('    <input class="form-check-input" id="' + id + '" type="checkbox" name="' + name + '"' + req + ">");
        lines.push('    <label class="form-check-label" for="' + id + '">' + escapeHtml(field.label) + "</label>");
        lines.push("  </div>");
      } else if (field.type === "radio" || field.type === "checkboxGroup") {
        lines.push('  <p class="form-label">' + escapeHtml(field.label) + "</p>");
        field.options.forEach(function (option, i) {
          lines.push('  <div class="form-check">');
          lines.push('    <input class="form-check-input" id="' + id + "-" + i + '" type="' + field.type + '" name="' + name + '" value="' + escapeHtml(option) + '"' + req + ">");
          lines.push('    <label class="form-check-label" for="' + id + "-" + i + '">' + escapeHtml(option) + "</label>");
          lines.push("  </div>");
        });
      } else if (field.type === "select") {
        lines.push('  <label class="form-label" for="' + id + '">' + escapeHtml(field.label) + "</label>");
        lines.push('  <select class="form-select" id="' + id + '" name="' + name + '"' + req + ">");
        lines.push('    <option value="">Seçiniz…</option>');
        field.options.forEach(function (option) {
          lines.push('    <option value="' + escapeHtml(option) + '">' + escapeHtml(option) + "</option>");
        });
        lines.push("  </select>");
      } else if (field.type === "textarea") {
        lines.push('  <label class="form-label" for="' + id + '">' + escapeHtml(field.label) + "</label>");
        lines.push('  <textarea class="form-control" id="' + id + '" name="' + name + '"' + req + ' placeholder="' + escapeHtml(field.placeholder) + '"></textarea>');
      } else if (field.type === "range") {
        lines.push('  <label class="form-label" for="' + id + '">' + escapeHtml(field.label) + "</label>");
        lines.push('  <input class="form-range" id="' + id + '" type="range" name="' + name + '" min="' + escapeHtml(field.min || 0) + '" max="' + escapeHtml(field.max || 100) + '" step="' + escapeHtml(field.step || 1) + '">');
      } else if (field.type === "file") {
        lines.push('  <label class="form-label" for="' + id + '">' + escapeHtml(field.label) + "</label>");
        lines.push('  <input class="form-control" id="' + id + '" type="file" name="' + name + '"' + req + ">");
      } else {
        var type = field.type === "tckno" ? "text" : field.type;
        var extra = field.type === "tckno" ? ' inputmode="numeric" maxlength="11"' : "";
        lines.push('  <label class="form-label" for="' + id + '">' + escapeHtml(field.label) + "</label>");
        lines.push('  <input class="form-control" id="' + id + '" type="' + type + '" name="' + name + '"' + req + extra + ' placeholder="' + escapeHtml(field.placeholder) + '">');
      }
      if (field.help && field.type !== "heading" && field.type !== "paragraph" && field.type !== "divider") {
        lines.push('  <div class="form-text">' + escapeHtml(field.help) + "</div>");
      }
    });

    lines.push('  <button class="btn btn-primary" type="submit">Gönder</button>');
    lines.push("</form>");
    return lines.join("\n");
  }

  function exportJSON() {
    var data = {
      title: state.title,
      description: state.description,
      fields: state.fields.map(function (field) {
        var copy = {};
        Object.keys(field).forEach(function (key) { if (key !== "id") copy[key] = field[key]; });
        return copy;
      })
    };
    return JSON.stringify(data, null, 2);
  }

  function copyText(text, message) {
    function done() { showToast(message); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (error) { /* panoya erişilemez */ }
    area.remove();
  }

  function loadPreset(key) {
    var preset = PRESETS[key];
    if (!preset) return;
    state = {
      title: preset.title,
      description: preset.description,
      fields: preset.fields.map(function (spec) {
        var field = makeField(spec.type);
        Object.assign(field, spec);
        field.id = uid();
        return field;
      })
    };
    selectedId = null;
    $("#formTitle").value = state.title;
    $("#formDescription").value = state.description;
    $("#previewSuccess").classList.add("d-none");
    renderPreview();
    renderProps();
    save();
    showToast(preset.title + " yüklendi.");
  }

  // ---------- Olaylar ----------

  document.addEventListener("click", function (event) {
    var addEl = event.target.closest("[data-add-field]");
    if (addEl) {
      var field = makeField(addEl.getAttribute("data-add-field"));
      state.fields.push(field);
      selectedId = field.id;
      renderPreview();
      renderProps();
      save();
      return;
    }

    var presetEl = event.target.closest("[data-preset]");
    if (presetEl) {
      loadPreset(presetEl.getAttribute("data-preset"));
      return;
    }

    var moveEl = event.target.closest("[data-move]");
    if (moveEl) {
      var wrapper = moveEl.closest(".builder-field");
      var index = state.fields.findIndex(function (f) { return f.id === wrapper.getAttribute("data-field-id"); });
      var targetIndex = index + parseInt(moveEl.getAttribute("data-move"), 10);
      if (index === -1 || targetIndex < 0 || targetIndex >= state.fields.length) return;
      var moved = state.fields.splice(index, 1)[0];
      state.fields.splice(targetIndex, 0, moved);
      renderPreview();
      save();
      return;
    }

    var deleteEl = event.target.closest("[data-delete]");
    if (deleteEl) {
      var deleteWrapper = deleteEl.closest(".builder-field");
      state.fields = state.fields.filter(function (f) { return f.id !== deleteWrapper.getAttribute("data-field-id"); });
      if (selectedId === deleteWrapper.getAttribute("data-field-id")) selectedId = null;
      renderPreview();
      renderProps();
      save();
      return;
    }

    var fieldEl = event.target.closest(".builder-field");
    if (fieldEl) {
      selectField(fieldEl.getAttribute("data-field-id"));
    }
  });

  $("#formTitle").addEventListener("input", function (event) {
    state.title = event.target.value;
    updatePreviewHeader();
    save();
  });

  $("#formDescription").addEventListener("input", function (event) {
    state.description = event.target.value;
    updatePreviewHeader();
    save();
  });

  $("#fieldList").addEventListener("input", function (event) {
    var wrapper = event.target.closest(".builder-field");
    if (!wrapper) return;
    var field = state.fields.find(function (f) { return f.id === wrapper.getAttribute("data-field-id"); });
    if (!field) return;
    if (field.type === "tel") {
      event.target.value = formatTel(event.target.value);
    } else if (field.type === "tckno") {
      event.target.value = event.target.value.replace(/\D/g, "").slice(0, 11);
    } else if (field.type === "range") {
      var label = wrapper.querySelector(".range-value strong");
      if (label) label.textContent = event.target.value;
    }
  });

  $("#fieldList").addEventListener("focusout", function (event) {
    var wrapper = event.target.closest(".builder-field");
    if (!wrapper) return;
    var field = state.fields.find(function (f) { return f.id === wrapper.getAttribute("data-field-id"); });
    if (!field) return;
    var error = validateField(field);
    if (error) markFieldError(field, error);
    else clearFieldError(field);
  });

  $("#previewForm").addEventListener("submit", function (event) {
    event.preventDefault();
    $("#previewSuccess").classList.add("d-none");
    var firstInvalid = null;
    state.fields.forEach(function (field) {
      var error = validateField(field);
      if (error) {
        markFieldError(field, error);
        if (!firstInvalid) firstInvalid = field;
      } else {
        clearFieldError(field);
      }
    });
    if (firstInvalid) {
      var wrapper = fieldWrapper(firstInvalid);
      var control = wrapper && wrapper.querySelector(".form-control, .form-select, .form-check-input, .form-range");
      if (control) control.focus();
      showToast("Formda hatalar var — kırmızı alanları kontrol et.");
      return;
    }
    $("#previewSuccess").classList.remove("d-none");
    var values = collectValues();
    $("#submitSummary").innerHTML = values.map(function (item) {
      return "<dt>" + escapeHtml(item.label) + "</dt><dd>" + escapeHtml(item.value || "—") + "</dd>";
    }).join("");
    if (window.Stylix && window.Stylix.openModal) {
      window.Stylix.openModal(document.getElementById("submitModal"));
    }
    showToast("Form gönderildi.");
  });

  $("#propsPanel").addEventListener("input", function (event) {
    var target = event.target.closest("[data-prop]");
    if (!target) return;
    var field = selectedField();
    if (!field) return;
    var prop = target.getAttribute("data-prop");
    if (prop === "options") return; // yalnızca change (blur) ile uygula
    field[prop] = target.type === "checkbox" ? target.checked : target.value;
    renderPreview();
    save();
  });

  $("#propsPanel").addEventListener("change", function (event) {
    var target = event.target.closest("[data-prop]");
    if (!target) return;
    var field = selectedField();
    if (!field) return;
    var prop = target.getAttribute("data-prop");
    if (prop === "options") {
      field.options = target.value.split("\n").map(function (line) { return line.trim(); }).filter(Boolean);
      renderPreview();
      save();
    } else if (target.type === "checkbox" || target.type === "select") {
      field[prop] = target.type === "checkbox" ? target.checked : target.value;
      renderPreview();
      save();
    }
  });

  $("#copyHtmlButton").addEventListener("click", function () {
    copyText(exportHTML(), "Form HTML'i panoya kopyalandı.");
  });

  $("#copyJsonButton").addEventListener("click", function () {
    copyText(exportJSON(), "Form JSON'u panoya kopyalandı.");
  });

  $("#downloadHtmlButton").addEventListener("click", function () {
    var blob = new Blob([exportHTML()], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = slugify(state.title || "form") + ".html";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("HTML dosyası indirildi.");
  });

  // ---------- Başlat ----------

  if (!load()) {
    loadPreset("iletisim");
  } else {
    $("#formTitle").value = state.title;
    $("#formDescription").value = state.description;
    renderPreview();
    renderProps();
  }
})();
