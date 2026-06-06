// js/tickets.js
import { loadTickets, saveTickets } from './storage.js';

let tickets = loadTickets();

function nextId() {
  return tickets.length ? Math.max(...tickets.map(t => t.id)) + 1 : 1001;
}

export function getAllTickets() {
  return tickets.slice(); // shallow copy
}

export function getTicketById(id) {
  return tickets.find(t => t.id === Number(id)) || null;
}

export function createTicket(data) {
  const ticket = {
    id: nextId(),
    subject: data.subject,
    description: data.description,
    status: data.status,
    priority: data.priority,
    assignee: data.assignee || '',
    createdAt: new Date().toISOString()
  };
  tickets.push(ticket);
  saveTickets(tickets);
  return ticket;
}

export function updateTicket(id, updates) {
  const idx = tickets.findIndex(t => t.id === Number(id));
  if (idx === -1) return null;
  tickets[idx] = { ...tickets[idx], ...updates };
  saveTickets(tickets);
  return tickets[idx];
}

export function deleteTicket(id) {
  const idx = tickets.findIndex(t => t.id === Number(id));
  if (idx === -1) return false;
  tickets.splice(idx, 1);
  saveTickets(tickets);
  return true;
}
