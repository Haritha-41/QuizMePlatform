// js/clientId.js
export function getClientId() {
  const KEY = "saq_client_id_v1";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + "_" + Math.random().toString(16).slice(2);
    localStorage.setItem(KEY, id);
  }
  return id;
}
