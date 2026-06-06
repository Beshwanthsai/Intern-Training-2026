// js/storage.js
export function loadTickets(key = 'tickets') {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

export function saveTickets(tickets, key = 'tickets') {
  localStorage.setItem(key, JSON.stringify(tickets));
}
