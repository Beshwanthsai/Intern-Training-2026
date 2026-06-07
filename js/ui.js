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
let alertTimeout = null;

export function renderTickets(filter = '') {
  const q = String(filter || '').trim();
  let list = [];
  if (!q) {
    list = getAllTickets();
  } else if (/^[0-9]+$/.test(q)) {
    const t = getTicketById(Number(q));
    list = t ? [t] : [];
  } else {
    const lower = q.toLowerCase();
    list = getAllTickets().filter(t => 
      t.subject.toLowerCase().includes(lower) ||
      (t.assignee || '').toLowerCase().includes(lower)
    );
  }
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
  renderTickets(document.getElementById('searchInput').value);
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
      renderTickets(document.getElementById('searchInput').value);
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
  document.getElementById('searchInput').addEventListener('input', (e) => renderTickets(e.target.value));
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
