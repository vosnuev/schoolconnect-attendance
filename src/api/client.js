async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || "요청을 처리하지 못했습니다.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export const recordsApi = {
  list: ({ date } = {}) => request(`/records${date ? `?date=${encodeURIComponent(date)}` : ""}`),
  create: (records) => request("/records", { method: "POST", body: records }),
  remove: (id) => request(`/records/${id}`, { method: "DELETE" }),
};

export const authApi = {
  me: () => request("/auth/me"),
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),
  logout: () => request("/auth/logout", { method: "POST" }),
};
