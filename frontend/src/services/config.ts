export function getWebSocketUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim();
  }
  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return `wss://${window.location.hostname}/ws`;
  }
  return "ws://localhost:3000/ws";
}
