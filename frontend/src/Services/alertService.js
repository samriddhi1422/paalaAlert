
const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function getFarmerAlerts(farmerId) {
  const response = await fetch(
    `${API_URL}/getAlerts?farmerId=${encodeURIComponent(farmerId)}`
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to fetch alerts"
    );
  }

  return result.alerts || [];
}
