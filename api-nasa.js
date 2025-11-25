export const API_NASA_KEY = "VD6wm7VJYG5VYHEPgNUT25WUTLk02jcY8kHhfhBo";

export const getApod = async ({ date = null, random = false } = {}) => {
  try {
    let url = `https://api.nasa.gov/planetary/apod?api_key=${API_NASA_KEY}`;

    if (random) url += "&count=1";
    else if (date) url += `&date=${date}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Errore APOD: risposta non valida");

    const data = await res.json();
    return Array.isArray(data) ? data[0] : data;
  } catch (error) {
    console.error("Errore getApod():", error);
    throw error;
  }
};

export const getEarthImage = async (lat, lon, date) => {
  try {
    const url = `https://api.nasa.gov/planetary/earth/imagery?lat=${lat}&lon=${lon}&date=${date}&dim=0.15&api_key=${API_NASA_KEY}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Earth Imagery not found");

    return res.url;
  } catch (error) {
    console.error("Errore getEarthImage():", error);
    throw error;
  }
};

export const searchLibrary = async (query) => {
  try {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
      query
    )}&media_type=image`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("NASA Library error");

    const data = await res.json();
    return data.collection?.items || [];
  } catch (error) {
    console.error("Errore searchLibrary():", error);
    throw error;
  }
};

export const getAsteroidsToday = async () => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${API_NASA_KEY}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("NeoWs error");

    const data = await res.json();
    return data.near_earth_objects?.[today] || [];
  } catch (error) {
    console.error("Errore getAsteroidsToday():", error);
    throw error;
  }
};
