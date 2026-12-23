export const base =
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ||
  (process.env.NODE_ENV === "production"
    ? "/api"
    : "http://127.0.0.1:5051/api");
export async function api(
  path: string,
  data?: unknown,
  method = data ? "POST" : "GET",
) {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + (localStorage.getItem("session") || ""),
    },
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
  });
  if (
    response.ok &&
    response.headers.get("content-type")?.includes("application/pdf")
  )
    return response.blob();
  const value = await response
    .json()
    .catch(() => ({ error: "Server unavailable" }));
  if (!response.ok) throw Error(value.error || "Request failed");
  return value;
}
export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
