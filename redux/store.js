import { configureStore, createSlice, createAsyncThunk } from 'https://cdn.jsdelivr.net/npm/@reduxjs/toolkit/+esm';

const API_URL = 'https://fakestoreapi.com/products';

// Async Thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch products');
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (!response.ok) throw new Error('Failed to create product');
      const data = await response.json();
      // Since fake API always returns id: 21, we will handle unique ID mapping in reducer
      return { ...productData, ...data };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (!response.ok) throw new Error('Failed to update product');
      const data = await response.json();
      return { id, ...productData, ...data };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete product');
      await response.json();
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice
const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    toastMessage: null,
    toastType: null // 'success' | 'error'
  },
  reducers: {
    clearToast: (state) => {
      state.toastMessage = null;
      state.toastType = null;
    },
    triggerToast: (state, action) => {
      state.toastMessage = action.payload.message;
      state.toastType = action.payload.type;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
        state.toastMessage = `Error: ${action.payload}`;
        state.toastType = 'error';
      })
      // Create Product
      .addCase(createProduct.fulfilled, (state, action) => {
        // Handle fake API ID collision (it returns id: 21 for any creation)
        const maxId = state.items.reduce((max, item) => item.id > max ? item.id : max, 0);
        const newProduct = {
          ...action.payload,
          id: maxId + 1 // assign a locally unique ID
        };
        state.items.unshift(newProduct); // add to beginning
        state.toastMessage = `Product "${newProduct.title}" created successfully!`;
        state.toastType = 'success';
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.toastMessage = `Create failed: ${action.payload}`;
        state.toastType = 'error';
      })
      // Update Product
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === Number(action.payload.id));
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...action.payload };
        } else {
          // If product was created locally and has a custom ID (e.g. 21+), update it anyway
          const localIndex = state.items.findIndex(item => item.id === action.payload.id);
          if (localIndex !== -1) {
            state.items[localIndex] = { ...state.items[localIndex], ...action.payload };
          }
        }
        state.toastMessage = `Product "${action.payload.title}" updated successfully!`;
        state.toastType = 'success';
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.toastMessage = `Update failed: ${action.payload}`;
        state.toastType = 'error';
      })
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const idToDelete = action.payload;
        const deletedItem = state.items.find(item => item.id === idToDelete);
        const title = deletedItem ? deletedItem.title : 'Product';
        state.items = state.items.filter(item => item.id !== idToDelete);
        state.toastMessage = `Product "${title}" deleted successfully!`;
        state.toastType = 'success';
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.toastMessage = `Delete failed: ${action.payload}`;
        state.toastType = 'error';
      });
  }
});

export const { clearToast, triggerToast } = productsSlice.actions;

// Configure Store
export const store = configureStore({
  reducer: {
    products: productsSlice.reducer
  }
});
