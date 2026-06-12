import { 
  store, 
  fetchProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  clearToast,
  triggerToast
} from './store.js';

// DOM Elements
const loadingSpinner = document.getElementById('loading-spinner');
const productGrid = document.getElementById('product-grid');
const emptyState = document.getElementById('empty-state');
const btnAddProduct = document.getElementById('btn-add-product');
const modalBackdrop = document.getElementById('product-modal-backdrop');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const productForm = document.getElementById('product-form');
const modalTitle = document.getElementById('modal-title');
const formProductId = document.getElementById('form-product-id');
const formTitle = document.getElementById('form-title');
const formPrice = document.getElementById('form-price');
const formCategory = document.getElementById('form-category');
const formImage = document.getElementById('form-image');
const formDescription = document.getElementById('form-description');
const toastContainer = document.getElementById('toast-container');

// Default placeholder image
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=400&q=80';

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
  store.dispatch(fetchProducts());
});

// Subscribe to store updates
let lastItems = [];
let lastStatus = 'idle';

store.subscribe(() => {
  const state = store.getState().products;
  
  // Handle Toast Notifications
  if (state.toastMessage) {
    showToast(state.toastMessage, state.toastType);
    store.dispatch(clearToast());
  }

  // Optimize rendering: only render if items or status has changed
  if (state.items !== lastItems || state.status !== lastStatus) {
    lastItems = state.items;
    lastStatus = state.status;
    render(state);
  }
});

// Toast Helper
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button style="background:none; border:none; color:inherit; font-size:1.2rem; cursor:pointer; margin-left:1rem;">&times;</button>
  `;

  // Close button inside toast
  toast.querySelector('button').addEventListener('click', () => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  });

  toastContainer.appendChild(toast);
  
  // Trigger transition
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto remove
  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

// Render UI based on state
function render(state) {
  // 1. Handle Loading Spinner
  if (state.status === 'loading') {
    loadingSpinner.style.display = 'flex';
    productGrid.style.display = 'none';
    emptyState.style.display = 'none';
    return;
  }

  loadingSpinner.style.display = 'none';

  // 2. Handle Failed State
  if (state.status === 'failed') {
    productGrid.style.display = 'none';
    emptyState.style.display = 'flex';
    emptyState.querySelector('h3').textContent = 'Error Loading Products';
    emptyState.querySelector('p').textContent = state.error || 'Please try again later.';
    return;
  }

  // 3. Handle Empty State
  if (state.items.length === 0) {
    productGrid.style.display = 'none';
    emptyState.style.display = 'flex';
    emptyState.querySelector('h3').textContent = 'No products found';
    emptyState.querySelector('p').textContent = 'Try adding a new product or checking your connection.';
    return;
  }

  // 4. Render Products Grid
  emptyState.style.display = 'none';
  productGrid.style.display = 'grid';
  productGrid.innerHTML = '';

  state.items.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-id', product.id);

    const price = typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(product.price).toFixed(2);
    const ratingRate = product.rating ? product.rating.rate : '4.0';
    const ratingCount = product.rating ? product.rating.count : '0';
    const imageUrl = product.image && product.image.trim() !== '' ? product.image : DEFAULT_IMAGE;

    card.innerHTML = `
      <div class="product-image-container">
        <img class="product-image" src="${imageUrl}" alt="${escapeHtml(product.title)}" onerror="this.src='${DEFAULT_IMAGE}'">
      </div>
      <div class="product-info">
        <div class="product-category">${escapeHtml(product.category)}</div>
        <h3 class="product-title" title="${escapeHtml(product.title)}">${escapeHtml(product.title)}</h3>
        <p class="product-desc">${escapeHtml(product.description)}</p>
        <div class="product-meta">
          <span class="product-price">$${price}</span>
          <span class="product-rating">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20" style="display:inline; vertical-align:text-bottom;">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
            </svg>
            ${ratingRate} (${ratingCount})
          </span>
        </div>
        <div class="product-actions">
          <button class="btn btn-secondary btn-sm btn-edit" data-id="${product.id}">
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
            </svg>
            Edit
          </button>
          <button class="btn btn-danger btn-sm btn-delete" data-id="${product.id}">
            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-9v6M1 4h22M4 7h16"></path>
            </svg>
            Delete
          </button>
        </div>
      </div>
    `;

    // Edit Event
    card.querySelector('.btn-edit').addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(product);
    });

    // Delete Event
    card.querySelector('.btn-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm(`Are you sure you want to delete "${product.title}"?`)) {
        store.dispatch(deleteProduct(product.id));
      }
    });

    productGrid.appendChild(card);
  });
}

// Modal Handlers
function openAddModal() {
  modalTitle.textContent = 'Add Product';
  productForm.reset();
  formProductId.value = '';
  modalBackdrop.classList.add('active');
}

function openEditModal(product) {
  modalTitle.textContent = 'Edit Product';
  formProductId.value = product.id;
  formTitle.value = product.title;
  formPrice.value = product.price;
  formCategory.value = product.category;
  formImage.value = product.image || '';
  formDescription.value = product.description;
  modalBackdrop.classList.add('active');
}

function closeModal() {
  modalBackdrop.classList.remove('active');
}

// Form Submit Handler
productForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const id = formProductId.value;
  const productData = {
    title: formTitle.value.trim(),
    price: parseFloat(formPrice.value),
    category: formCategory.value,
    image: formImage.value.trim() || DEFAULT_IMAGE,
    description: formDescription.value.trim()
  };

  if (id) {
    // Update operation
    store.dispatch(updateProduct({ id: Number(id) || id, productData }));
  } else {
    // Create operation
    productData.rating = { rate: 4.5, count: 1 };
    store.dispatch(createProduct(productData));
  }

  closeModal();
});

// Event Listeners for Modal controls
btnAddProduct.addEventListener('click', openAddModal);
btnCloseModal.addEventListener('click', closeModal);
btnCancelModal.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

// Utility: Escape HTML
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
