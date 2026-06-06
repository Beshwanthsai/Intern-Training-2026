// js/app.js
import { renderTickets, attachUIHandlers } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  renderTickets();
  attachUIHandlers();
});
