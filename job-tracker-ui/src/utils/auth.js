const CLAIMS = {
  id: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier",
  email: "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
  role: "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
};

export function getToken() {
  return localStorage.getItem("token");
}

export function getUser() {
  const token = getToken();
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));

    // exp is in seconds; Date.now() is in milliseconds
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;

    return {
      id: payload[CLAIMS.id],
      email: payload[CLAIMS.email],
      role: payload[CLAIMS.role] || "User",
    };
  } catch {
    return null; // broken token
  }
}

export function isAdmin() {
  return getUser()?.role === "Admin";
}

export function logout() {
  localStorage.removeItem("token");
  window.location.href = "/";
}