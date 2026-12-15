const addForm = document.getElementById("add-form");
const nameInput = document.getElementById("item-name");
const prioritySelect = document.getElementById("priority");
const filterSelect = document.getElementById("filter");
const listElement = document.getElementById("list");
const statusText = document.getElementById("status");

async function request(url, options) {
  const response = await fetch(url, options);
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Ошибка ${response.status}`);
  return data;
}

async function loadItems() {
  if (!listElement) return;

  const priority = filterSelect.value;
  const url = priority ? `/api/shopping?priority=${priority}` : "/api/shopping";

  try {
    const items = await request(url);
    listElement.innerHTML = "";

    if (items.length === 0) {
      statusText.textContent = "Покупок нет";
      return;
    }

    items.forEach((item) => {
      const row = document.createElement("li");
      row.className = `shopping-item priority-${item.priority.toLowerCase()}${item.purchased ? " purchased" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(item.purchased);
      checkbox.setAttribute("aria-label", `Куплено: ${item.item_name}`);
      checkbox.addEventListener("change", async () => {
        await request(`/api/shopping/${item.id}`, { method: "PATCH" });
        loadItems();
      });

      const title = document.createElement("span");
      title.className = "item-name";
      title.textContent = item.item_name;

      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = item.priority;

      const removeButton = document.createElement("button");
      removeButton.className = "btn";
      removeButton.type = "button";
      removeButton.textContent = "Удалить";
      removeButton.addEventListener("click", async () => {
        await request(`/api/shopping/${item.id}`, { method: "DELETE" });
        loadItems();
      });

      row.append(checkbox, title, badge, removeButton);
      listElement.appendChild(row);
    });

    statusText.textContent = `Покупок: ${items.length}`;
  } catch (error) {
    statusText.textContent = error.message;
  }
}

if (addForm) {
  addForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const itemName = nameInput.value.trim();
    if (!itemName) {
      statusText.textContent = "Введите название покупки";
      return;
    }

    try {
      await request("/api/shopping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item_name: itemName, priority: prioritySelect.value }),
      });
      nameInput.value = "";
      loadItems();
    } catch (error) {
      statusText.textContent = error.message;
    }
  });
}

if (filterSelect) {
  filterSelect.addEventListener("change", loadItems);
}

loadItems();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch((error) => {
      console.log("Service worker не зарегистрирован:", error);
    });
  });
}
