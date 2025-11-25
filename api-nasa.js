export const API_NASA_KEY = "VD6wm7VJYG5VYHEPgNUT25WUTLk02jcY8kHhfhBo";

export const getApod = async ({ date = null, random = false } = {}) => {
  try {
    let url = `https://api.nasa.gov/planetary/apod?api_key=${API_NASA_KEY}`;

    if (random) url += "&count=1";
    else if (date) url += `&date=${date}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Errore nella risposta APOD");

    const data = await res.json();
    return Array.isArray(data) ? data[0] : data;
  } catch (error) {
    console.error("Errore getApod():", error);
    throw error;
  }
};

export const getMarsLatest = async (rover) => {
  try {
    const url = `https://api.nasa.gov/mars-photos/api/v1/rovers/${rover}/latest_photos?api_key=${API_NASA_KEY}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Errore nel recupero foto rover");

    const data = await res.json();
    return data.latest_photos || [];
  } catch (error) {
    console.error("Errore getMarsLatest():", error);
    throw error;
  }
};

export const getEarthImage = async (lat, lon, date) => {
  try {
    const url = `https://api.nasa.gov/planetary/earth/imagery?lat=${lat}&lon=${lon}&date=${date}&dim=0.15&api_key=${API_NASA_KEY}`;

    const res = await fetch(url);
    if (!res.ok)
      throw new Error("Nessuna immagine trovata per queste coordinate");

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
    if (!res.ok) throw new Error("Errore nella ricerca della NASA Library");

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
    if (!res.ok) throw new Error("Errore nel recupero degli asteroidi");

    const data = await res.json();
    return data.near_earth_objects?.[today] || [];
  } catch (error) {
    console.error("Errore getAsteroidsToday():", error);
    throw error;
  }
};
