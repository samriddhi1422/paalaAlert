
const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function registerFarmer(farmerData) {
  const {
    confirmPassword,
    ...data
  } = farmerData;

  const response = await fetch(
    `${API_URL}/farmerRegistration`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Farmer registration failed."
    );
  }

  return result;
}
export async function getFarmerProfile(accessToken) {
  const response = await fetch(
    `${API_URL}/getFarmerProfile`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to fetch farmer profile.");
  }

  return result.farmer;
}
