// Turns any API error into a readable message
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) return data;           // e.g. "Email is already registered"
  if (data?.errors) return Object.values(data.errors).flat().join(" "); // validation errors (400)
  if (data?.title) return data.title;

  return fallback;
}