
const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function getWeather(village, district) {
  const params = new URLSearchParams({
    village,
    district
  });

  const response = await fetch(
    `${API_URL}/getWeather?${params.toString()}`
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch weather");
  }

  return result;
}


export async function calculateRisk(weatherData) {
  const nightOf = weatherData.hourly.time[0].slice(0, 10);

  const response = await fetch(`${API_URL}/risk`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      location: weatherData.location,
      hourly: weatherData.hourly,
      units: weatherData.units,
      nightOf
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || result.message || "Unable to calculate frost risk");
  }

  console.log("Full risk response:", result);

  return result.assessment;
}


export async function generateAdvisory(location, assessment, crops) {
  console.log("Assessment:", assessment);

  if (!assessment?.meteorologicalRisk || !assessment?.minimum) {
    throw new Error("Assessment is missing meteorologicalRisk or minimum.");
  }

  const response = await fetch(`${API_URL}/getAdvisory`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      location,
      assessment,
      crops: crops.map((crop) => ({
        name: typeof crop === "string" ? crop : crop.name,
        stage: "NOT_PROVIDED"
      }))
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || result.message || "Unable to generate advisory");
  }

  return result;
}