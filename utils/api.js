// An empty API_URL means the API is behind the page's own domain.
const base = (process.env.API_URL || "").replace(/\/+$/, "");

// Resolves to null when a successful reply has no usable JSON. A refused request
// throws an error whose `reason` is the API's own message, if it sent one.
// `refused` means the API understood and said no. Without it the API was down or
// the network dropped, so the same request may work a moment later.
export async function post(path, body) {
  const response = await fetch(base + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw Object.assign(new Error(`HTTP ${response.status}`), {
      reason: data?.message,
      refused: response.status < 500,
    });
  return data;
}

// How long a page keeps trying to load an order before it says there is none.
// The API can need most of a minute to wake up.
export const PATIENCE = 90_000;
