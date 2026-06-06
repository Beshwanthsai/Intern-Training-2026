// js/validation.js
export function validateTicketData(data) {
  const errors = [];
  if (!data.subject || data.subject.trim() === '') errors.push('Subject is required.');
  if (!data.description || data.description.trim() === '') errors.push('Description is required.');
  const statuses = ['Open','In Progress','Closed'];
  const priorities = ['Low','Medium','High'];
  if (!statuses.includes(data.status)) errors.push('Invalid status.');
  if (!priorities.includes(data.priority)) errors.push('Invalid priority.');
  return errors;
}
