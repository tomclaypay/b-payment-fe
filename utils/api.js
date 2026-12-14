// An empty API_URL means the API is behind the page's own domain.
const base = (process.env.API_URL || "").replace(/\/+$/, "");

// Resolves to null when a successful reply has no usable JSON. A refused request
// throws an error whose `reason` is the API's own message, if it sent one.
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
    throw Object.assign(new Error(`HTTP ${response.status}`), { reason: data?.message });
  return data;
}
