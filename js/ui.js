// js/ui.js
import { getAllTickets, getTicketById, createTicket, updateTicket, deleteTicket } from './tickets.js';
import { validateTicketData } from './validation.js';

const tbody = document.getElementById('ticketsTbody');
const detailPanel = document.getElementById('detailPanel');
const modal = document.getElementById('ticketModal');
const form = document.getElementById('ticketForm');
const modalTitle = document.getElementById('modalTitle');
const formErrors = document.getElementById('formErrors');
const pageAlert = document.getElementById('pageAlert');
const allTicketsCount = document.getElementById('allTicketsCount');
const myTicketsCount = document.getElementById('myTicketsCount');
const openTicketsCount = document.getElementById('openTicketsCount');
const inProgressTicketsCount = document.getElementById('inProgressTicketsCount');
const closedTicketsCount = document.getElementById('closedTicketsCount');
let alertTimeout = null;

let activeFilter = 'all';

function normalizeStatus(status) {
  return String(status || '').trim().toLowerCase();
}

function isMyTicket(ticket) {
  const assignee = String(ticket.assignee || '').trim().toLowerCase();
  return assignee === 'me' || assignee === 'my tickets';
}

function getFilteredTickets(filter, tickets) {
  switch (filter) {
    case 'mine':
      return tickets.filter(isMyTicket);
    case 'open':
      return tickets.filter(ticket => normalizeStatus(ticket.status) === 'open');
    case 'in progress':
      return tickets.filter(ticket => normalizeStatus(ticket.status) === 'in progress');
    case 'closed':
      return tickets.filter(ticket => normalizeStatus(ticket.status) === 'closed');
    default:
      return tickets;
  }
}

function getVisibleTickets(filter = activeFilter, search = document.getElementById('searchInput').value) {
  const q = String(search || '').trim();
  let tickets = getAllTickets();

  tickets = getFilteredTickets(filter, tickets);

  if (!q) return tickets;
  if (/^[0-9]+$/.test(q)) {
    const ticket = getTicketById(Number(q));
    return ticket ? getFilteredTickets(filter, [ticket]) : [];
  }

  const lower = q.toLowerCase();
  return tickets.filter(ticket =>
    ticket.subject.toLowerCase().includes(lower) ||
    (ticket.assignee || '').toLowerCase().includes(lower)
  );
}

function updateSidebarCounts() {
  const tickets = getAllTickets();
  const counts = {
    all: tickets.length,
    mine: tickets.filter(isMyTicket).length,
    open: tickets.filter(ticket => normalizeStatus(ticket.status) === 'open').length,
    inProgress: tickets.filter(ticket => normalizeStatus(ticket.status) === 'in progress').length,
    closed: tickets.filter(ticket => normalizeStatus(ticket.status) === 'closed').length
  };

  if (allTicketsCount) allTicketsCount.textContent = String(counts.all);
  if (myTicketsCount) myTicketsCount.textContent = String(counts.mine);
  if (openTicketsCount) openTicketsCount.textContent = String(counts.open);
  if (inProgressTicketsCount) inProgressTicketsCount.textContent = String(counts.inProgress);
  if (closedTicketsCount) closedTicketsCount.textContent = String(counts.closed);
}

export function renderTickets(filter = '') {
  activeFilter = filter || activeFilter || 'all';
  const list = getVisibleTickets(activeFilter);
  tbody.innerHTML = '';
  list.forEach(t => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${t.id}</td>
      <td>${escapeHtml(t.subject)}</td>
      <td>${t.status}</td>
      <td>${t.priority}</td>
      <td>${escapeHtml(t.assignee)}</td>
      <td>
        <button data-action="view" data-id="${t.id}">View</button>
        <button data-action="edit" data-id="${t.id}">Edit</button>
        <button data-action="delete" data-id="${t.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  updateSidebarCounts();
  updateActiveFilterChip();
}

export function showDetails(id) {
  const t = getTicketById(id);
  if (!t) { detailPanel.innerHTML = '<p>Ticket not found</p>'; return; }
  detailPanel.innerHTML = `
    <h3>${escapeHtml(t.subject)}</h3>
    <p><strong>Status:</strong> ${t.status}</p>
    <p><strong>Priority:</strong> ${t.priority}</p>
    <p><strong>Assignee:</strong> ${escapeHtml(t.assignee)}</p>
    <p><strong>Description:</strong></p>
    <p>${escapeHtml(t.description)}</p>
    <p class="muted">Created: ${new Date(t.createdAt).toLocaleString()}</p>
  `;
}

export function openForm(mode = 'create', ticket = null) {
  modal.setAttribute('aria-hidden', 'false');
  modalTitle.textContent = mode === 'create' ? 'New Ticket' : 'Edit Ticket';
  formErrors.textContent = '';
  if (mode === 'edit' && ticket) {
    form.ticketId.value = ticket.id;
    form.subject.value = ticket.subject;
    form.description.value = ticket.description;
    form.status.value = ticket.status;
    form.priority.value = ticket.priority;
    form.assignee.value = ticket.assignee;
  } else {
    form.reset();
    form.ticketId.value = '';
  }
}

export function closeForm() {
  modal.setAttribute('aria-hidden', 'true');
  formErrors.textContent = '';
}

export function handleFormSubmit(event) {
  event.preventDefault();
  const data = {
    subject: form.subject.value,
    description: form.description.value,
    status: form.status.value,
    priority: form.priority.value,
    assignee: form.assignee.value
  };
  const errors = validateTicketData(data);
  if (errors.length) {
    formErrors.textContent = errors.join(' ');
    return;
  }
  const id = form.ticketId.value;
  if (id) {
    updateTicket(id, data);
    showAlert('Ticket updated successfully');
  } else {
    createTicket(data);
    showAlert('Ticket saved successfully');
  }
  closeForm();
  renderTickets(activeFilter);
}

export function handleTableClick(event) {
  const btn = event.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === 'view') showDetails(id);
  else if (action === 'edit') openForm('edit', getTicketById(id));
  else if (action === 'delete') {
    if (confirm('Delete ticket?')) {
      deleteTicket(id);
      renderTickets(activeFilter);
      detailPanel.innerHTML = '<p>Select a ticket to view details</p>';
      showAlert('Ticket deleted successfully');
    }
  }
}

export function attachUIHandlers() {
  document.getElementById('newTicketBtn').addEventListener('click', () => openForm('create'));
  document.getElementById('cancelBtn').addEventListener('click', closeForm);
  form.addEventListener('submit', handleFormSubmit);
  tbody.addEventListener('click', handleTableClick);
  document.getElementById('searchInput').addEventListener('input', () => renderTickets(activeFilter));
  document.querySelectorAll('.filter-chip').forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      renderTickets(activeFilter);
    });
  });
  updateSidebarCounts();
}

function updateActiveFilterChip() {
  document.querySelectorAll('.filter-chip').forEach(button => {
    const isActive = (button.dataset.filter || 'all') === activeFilter;
    button.classList.toggle('is-active', isActive);
  });
}

/* Utility */
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* Alert utility */
function showAlert(message, duration = 3000) {
  if (!pageAlert) return;
  pageAlert.textContent = message;
  pageAlert.setAttribute('data-visible', 'true');
  pageAlert.setAttribute('aria-hidden', 'false');
  if (alertTimeout) clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    pageAlert.setAttribute('data-visible', 'false');
    pageAlert.setAttribute('aria-hidden', 'true');
  }, duration);
}
