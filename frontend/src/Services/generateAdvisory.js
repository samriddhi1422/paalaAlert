export async function generateAdvisory(payload) {
  const response = await fetch(`${API_URL}/getAdvisory`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to generate advisory"
    );
  }

  return result;
}