(function () {
  "use strict";

  const STORE_KEY = "auditoria_6235_editable_state_v1";
  const TEXT_KEY = "auditoria_6235_text_edits_v1";
  const state = loadState();
  const textEdits = loadTextEdits();
  let editMode = localStorage.getItem("auditoria_6235_edit_mode") === "1";

  function clone(value) {
    return JSON.parse(JSON.stringify(value || {}));
  }

  function loadState() {
    const seed = clone(window.AUDITORIA_SEED || { metrics: {}, items: [], photos: [] });
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      return normalizeState(saved || seed);
    } catch {
      return normalizeState(seed);
    }
  }

  function loadTextEdits() {
    try {
      return JSON.parse(localStorage.getItem(TEXT_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function normalizeState(data) {
    data.metrics ||= {};
    data.items ||= [];
    data.photos = (data.photos || []).map((photo, index) => {
      if (typeof photo === "string") {
        return { id: `photo-${index + 1}`, src: photo, caption: fileTitle(photo), note: "Фото из папки аудитории" };
      }
      return photo;
    });
    return data;
  }

  function saveState() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  function saveText() {
    localStorage.setItem(TEXT_KEY, JSON.stringify(textEdits));
  }

  function route() {
    const hash = location.hash.replace(/^#/, "");
    return hash && hash.startsWith("/") ? hash.split("?")[0] : "/";
  }

  function fileTitle(src) {
    const name = decodeURIComponent(String(src).split("/").pop() || "Фото");
    return name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
  }

  function asset(src) {
    if (!src) return "";
    if (src.startsWith("data:") || src.startsWith("http")) return src;
    return src.split("/").map((part, i) => i === 0 ? part : encodeURIComponent(part)).join("/");
  }

  function ensureToolbar() {
    if (document.querySelector(".edit-toolbar")) return;
    const toolbar = document.createElement("div");
    toolbar.className = "edit-toolbar no-print";
    toolbar.innerHTML = `
      <button type="button" data-edit-toggle>Редактировать</button>
      <button type="button" data-save-all>Сохранено</button>
      <button type="button" data-export>Экспорт JSON</button>
      <label><input type="file" accept="application/json" data-import>Импорт JSON</label>
      <button type="button" data-reset class="editable-danger">Сброс</button>
    `;
    document.body.appendChild(toolbar);
    toolbar.querySelector("[data-edit-toggle]").addEventListener("click", () => {
      editMode = !editMode;
      localStorage.setItem("auditoria_6235_edit_mode", editMode ? "1" : "0");
      applyEditMode();
    });
    toolbar.querySelector("[data-save-all]").addEventListener("click", () => {
      saveState();
      saveText();
      flash(toolbar.querySelector("[data-save-all]"), "Сохранено");
    });
    toolbar.querySelector("[data-export]").addEventListener("click", exportJson);
    toolbar.querySelector("[data-import]").addEventListener("change", importJson);
    toolbar.querySelector("[data-reset]").addEventListener("click", () => {
      if (!confirm("Сбросить все правки текста, закупок и фото?")) return;
      localStorage.removeItem(STORE_KEY);
      localStorage.removeItem(TEXT_KEY);
      location.reload();
    });
    applyEditMode();
  }

  function flash(button, text) {
    const old = button.textContent;
    button.textContent = text;
    setTimeout(() => button.textContent = old, 1200);
  }

  function exportJson() {
    const payload = JSON.stringify({ data: state, textEdits }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "auditoria-6235-edits.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJson(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (imported.data) localStorage.setItem(STORE_KEY, JSON.stringify(imported.data));
        if (imported.textEdits) localStorage.setItem(TEXT_KEY, JSON.stringify(imported.textEdits));
        location.reload();
      } catch {
        alert("Не получилось импортировать JSON.");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function editableTargets() {
    return Array.from(document.querySelectorAll("main h1, main h2, main h3, main p, main li"))
      .filter((node) => !node.closest(".editable-panel") && !node.closest("button") && node.textContent.trim().length > 0);
  }

  function editKey(node, index) {
    return `${route()}::${node.tagName.toLowerCase()}::${index}`;
  }

  function applyEditMode() {
    document.body.classList.toggle("editable-enabled", editMode);
    const toggle = document.querySelector("[data-edit-toggle]");
    if (toggle) {
      toggle.classList.toggle("is-active", editMode);
      toggle.textContent = editMode ? "Редактирование включено" : "Редактировать";
    }
    editableTargets().forEach((node, index) => {
      const key = editKey(node, index);
      if (textEdits[key]) node.innerHTML = textEdits[key];
      node.contentEditable = editMode ? "true" : "false";
      node.dataset.editKey = key;
      node.oninput = () => {
        textEdits[key] = node.innerHTML;
        saveText();
      };
    });
  }

  function ensureProcurementPanel() {
    if (route() !== "/procurement") return;
    const container = document.querySelector("main .container-tight");
    if (!container || document.querySelector("#editable-procurement")) return;
    const panel = document.createElement("section");
    panel.id = "editable-procurement";
    panel.className = "editable-panel";
    const intro = container.firstElementChild;
    if (intro && intro.nextSibling) {
      container.insertBefore(panel, intro.nextSibling);
    } else {
      container.appendChild(panel);
    }
    hideOldProcurementContent(container, panel);
    renderProcurement(panel);
  }

  function hideOldProcurementContent(container, panel) {
    [...container.children].forEach((child) => {
      if (child !== container.firstElementChild && child !== panel) {
        child.dataset.editableSuperseded = "true";
      }
    });
  }

  function renderProcurement(panel) {
    panel.innerHTML = `
      <div class="editable-panel-head">
        <div>
          <span class="ux-kicker">Редактируемая смета</span>
          <h2>Закупки и оборудование</h2>
          <p>Данные подтянуты из Word-документа. Любую позицию можно изменить, удалить, дополнить изображением или добавить новую.</p>
        </div>
        <button type="button" data-add-item>Добавить оборудование</button>
      </div>
      <div class="editable-grid">
        ${metricInput("total", "Общая сумма проекта")}
        ${metricInput("positions", "Позиций в смете")}
        ${metricInput("required", "Обязательные закупки")}
        ${metricInput("optional", "Дополнительные закупки")}
        ${metricInput("ownership", "Стоимость владения / год")}
      </div>
      <div class="editable-items"></div>
      <p class="editable-note">Все изменения сохраняются автоматически в этом браузере. Для переноса на другой компьютер используй кнопку «Экспорт JSON».</p>
    `;
    panel.querySelector("[data-add-item]").addEventListener("click", () => {
      state.items.push({
        id: String(state.items.length + 1).padStart(2, "0"),
        name: "Новая позиция",
        category: "Категория",
        qty: "1 шт",
        unitPrice: "0 ₽",
        total: "0 ₽",
        type: "Дополнительно",
        priority: "Средний",
        note: "",
        image: "",
        details: { "ЗАЧЕМ НУЖНА ЭТА ЗАКУПКА": "Опишите назначение позиции.", "ВЫВОД": "Короткий вывод по необходимости закупки." }
      });
      saveState();
      renderProcurement(panel);
    });
    panel.querySelectorAll("[data-metric]").forEach((input) => {
      input.addEventListener("input", () => {
        state.metrics[input.dataset.metric] = input.value;
        saveState();
      });
    });
    renderItems(panel.querySelector(".editable-items"));
  }

  function metricInput(key, label) {
    return `<label class="editable-metric"><input data-metric="${key}" value="${escapeAttr(state.metrics[key] || "")}"><span>${label}</span></label>`;
  }

  function renderItems(root) {
    root.innerHTML = state.items.map((item, index) => `
      <article class="editable-item" data-index="${index}">
        <div class="editable-item-media">${item.image ? `<img src="${asset(item.image)}" alt="">` : ""}</div>
        <div class="editable-item-body">
          <div class="editable-row">
            ${field("name", "Название", item.name)}
            ${field("category", "Зона / назначение", item.category)}
            ${field("qty", "Количество", item.qty)}
            ${field("unitPrice", "Цена за ед.", item.unitPrice)}
            ${field("total", "Итого", item.total)}
            ${field("type", "Тип", item.type)}
            ${field("priority", "Приоритет", item.priority)}
            ${field("note", "Примечание", item.note, true)}
          </div>
          <div class="editable-details">
            ${Object.entries(item.details || {}).map(([key, value]) => `
              <div class="editable-detail">
                <strong>${key}</strong>
                <textarea data-detail="${escapeAttr(key)}">${escapeHtml(value)}</textarea>
              </div>`).join("")}
          </div>
          <div class="editable-actions">
            <label class="edit-upload"><input type="file" accept="image/*" data-image>Заменить фото</label>
            <button type="button" data-duplicate>Дублировать</button>
            <button type="button" data-delete class="editable-danger">Удалить</button>
          </div>
        </div>
      </article>`).join("");

    root.querySelectorAll(".editable-item").forEach((card) => {
      const index = Number(card.dataset.index);
      card.querySelectorAll("[data-field]").forEach((input) => {
        input.addEventListener("input", () => {
          state.items[index][input.dataset.field] = input.value;
          saveState();
        });
      });
      card.querySelectorAll("[data-detail]").forEach((input) => {
        input.addEventListener("input", () => {
          state.items[index].details ||= {};
          state.items[index].details[input.dataset.detail] = input.value;
          saveState();
        });
      });
      card.querySelector("[data-image]").addEventListener("change", (event) => readImage(event, (src) => {
        state.items[index].image = src;
        saveState();
        renderItems(root);
      }));
      card.querySelector("[data-delete]").addEventListener("click", () => {
        state.items.splice(index, 1);
        saveState();
        renderItems(root);
      });
      card.querySelector("[data-duplicate]").addEventListener("click", () => {
        const copy = clone(state.items[index]);
        copy.id = String(state.items.length + 1).padStart(2, "0");
        copy.name += " копия";
        state.items.splice(index + 1, 0, copy);
        saveState();
        renderItems(root);
      });
    });
  }

  function field(key, label, value, textarea = false) {
    return `<label class="editable-field ${textarea ? "full" : ""}"><span>${label}</span>${textarea ? `<textarea data-field="${key}">${escapeHtml(value || "")}</textarea>` : `<input data-field="${key}" value="${escapeAttr(value || "")}">`}</label>`;
  }

  function ensurePhotoPanel() {
    if (!["/audit", "/photos", "/renders"].includes(route())) return;
    const container = document.querySelector("main .container-tight");
    if (!container || document.querySelector("#editable-photos")) return;
    const panel = document.createElement("section");
    panel.id = "editable-photos";
    panel.className = "editable-panel";
    container.appendChild(panel);
    renderPhotos(panel);
  }

  function renderPhotos(panel) {
    panel.innerHTML = `
      <div class="editable-panel-head">
        <div>
          <span class="ux-kicker">Редактируемая галерея</span>
          <h2>Фотографии аудитории и оборудования</h2>
          <p>Фотографии взяты из папки «аудитория». Можно добавлять свои изображения, менять подписи и удалять лишнее.</p>
        </div>
        <label class="edit-upload"><input type="file" accept="image/*" multiple data-add-photos>Добавить фото</label>
      </div>
      <div class="editable-photos"></div>
    `;
    panel.querySelector("[data-add-photos]").addEventListener("change", (event) => {
      const files = Array.from(event.target.files || []);
      let left = files.length;
      if (!left) return;
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          state.photos.push({ id: `photo-${Date.now()}-${Math.random()}`, src: String(reader.result), caption: file.name.replace(/\.[^.]+$/, ""), note: "Добавлено вручную" });
          if (--left === 0) {
            saveState();
            renderPhotos(panel);
          }
        };
        reader.readAsDataURL(file);
      });
    });
    const root = panel.querySelector(".editable-photos");
    root.innerHTML = state.photos.map((photo, index) => `
      <article class="editable-photo" data-index="${index}">
        <div class="editable-photo-media"><img src="${asset(photo.src)}" alt=""></div>
        <div class="editable-photo-body">
          ${field("caption", "Подпись", photo.caption)}
          ${field("note", "Комментарий", photo.note, true)}
          <div class="editable-actions">
            <label class="edit-upload"><input type="file" accept="image/*" data-replace-photo>Заменить</label>
            <button type="button" data-delete-photo class="editable-danger">Удалить</button>
          </div>
        </div>
      </article>`).join("");
    root.querySelectorAll(".editable-photo").forEach((card) => {
      const index = Number(card.dataset.index);
      card.querySelectorAll("[data-field]").forEach((input) => {
        input.addEventListener("input", () => {
          state.photos[index][input.dataset.field] = input.value;
          saveState();
        });
      });
      card.querySelector("[data-replace-photo]").addEventListener("change", (event) => readImage(event, (src) => {
        state.photos[index].src = src;
        saveState();
        renderPhotos(panel);
      }));
      card.querySelector("[data-delete-photo]").addEventListener("click", () => {
        state.photos.splice(index, 1);
        saveState();
        renderPhotos(panel);
      });
    });
  }

  function readImage(event, callback) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => callback(String(reader.result));
    reader.readAsDataURL(file);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[ch]));
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/\n/g, " ");
  }

  function run() {
    ensureToolbar();
    applyEditMode();
    ensureProcurementPanel();
    ensurePhotoPanel();
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      run();
    });
  }

  window.addEventListener("hashchange", () => setTimeout(schedule, 80));
  document.addEventListener("DOMContentLoaded", () => {
    run();
    const root = document.getElementById("root");
    if (root) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
  });
})();
