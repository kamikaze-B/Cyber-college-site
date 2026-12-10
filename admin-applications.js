(() => {
  "use strict";

  const message = document.querySelector("#admin-message");
  const tableWrap = document.querySelector("#applications-wrap");
  const tbody = document.querySelector("#applications-list");
  const localNotice = document.querySelector("#local-notice");
  if (!message || !tableWrap || !tbody || !localNotice) return;

  const labels = {
    purpose: {
      admissions_consultation: "Консультация по поступлению",
      open_day: "День открытых дверей",
      trial_lesson: "Пробный урок"
    },
    status: { new: "Новая", contacted: "Связались", enrolled: "Записан" },
    contact: { whatsapp: "WhatsApp", telegram: "Telegram" }
  };
  const localOnly = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);

  function cell(row, value) {
    const td = document.createElement("td");
    td.textContent = value || "—";
    row.append(td);
    return td;
  }

  function buildRows(applications, localMode) {
    tbody.replaceChildren();
    applications.forEach((application) => {
      const row = document.createElement("tr");
      row.dataset.id = String(application.id || "");
      cell(row, application.created_at ? new Date(application.created_at).toLocaleString("ru-RU") : "—");
      cell(row, application.full_name);
      cell(row, application.phone);
      cell(row, labels.purpose[application.purpose] || application.purpose);
      cell(row, labels.contact[application.preferred_contact] || "Не выбран");

      const statusCell = document.createElement("td");
      const status = document.createElement("select");
      status.setAttribute("aria-label", `Статус заявки ${application.full_name || ""}`);
      Object.entries(labels.status).forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        option.selected = application.status === value;
        status.append(option);
      });
      statusCell.append(status);
      row.append(statusCell);

      const actionCell = document.createElement("td");
      const save = document.createElement("button");
      save.type = "button";
      save.className = "button button-lime";
      save.textContent = "Сохранить";
      save.addEventListener("click", async () => {
        save.disabled = true;
        if (localMode) {
          try {
            const key = "cyber-security-applications";
            const saved = JSON.parse(window.localStorage.getItem(key) || "[]");
            const updated = saved.map((item) => item.id === application.id ? { ...item, status: status.value } : item);
            window.localStorage.setItem(key, JSON.stringify(updated));
            application.status = status.value;
            message.textContent = "Локальный демо-статус обновлён в этом браузере.";
          } catch { message.textContent = "Не удалось обновить локальную демо-запись."; }
          finally { save.disabled = false; }
          return;
        }
        try {
          const { error } = await window.cyberShieldAuth.client.from("applications").update({ status: status.value }).eq("id", application.id);
          if (error) throw error;
          application.status = status.value;
          message.textContent = "Статус заявки обновлён.";
        } catch {
          message.textContent = "Не удалось обновить статус. Проверьте соединение и права администратора.";
        } finally { save.disabled = false; }
      });
      actionCell.append(save);
      row.append(actionCell);
      tbody.append(row);
    });
    tableWrap.hidden = false;
  }

  function readLocalDemo() {
    if (!localOnly) {
      message.textContent = "Supabase не настроен. Демо-заявки доступны только при локальном запуске сайта.";
      return;
    }
    try {
      const applications = JSON.parse(window.localStorage.getItem("cyber-security-applications") || "[]");
      localNotice.hidden = false;
      if (!Array.isArray(applications) || applications.length === 0) {
        message.textContent = "Локальных демо-заявок пока нет.";
        return;
      }
      message.textContent = `Локальные демо-заявки: ${applications.length}.`;
      buildRows(applications, true);
    } catch { message.textContent = "Не удалось прочитать локальные демо-заявки."; }
  }

  async function loadRemote() {
    const client = window.cyberShieldAuth?.client;
    if (!client) { readLocalDemo(); return; }
    try {
      const { data: authData, error: authError } = await client.auth.getUser();
      if (authError || !authData?.user) {
        window.location.href = "login.html";
        return;
      }
      const { data: roleRow, error: roleError } = await client.from("user_roles").select("role").eq("user_id", authData.user.id).maybeSingle();
      if (roleError || roleRow?.role !== "admin") {
        message.textContent = "Доступ разрешён только администратору.";
        return;
      }
      const { data, error } = await client.from("applications").select("id, full_name, phone, purpose, preferred_contact, status, created_at").order("created_at", { ascending: false });
      if (error) throw error;
      if (!data?.length) { message.textContent = "Заявок пока нет."; return; }
      message.textContent = `Заявки в Supabase: ${data.length}.`;
      buildRows(data, false);
    } catch { message.textContent = "Не удалось загрузить заявки. Проверьте миграцию и права доступа."; }
  }

  loadRemote();
})();
