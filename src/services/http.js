import { ApiError } from "./errors";
import { getToken } from "./session";
import { mockRequest } from "./mock/adapter";

const BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");
export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

function buildUrl(path, query) {
  const params = new URLSearchParams(
    Object.entries(query || {}).filter(([, value]) => value !== undefined && value !== "")
  ).toString();
  return `${BASE_URL}${path}${params ? `?${params}` : ""}`;
}

function parseError(status, text) {
  try {
    return new ApiError(status, JSON.parse(text).message || "Request failed.");
  } catch {
    return new ApiError(status, `Request failed with status ${status}.`);
  }
}

// fetch() cannot report upload progress, so file uploads go through XMLHttpRequest.
function upload(url, { method, body, headers, onUploadProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    Object.entries(headers).forEach(([key, value]) => xhr.setRequestHeader(key, value));
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onUploadProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(JSON.parse(xhr.responseText || "null"));
      else reject(parseError(xhr.status, xhr.responseText));
    };
    xhr.onerror = () => reject(new ApiError(0, "Could not reach the server. Check your connection."));
    xhr.send(body);
  });
}

// An expired or revoked token signs the user out wherever it is noticed.
export async function request(method, path, options = {}) {
  try {
    return await send(method, path, options);
  } catch (error) {
    if (error.status === 401 && getToken() && !path.startsWith("/api/auth/")) {
      window.dispatchEvent(new Event("hireflow:unauthorized"));
    }
    throw error;
  }
}

async function send(method, path, options) {
  const { body, query, onUploadProgress, responseType } = options;
  const token = getToken();

  if (USE_MOCK) return mockRequest(method, path, { body, query, token, onUploadProgress });

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";
  const url = buildUrl(path, query);

  if (onUploadProgress) return upload(url, { method, body, headers, onUploadProgress });

  let response;
  try {
    response = await fetch(url, { method, headers, body: isForm ? body : body && JSON.stringify(body) });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection.");
  }
  if (!response.ok) throw parseError(response.status, await response.text());
  if (responseType === "blob") return response.blob();
  return response.status === 204 ? null : response.json();
}
