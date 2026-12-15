const countInput = document.getElementById("count");
const generateButton = document.getElementById("generate");
const statusText = document.getElementById("status");
const resultList = document.getElementById("result");

async function generateUuids() {
  if (!countInput || !statusText || !resultList) return;

  statusText.textContent = "Запрос к серверу…";

  try {
    const response = await fetch(`/api/uuid?count=${encodeURIComponent(countInput.value)}`);
    const data = await response.json();

    if (!response.ok) {
      resultList.innerHTML = "";
      statusText.textContent = `Ошибка ${response.status}: ${data.error}`;
      return;
    }

    resultList.innerHTML = "";
    data.uuids.forEach((uuid) => {
      const item = document.createElement("li");
      item.textContent = uuid;
      resultList.appendChild(item);
    });

    statusText.textContent = `Сгенерировано UUID: ${data.count}`;
  } catch (error) {
    statusText.textContent = "Сервер недоступен (офлайн)";
  }
}

if (generateButton) {
  generateButton.addEventListener("click", generateUuids);
  generateUuids();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch((error) => {
      console.log("Service worker не зарегистрирован:", error);
    });
  });
}
