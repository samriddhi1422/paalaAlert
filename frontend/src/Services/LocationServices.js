const API_URL =
  "https://api.openadmindata.org/api/v1/in/district.json";

export async function fetchMPDistricts() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  const data = await response.json();

  console.log("District API response:", data);

  return data.entities.filter(
    (district) => district.parent_id === "IN26"
  );
}