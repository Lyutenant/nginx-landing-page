(function () {
  "use strict";

  const servicesEl = document.querySelector("#services");
  const serviceCountEl = document.querySelector("#service-count");

  function formatStatus(status) {
    return String(status || "available").replace(/[-_]/g, " ");
  }

  function createBadge(text, className) {
    const badge = document.createElement("span");
    badge.className = className ? `badge ${className}` : "badge";
    badge.textContent = text;
    return badge;
  }

  function getServiceMode(service) {
    if (service.target && service.target.mode) {
      return service.target.mode;
    }
    return service.type;
  }

  function createServiceCard(service) {
    const card = document.createElement("a");
    card.className = "service-card";
    card.href = service.path;
    card.setAttribute("aria-label", `Open ${service.name}`);

    const content = document.createElement("div");

    const top = document.createElement("div");
    top.className = "card-top";

    const title = document.createElement("h3");
    title.className = "service-name";
    title.textContent = service.name;

    const badges = document.createElement("div");
    badges.className = "badge-stack";
    badges.append(
      createBadge(formatStatus(getServiceMode(service))),
      createBadge(formatStatus(service.status), `status-${service.status || "available"}`),
    );

    top.append(title, badges);

    const description = document.createElement("p");
    description.className = "service-description";
    description.textContent = service.description;

    content.append(top, description);

    const path = document.createElement("div");
    path.className = "service-path";

    const pathText = document.createElement("span");
    pathText.textContent = service.path;

    const arrow = document.createElement("span");
    arrow.className = "arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = ">";

    path.append(pathText, arrow);
    card.append(content, path);

    return card;
  }

  function renderServices(services) {
    servicesEl.replaceChildren(...services.map(createServiceCard));
    servicesEl.setAttribute("aria-busy", "false");
    serviceCountEl.textContent = `${services.length} ${services.length === 1 ? "service" : "services"}`;
  }

  function renderError() {
    const error = document.createElement("div");
    error.className = "error-card";
    error.setAttribute("role", "alert");

    const title = document.createElement("div");
    title.className = "error-title";
    title.textContent = "Services could not be loaded";

    const message = document.createElement("p");
    message.textContent = "Check that services.json exists next to index.html and is readable by Nginx.";

    error.append(title, message);
    servicesEl.replaceChildren(error);
    servicesEl.setAttribute("aria-busy", "false");
    serviceCountEl.textContent = "Unavailable";
  }

  fetch("services.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`services.json returned ${response.status}`);
      }
      return response.json();
    })
    .then((services) => {
      if (!Array.isArray(services)) {
        throw new Error("services.json must contain an array");
      }
      renderServices(services);
    })
    .catch(renderError);
}());
