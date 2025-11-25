import {
  getApod,
  getAsteroidsToday,
  getEarthImage,
  searchLibrary,
  getMarsLatest,
} from "./api-nasa.js";

const $ = (s) => document.querySelector(s);

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupModal();
  setupAPOD();
  setupMars();
  setupEarth();
  setupLibrary();
  setupAsteroids();
});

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
    $("#apod-title").textContent = "Errore nel caricare APOD";
  } finally {
    loader.classList.add("hidden");
  }
};

const setupAPOD = () => {
  loadAPOD();

  $("#apod-load").addEventListener("click", () => {
    const date = $("#apod-date").value;
    loadAPOD(date ? date : null);
  });

  $("#apod-random").addEventListener("click", () => {
    loadAPOD(null, true);
  });
};

const loadMars = async (rover) => {
  const gallery = $("#mars-gallery");
  const loader = $("#mars-loader");

  loader.classList.remove("hidden");
  gallery.innerHTML = "";

  try {
    const photos = await getMarsLatest(rover);

    // ⚠️ Se non ci sono foto recenti
    if (photos.length === 0) {
      gallery.innerHTML = "<p>No photos found in the last days.</p>";
      return;
    }

    // ✔ Altrimenti mostra la gallery
    photos.slice(0, 24).forEach((photo) => {
      const div = document.createElement("div");
      div.className = "gallery-item";
      div.innerHTML = `
        <img src="${photo.img_src}" class="clickable-image"
             data-caption="Rover: ${rover} | Camera: ${photo.camera.full_name}">
        <div class="gallery-caption">Sol ${photo.sol}</div>
      `;
      gallery.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    gallery.innerHTML = "<p>Errore nel caricare le foto.</p>";
  } finally {
    loader.classList.add("hidden");
  }
};

const setupMars = () => {
  $("#mars-load").addEventListener("click", () => {
    loadMars($("#mars-rover").value);
  });

  loadMars("curiosity");
};

const setupEarth = () => {
  $("#earth-load").addEventListener("click", async () => {
    const lat = $("#earth-lat").value;
    const lon = $("#earth-lon").value;
    const date = $("#earth-date").value;

    if (!lat || !lon || !date) return alert("Inserisci tutti i campi");

    const loader = $("#earth-loader");
    loader.classList.remove("hidden");

    try {
      const url = await getEarthImage(lat, lon, date);

      $("#earth-image").src = url;
      $("#earth-meta").textContent = `Lat: ${lat} Lon: ${lon} (${date})`;
      $("#earth-result").classList.remove("hidden");
    } catch {
      $("#earth-meta").textContent = "Errore nel caricare immagine";
      $("#earth-result").classList.remove("hidden");
    } finally {
      loader.classList.add("hidden");
    }
  });
};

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
      gallery.innerHTML = "<p>Errore nella ricerca</p>";
    } finally {
      loader.classList.add("hidden");
    }
  });
};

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
    container.innerHTML = "<p>Errore nel caricare gli asteroidi</p>";
  } finally {
    loader.classList.add("hidden");
  }
};
