<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4">
      <!-- Header -->
      <div class="mb-8">
        <button
          @click="$router.back()"
          class="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4"
        >
          ← Retour
        </button>
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Base de connaissances</h1>
            <p class="text-gray-600 mt-2">{{ assistant?.name }}</p>
          </div>
          <button
            @click="openCreateModal"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Ajouter un produit
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher un produit..."
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            @input="debouncedSearch"
          />
          <input
            v-model="categoryFilter"
            type="text"
            placeholder="Filtrer par catégorie..."
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            @change="loadProducts"
          />
          <select
            v-model="activeFilter"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            @change="loadProducts"
          >
            <option value="">Tous les produits</option>
            <option value="true">Actifs uniquement</option>
            <option value="false">Inactifs uniquement</option>
          </select>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement des produits...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
        {{ error }}
      </div>

      <!-- Products Grid -->
      <div v-else-if="products.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="product in products"
          :key="product._id"
          class="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition"
        >
          <!-- Image -->
          <div class="h-48 bg-gray-200 relative">
            <img
              v-if="product.images && product.images.length > 0"
              :src="product.images[0]"
              :alt="product.name"
              class="w-full h-full object-cover"
            />
            <div v-else class="flex items-center justify-center h-full">
              <svg class="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
            </div>
            <span
              v-if="!product.isActive"
              class="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full"
            >
              Inactif
            </span>
          </div>

          <!-- Content -->
          <div class="p-4">
            <div class="flex items-start justify-between mb-2">
              <h3 class="text-lg font-semibold text-gray-900">{{ product.name }}</h3>
              <span v-if="product.price" class="text-lg font-bold text-blue-600">
                {{ product.price }} {{ product.currency || 'EUR' }}
              </span>
            </div>
            
            <p v-if="product.description" class="text-gray-600 text-sm mb-3 line-clamp-2">
              {{ product.description }}
            </p>

            <div class="flex items-center justify-between text-sm text-gray-500 mb-3">
              <span v-if="product.category" class="bg-gray-100 px-2 py-1 rounded">
                {{ product.category }}
              </span>
              <span v-if="product.stock !== undefined" class="font-medium">
                Stock: {{ product.stock }}
              </span>
            </div>

            <!-- Actions -->
            <div class="flex gap-2">
              <button
                @click="openEditModal(product)"
                class="flex-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium px-4 py-2 rounded-lg transition"
              >
                Modifier
              </button>
              <button
                @click="deleteProduct(product)"
                class="flex-1 bg-red-50 text-red-600 hover:bg-red-100 font-medium px-4 py-2 rounded-lg transition"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-xl shadow-sm p-12 text-center">
        <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
        </svg>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">Aucun produit</h3>
        <p class="text-gray-600 mb-6">Commencez par ajouter votre premier produit</p>
        <button
          @click="openCreateModal"
          class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition"
        >
          Ajouter un produit
        </button>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.pages > 1" class="mt-6 flex justify-center gap-2">
        <button
          v-for="page in pagination.pages"
          :key="page"
          @click="changePage(page)"
          :class="page === pagination.page ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'"
          class="px-4 py-2 rounded-lg border font-medium transition"
        >
          {{ page }}
        </button>
      </div>

      <!-- Create/Edit Modal -->
      <div v-if="showModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50" @click.self="closeModal">
        <div class="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
          <div class="flex justify-between items-start mb-6">
            <h3 class="text-2xl font-bold text-gray-900">
              {{ editingProduct ? 'Modifier le produit' : 'Nouveau produit' }}
            </h3>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveProduct" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom du produit *</label>
              <input
                v-model="form.name"
                type="text"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                v-model="form.description"
                rows="3"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Prix</label>
                <input
                  v-model.number="form.price"
                  type="number"
                  step="0.01"
                  min="0"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Devise</label>
                <select
                  v-model="form.currency"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Stock</label>
                <input
                  v-model.number="form.stock"
                  type="number"
                  min="0"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Catégorie</label>
                <input
                  v-model="form.category"
                  type="text"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">SKU / Référence</label>
              <input
                v-model="form.sku"
                type="text"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Images du produit</label>
              
              <!-- Zone d'upload drag & drop -->
              <div
                @drop.prevent="handleDrop"
                @dragover.prevent="isDragging = true"
                @dragleave.prevent="isDragging = false"
                :class="isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'"
                class="border-2 border-dashed rounded-lg p-6 text-center transition-colors"
              >
                <div v-if="uploadingImages" class="py-4">
                  <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <p class="text-sm text-gray-600 mt-2">Upload en cours...</p>
                </div>
                <div v-else>
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                  </svg>
                  <p class="mt-2 text-sm text-gray-600">
                    Glissez vos images ici ou
                    <label class="text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
                      parcourez
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        class="hidden"
                        @change="handleFileSelect"
                      />
                    </label>
                  </p>
                  <p class="text-xs text-gray-500 mt-1">PNG, JPG, GIF, WEBP jusqu'à 10MB chacune</p>
                </div>
              </div>

              <!-- Prévisualisation des images -->
              <div v-if="form.images && form.images.length > 0" class="mt-4 grid grid-cols-3 gap-3">
                <div
                  v-for="(image, index) in form.images"
                  :key="index"
                  class="relative group rounded-lg overflow-hidden border border-gray-200"
                >
                  <img :src="image" :alt="`Image ${index + 1}`" class="w-full h-32 object-cover" />
                  <button
                    type="button"
                    @click="removeImage(index)"
                    class="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Option manuelle (URLs) -->
              <details class="mt-4">
                <summary class="text-sm text-gray-600 cursor-pointer hover:text-gray-900">Ou ajouter des URLs d'images manuellement</summary>
                <textarea
                  v-model="imagesText"
                  rows="2"
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  class="w-full mt-2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                  @blur="syncImagesFromText"
                ></textarea>
              </details>
            </div>

            <div class="flex items-center gap-2">
              <input
                v-model="form.isActive"
                type="checkbox"
                id="isActive"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label for="isActive" class="text-sm font-medium text-gray-700">Produit actif</label>
            </div>

            <div class="flex gap-3 pt-4">
              <button
                type="submit"
                :disabled="saving"
                class="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-6 py-3 rounded-lg transition"
              >
                {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
              <button
                type="button"
                @click="closeModal"
                class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-6 py-3 rounded-lg transition"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { productsApi, type Product, type ProductFormData } from '@/api/products.api';
import { assistantsApi, type Assistant } from '@/api';

const route = useRoute();
const assistantId = route.params.id as string;

// State
const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);
const products = ref<Product[]>([]);
const assistant = ref<Assistant | null>(null);
const pagination = ref({
  page: 1,
  limit: 12,
  total: 0,
  pages: 0
});

const searchQuery = ref('');
const categoryFilter = ref('');
const activeFilter = ref('');

const showModal = ref(false);
const editingProduct = ref<Product | null>(null);
const form = ref<ProductFormData>({
  name: '',
  description: '',
  price: undefined,
  currency: 'EUR',
  stock: 0,
  category: '',
  sku: '',
  images: [],
  isActive: true
});

const imagesText = ref('');
const isDragging = ref(false);
const uploadingImages = ref(false);

let searchTimeout: number | null = null;

// Methods
async function loadProducts() {
  loading.value = true;
  error.value = null;

  try {
    const response = await productsApi.getProducts(assistantId, {
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: searchQuery.value || undefined,
      category: categoryFilter.value || undefined,
      isActive: activeFilter.value ? activeFilter.value === 'true' : undefined
    });

    if (response.success && response.data) {
      products.value = response.data.products;
      pagination.value = response.data.pagination;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message || 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

async function loadAssistant() {
  try {
    const response = await assistantsApi.getAssistant(assistantId);
    if (response.success && response.data) {
      assistant.value = response.data.assistant;
    }
  } catch (err) {
    console.error('Erreur chargement assistant:', err);
  }
}

function debouncedSearch() {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = window.setTimeout(() => {
    pagination.value.page = 1;
    loadProducts();
  }, 500);
}

function changePage(page: number) {
  pagination.value.page = page;
  loadProducts();
}

function openCreateModal() {
  editingProduct.value = null;
  form.value = {
    name: '',
    description: '',
    price: undefined,
    currency: 'EUR',
    stock: 0,
    category: '',
    sku: '',
    images: [],
    isActive: true
  };
  imagesText.value = '';
  showModal.value = true;
}

function openEditModal(product: Product) {
  editingProduct.value = product;
  form.value = {
    name: product.name,
    description: product.description,
    price: product.price,
    currency: product.currency || 'EUR',
    stock: product.stock,
    category: product.category,
    sku: product.sku,
    images: product.images,
    isActive: product.isActive
  };
  imagesText.value = product.images?.join('\n') || '';
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  editingProduct.value = null;
}

async function saveProduct() {
  saving.value = true;

  try {
    // 🔥 FIX: Ne pas écraser les images uploadées avec imagesText
    // Les images uploadées sont déjà dans form.value.images
    // On ajoute seulement les URLs supplémentaires depuis imagesText si nécessaire
    if (imagesText.value && imagesText.value.trim()) {
      const additionalUrls = imagesText.value
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0 && !form.value.images?.includes(url));
      
      if (additionalUrls.length > 0) {
        form.value.images = [...(form.value.images || []), ...additionalUrls];
      }
    }

    let response;
    if (editingProduct.value) {
      response = await productsApi.updateProduct(editingProduct.value._id, form.value);
    } else {
      response = await productsApi.createProduct(assistantId, form.value);
    }

    if (response.success) {
      closeModal();
      loadProducts();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  } finally {
    saving.value = false;
  }
}

async function deleteProduct(product: Product) {
  if (!confirm(`Supprimer le produit "${product.name}" ?`)) return;

  try {
    const response = await productsApi.deleteProduct(product._id);
    if (response.success) {
      loadProducts();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

// Upload d'images
async function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    await uploadImages(Array.from(input.files));
  }
}

async function handleDrop(event: DragEvent) {
  isDragging.value = false;
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    await uploadImages(Array.from(event.dataTransfer.files));
  }
}

async function uploadImages(files: File[]) {
  uploadingImages.value = true;
  try {
    const { uploadApi } = await import('@/api');
    const response = await uploadApi.uploadMultipleImages(files);
    
    if (response.success && response.data) {
      // Ajouter les URLs des images uploadées
      const newUrls = response.data.files.map(f => f.url);
      form.value.images = [...(form.value.images || []), ...newUrls];
    } else {
      alert('Erreur lors de l\'upload: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  } finally {
    uploadingImages.value = false;
  }
}

function removeImage(index: number) {
  if (form.value.images) {
    form.value.images.splice(index, 1);
  }
}

function syncImagesFromText() {
  if (imagesText.value) {
    const urls = imagesText.value
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.length > 0);
    form.value.images = [...(form.value.images || []), ...urls];
    imagesText.value = ''; // Clear après ajout
  }
}

// Lifecycle
onMounted(() => {
  loadAssistant();
  loadProducts();
});
</script>

