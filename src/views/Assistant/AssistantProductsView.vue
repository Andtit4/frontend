<template>
  <ModernLayout
    page-title="Base de connaissances - Produits"
    :page-subtitle="assistant?.name || 'Chargement...'"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Header Card -->
      <div class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 rounded-2xl shadow-2xl p-8">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 class="text-3xl font-bold text-white mb-2">Gestion des produits</h2>
            <p class="text-purple-100">Gérez votre catalogue pour l'assistant IA</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <label class="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-4 rounded-xl transition flex items-center gap-3 shadow-lg hover:scale-105 whitespace-nowrap cursor-pointer">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              Importer Excel
              <input
                type="file"
                accept=".xlsx,.xls"
                class="hidden"
                @change="handleExcelImport"
                ref="excelInput"
              />
            </label>
            <button
              @click="openCreateModal"
              class="bg-white hover:bg-gray-100 text-[#9c1ffb] font-bold px-8 py-4 rounded-xl transition flex items-center gap-3 shadow-lg hover:scale-105 whitespace-nowrap"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Ajouter un produit
            </button>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div v-if="error" class="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
          <p class="text-red-900 font-bold">{{ error }}</p>
        </div>
      </div>

      <!-- Filters Card -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-bold text-gray-900">Filtres et recherche</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">🔍 Rechercher</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Rechercher un produit..."
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">📂 Catégorie</label>
            <input
              v-model="categoryFilter"
              type="text"
              placeholder="Filtrer par catégorie..."
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @change="loadProducts"
            />
          </div>
          <div>
            <label class="block text-sm font-bold text-gray-900 mb-2">📊 Statut</label>
            <select
              v-model="activeFilter"
              class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
              @change="loadProducts"
            >
              <option value="">🟢 Tous les produits</option>
              <option value="true">✅ Actifs uniquement</option>
              <option value="false">❌ Inactifs uniquement</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement des produits...</p>
      </div>

      <!-- Products Grid -->
      <div v-else-if="products.length > 0">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">📦 Catalogue des produits</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="product in products"
              :key="product._id"
              class="group bg-gradient-to-br from-white to-purple-50 rounded-2xl border-2 border-purple-100 overflow-hidden hover:shadow-2xl hover:border-[#9c1ffb] transition-all duration-300"
            >
              <!-- Image -->
              <div class="h-56 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                <img
                  v-if="product.images && product.images.length > 0"
                  :src="product.images[0]"
                  :alt="product.name"
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div v-else class="flex items-center justify-center h-full">
                  <svg class="w-20 h-20 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                </div>
                <span
                  v-if="!product.isActive"
                  class="absolute top-3 right-3 bg-gradient-to-r from-red-500 to-pink-600 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-lg"
                >
                  ❌ Inactif
                </span>
                <span
                  v-else
                  class="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-lg"
                >
                  ✅ Actif
                </span>
              </div>

              <!-- Content -->
              <div class="p-6">
                <div class="flex items-start justify-between mb-3">
                  <h3 class="text-xl font-bold text-gray-900 flex-1">{{ product.name }}</h3>
                  <span v-if="product.price" class="text-2xl font-bold text-[#9c1ffb] ml-3 whitespace-nowrap">
                    {{ product.price }}{{ product.currency || 'EUR' }}
                  </span>
                </div>
                
                <p v-if="product.description" class="text-gray-600 text-sm mb-4 line-clamp-2">
                  {{ product.description }}
                </p>

                <div class="flex items-center justify-between text-sm mb-4">
                  <span v-if="product.category" class="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 rounded-xl font-bold">
                    {{ product.category }}
                  </span>
                  <span v-if="product.stock !== undefined" class="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-xl font-bold">
                    📦 {{ product.stock }}
                  </span>
                </div>

                <!-- Actions -->
                <div class="flex gap-3 mt-4">
                  <button
                    @click="openEditModal(product)"
                    class="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-bold px-4 py-3 rounded-xl transition shadow-lg hover:scale-105"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    @click="deleteProduct(product)"
                    class="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-bold px-4 py-3 rounded-xl transition shadow-lg hover:scale-105"
                  >
                    🗑️ Supprimer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="pagination.pages > 1" class="flex justify-center gap-3">
          <button
            v-for="page in pagination.pages"
            :key="page"
            @click="changePage(page)"
            :class="page === pagination.page ? 'bg-gradient-to-r from-[#9c1ffb] to-purple-600 text-white shadow-2xl scale-110' : 'bg-white text-gray-700 hover:bg-gray-50'"
            class="px-6 py-3 rounded-xl border-2 font-bold transition-all duration-300 hover:scale-105"
          >
            {{ page }}
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="bg-white rounded-2xl shadow-xl border border-gray-100 p-20 text-center">
        <div class="w-32 h-32 mx-auto bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mb-8">
          <svg class="w-16 h-16 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
          </svg>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-4">Aucun produit</h3>
        <p class="text-gray-600 mb-8 text-lg">Commencez par ajouter votre premier produit au catalogue</p>
        <button
          @click="openCreateModal"
          class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white font-bold px-10 py-5 rounded-xl transition shadow-2xl shadow-purple-500/30 hover:scale-105 text-lg"
        >
          <span class="flex items-center gap-3">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Ajouter un produit
          </span>
        </button>
      </div>

      <!-- Create/Edit Modal -->
      <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-60 overflow-y-auto h-full w-full flex items-center justify-center z-50 backdrop-blur-sm" @click.self="closeModal">
        <div class="bg-white rounded-3xl shadow-2xl p-8 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto border-4 border-[#9c1ffb] animate-fade-in">
          <div class="flex justify-between items-start mb-8">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 bg-gradient-to-br from-[#9c1ffb] to-purple-600 rounded-2xl flex items-center justify-center">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-3xl font-bold text-gray-900">
                  {{ editingProduct ? '✏️ Modifier le produit' : '➕ Nouveau produit' }}
                </h3>
                <p class="text-sm text-gray-500 mt-1">Enrichissez votre catalogue</p>
              </div>
            </div>
            <button @click="closeModal" class="text-gray-400 hover:text-red-600 hover:rotate-90 transition-all duration-300">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveProduct" class="space-y-6">
            <div>
              <label class="block text-sm font-bold text-gray-900 mb-3">📦 Nom du produit *</label>
              <input
                v-model="form.name"
                type="text"
                required
                class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white text-lg"
                placeholder="iPhone 15 Pro"
              />
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-900 mb-3">📝 Description</label>
              <textarea
                v-model="form.description"
                rows="4"
                class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                placeholder="Description détaillée de votre produit..."
              ></textarea>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">💰 Prix</label>
                <input
                  v-model.number="form.price"
                  type="number"
                  step="0.01"
                  min="0"
                  class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white text-lg"
                  placeholder="1229.99"
                />
              </div>
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">💱 Devise</label>
                <select
                  v-model="form.currency"
                  class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white text-lg"
                >
                  <option value="EUR">€ EUR</option>
                  <option value="USD">$ USD</option>
                  <option value="GBP">£ GBP</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">📦 Stock disponible</label>
                <input
                  v-model.number="form.stock"
                  type="number"
                  min="0"
                  class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white text-lg"
                  placeholder="45"
                />
              </div>
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">📂 Catégorie</label>
                <input
                  v-model="form.category"
                  type="text"
                  class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white text-lg"
                  placeholder="Smartphones"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-900 mb-3">🏷️ SKU / Référence</label>
              <input
                v-model="form.sku"
                type="text"
                class="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white text-lg"
                placeholder="IPHONE15PRO-256GB"
              />
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-900 mb-3">🖼️ Images du produit</label>
              
              <!-- Zone d'upload drag & drop -->
              <div
                @drop.prevent="handleDrop"
                @dragover.prevent="isDragging = true"
                @dragleave.prevent="isDragging = false"
                :class="isDragging ? 'border-[#9c1ffb] bg-purple-50 scale-105' : 'border-gray-300 bg-gradient-to-br from-gray-50 to-blue-50'"
                class="border-4 border-dashed rounded-2xl p-10 text-center transition-all duration-300"
              >
                <div v-if="uploadingImages" class="py-6">
                  <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
                  <p class="text-lg font-bold text-gray-900 mt-4">Upload en cours...</p>
                </div>
                <div v-else>
                  <div class="w-20 h-20 mx-auto bg-gradient-to-br from-[#9c1ffb] to-purple-600 rounded-2xl flex items-center justify-center mb-4">
                    <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                    </svg>
                  </div>
                  <p class="text-base font-bold text-gray-900 mb-2">
                    Glissez vos images ici ou
                    <label class="text-[#9c1ffb] hover:text-purple-700 cursor-pointer underline">
                      parcourez vos fichiers
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        class="hidden"
                        @change="handleFileSelect"
                      />
                    </label>
                  </p>
                  <p class="text-sm text-gray-600 bg-white px-6 py-3 rounded-xl inline-block border-2 border-gray-200 font-medium">
                    PNG, JPG, GIF, WEBP jusqu'à 10MB
                  </p>
                </div>
              </div>

              <!-- Prévisualisation des images -->
              <div v-if="form.images && form.images.length > 0" class="mt-6 grid grid-cols-3 gap-4">
                <div
                  v-for="(image, index) in form.images"
                  :key="index"
                  class="relative group rounded-2xl overflow-hidden border-4 border-purple-200"
                >
                  <img :src="image" :alt="`Image ${index + 1}`" class="w-full h-40 object-cover group-hover:scale-110 transition-transform duration-300" />
                  <button
                    type="button"
                    @click="removeImage(index)"
                    class="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition shadow-lg hover:scale-110"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Option manuelle (URLs) -->
              <details class="mt-4 bg-blue-50 rounded-2xl p-4 border-2 border-blue-200">
                <summary class="text-sm font-bold text-blue-900 cursor-pointer hover:text-[#9c1ffb]">🔗 Ou ajouter des URLs d'images manuellement</summary>
                <textarea
                  v-model="imagesText"
                  rows="3"
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  class="w-full mt-3 px-4 py-3 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-[#9c1ffb] text-sm"
                  @blur="syncImagesFromText"
                ></textarea>
              </details>
            </div>

            <div class="flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 p-5 rounded-2xl border-2 border-green-200">
              <input
                v-model="form.isActive"
                type="checkbox"
                id="isActive"
                class="w-6 h-6 text-[#9c1ffb] border-gray-300 rounded-lg focus:ring-[#9c1ffb]"
              />
              <label for="isActive" class="text-base font-bold text-gray-900 cursor-pointer">✅ Produit actif (visible dans l'assistant)</label>
            </div>

            <div class="flex flex-col md:flex-row gap-4 pt-6 border-t-2 border-gray-200">
              <button
                type="submit"
                :disabled="saving"
                class="flex-1 bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 disabled:bg-gray-400 text-white font-bold px-8 py-5 rounded-xl transition shadow-2xl shadow-purple-500/30 hover:scale-105 text-lg"
              >
                <span v-if="!saving" class="flex items-center justify-center gap-2">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  {{ editingProduct ? 'Mettre à jour' : 'Enregistrer' }}
                </span>
                <span v-else class="flex items-center justify-center gap-2">
                  <svg class="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Enregistrement...
                </span>
              </button>
              <button
                type="button"
                @click="closeModal"
                class="flex-1 md:flex-initial border-2 border-gray-300 hover:bg-gray-100 hover:border-gray-400 text-gray-700 font-bold px-8 py-5 rounded-xl transition text-lg"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { productsApi, type Product, type ProductFormData } from '@/api/products.api';
import ModernLayout from '@/components/layout/ModernLayout.vue';
import { useAssistantsStore } from '@/stores/assistants';
import { assistantsApi, type Assistant } from '@/api';

const route = useRoute();
const assistantId = route.params.id as string;

// State
const loading = ref(true);
const saving = ref(false);
const importingExcel = ref(false);
const error = ref<string | null>(null);
const products = ref<Product[]>([]);
const assistant = ref<Assistant | null>(null);
const excelInput = ref<HTMLInputElement | null>(null);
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

async function handleExcelImport(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) return;

  const file = input.files[0];
  
  if (!confirm(`Importer les produits depuis "${file.name}" ?\n\nToutes les feuilles du fichier Excel seront analysées et les produits seront créés automatiquement.`)) {
    // Reset input
    if (excelInput.value) excelInput.value.value = '';
    return;
  }

  importingExcel.value = true;
  error.value = null;

  try {
    const response = await productsApi.importFromExcel(assistantId, file);
    
    if (response.success && response.data) {
      const { imported, total, errors } = response.data;
      
      let message = `✅ Import terminé !\n\n${imported} produit(s) importé(s) sur ${total}`;
      
      if (errors && errors.length > 0) {
        message += `\n\n⚠️ Erreurs (${errors.length}) :`;
        errors.slice(0, 5).forEach((err: any) => {
          message += `\n- Ligne ${err.row}: ${err.error}`;
        });
        if (errors.length > 5) {
          message += `\n... et ${errors.length - 5} autres erreurs`;
        }
      }
      
      alert(message);
      await loadProducts();
    } else {
      throw new Error(response.error || 'Erreur lors de l\'import');
    }
  } catch (err: any) {
    error.value = err.message;
    alert(`Erreur lors de l'import Excel :\n${err.message}`);
  } finally {
    importingExcel.value = false;
    // Reset input
    if (excelInput.value) excelInput.value.value = '';
  }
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

