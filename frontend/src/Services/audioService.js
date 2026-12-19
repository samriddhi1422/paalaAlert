
const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function generateAudio(text, farmerId, nightOf) {
  const response = await fetch(`${API_URL}/generateAudio`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      farmerId,
      nightOf,
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.error || "Audio generation failed");
  }

  return result;
}
