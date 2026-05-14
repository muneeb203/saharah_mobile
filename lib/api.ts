const CHATBOT_BASE_URL =
  "https://aad0-2407-d000-17-3874-597d-7e91-e781-af41.ngrok-free.app";
const API_KEY = "4h3BfyH9rloKMuhepoz4ZaTRnNUDYWQZ0aI375SsEno";

export interface ChatResponse {
  response: string;
  session_id: string;
}

export async function sendChatMessage(
  message: string,
  sessionId: string
): Promise<ChatResponse> {
  const response = await fetch(`${CHATBOT_BASE_URL}/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
    },
    body: JSON.stringify({
      message,
      session_id: sessionId,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Chat API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data;
}

export async function sendEmergencyLocation(
  to: string,
  lat: number,
  lng: number,
  contactName: string,
  senderName: string,
  supabaseUrl: string,
  accessToken: string
): Promise<void> {
  const response = await fetch(`${supabaseUrl}/functions/v1/send-location`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ to, lat, lng, contactName, senderName }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Send location error ${response.status}: ${errorText}`);
  }
}
