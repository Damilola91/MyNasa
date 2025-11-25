import {
  getApod,
  getAsteroidsToday,
  getEarthImage,
  searchLibrary,
} from "./api-nasa.js";

const $ = (s) => document.querySelector(s);

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupModal();
  setupAPOD();
  setupEarth();
  setupLibrary();
  setupAsteroids();
});

/* THEME */
const setupTheme = () => {
  const btn = $("#theme-toggle");

  btn.addEventListener("click", () => {
    document.body.classList.toggle("theme-dark");
    document.body.classList.toggle("theme-light");
    btn.textContent = document.body.classList.contains("theme-dark")
      ? "🌙"
      : "☀️";
  });
};

/* MODAL */
const setupModal = () => {
  const modal = $("#image-modal");
  const modalImg = $("#modal-image");
  const caption = $("#modal-caption");

  document.body.addEventListener("click", (e) => {
    const img = e.target.closest(".clickable-image");
    if (!img) return;

    modalImg.src = img.src;
    caption.textContent = img.dataset.caption || img.alt;
    modal.classList.add("open");
  });

  $("#modal-close").addEventListener("click", () =>
    modal.classList.remove("open")
  );

  modal
    .querySelector(".modal-backdrop")
    .addEventListener("click", () => modal.classList.remove("open"));
};

/* APOD */
const loadAPOD = async (date = null, random = false) => {
  const loader = $("#apod-loader");
  loader.classList.remove("hidden");

  try {
    const data = await getApod({ date, random });

    $("#apod-title").textContent = data.title;
    $("#apod-date-text").textContent = data.date;
    $("#apod-desc").textContent = data.explanation;

    const img = $("#apod-image");
    img.src = data.url;
    img.dataset.caption = data.title;
  } catch {
    $("#apod-title").textContent = "Errore APOD";
  } finally {
    loader.classList.add("hidden");
  }
};

const setupAPOD = () => {
  loadAPOD();

  $("#apod-load").addEventListener("click", () => {
    const date = $("#apod-date").value;
    loadAPOD(date || null);
  });

  $("#apod-random").addEventListener("click", () => loadAPOD(null, true));
};

/* EARTH */
const setupEarth = () => {
  $("#earth-load").addEventListener("click", async () => {
    const lat = $("#earth-lat").value;
    const lon = $("#earth-lon").value;
    const date = $("#earth-date").value;

    if (!lat || !lon || !date) return alert("Insert all fields");

    const loader = $("#earth-loader");
    loader.classList.remove("hidden");

    try {
      const url = await getEarthImage(lat, lon, date);
      $("#earth-image").src = url;
      $("#earth-meta").textContent = `Lat: ${lat} Lon: ${lon} (${date})`;
      $("#earth-result").classList.remove("hidden");
    } catch {
      $("#earth-meta").textContent = "Error loading image";
      $("#earth-result").classList.remove("hidden");
    } finally {
      loader.classList.add("hidden");
    }
  });
};

/* LIBRARY */
const setupLibrary = () => {
  $("#library-search").addEventListener("click", async () => {
    const query = $("#library-query").value.trim();
    if (!query) return;

    const loader = $("#library-loader");
    const gallery = $("#library-gallery");
    gallery.innerHTML = "";
    loader.classList.remove("hidden");

    try {
      const items = await searchLibrary(query);

      items.slice(0, 24).forEach((item) => {
        const thumb = item.links?.[0]?.href;
        if (!thumb) return;

        const title = item.data[0].title;

        const div = document.createElement("div");
        div.className = "gallery-item";
        div.innerHTML = `
          <img src="${thumb}" class="clickable-image" data-caption="${title}">
          <div class="gallery-caption">${title}</div>
        `;
        gallery.appendChild(div);
      });
    } catch {
      gallery.innerHTML = "<p>Error searching</p>";
    } finally {
      loader.classList.add("hidden");
    }
  });
};

/* ASTEROIDS */
const setupAsteroids = async () => {
  const container = $("#asteroids-list");
  const loader = $("#asteroids-loader");

  loader.classList.remove("hidden");
  container.innerHTML = "";

  try {
    const asteroids = await getAsteroidsToday();

    asteroids.forEach((neo) => {
      const div = document.createElement("div");
      div.className = "asteroid-card";

      div.innerHTML = `
        <div class="asteroid-header">
          <span>${neo.name}</span>
          <span class="asteroid-hazard ${
            neo.is_potentially_hazardous_asteroid ? "yes" : "no"
          }">
            ${neo.is_potentially_hazardous_asteroid ? "Dangerous" : "OK"}
          </span>
        </div>
        <div class="asteroid-meta">
          Diameter: ${neo.estimated_diameter.meters.estimated_diameter_max.toFixed(
            1
          )} m<br>
          Speed: ${parseInt(
            neo.close_approach_data[0].relative_velocity.kilometers_per_hour
          )} km/h<br>
          Distance: ${parseInt(
            neo.close_approach_data[0].miss_distance.kilometers
          )} km
        </div>
      `;
      container.appendChild(div);
    });
  } catch {
    container.innerHTML = "<p>Error loading asteroids</p>";
  } finally {
    loader.classList.add("hidden");
  }
};
