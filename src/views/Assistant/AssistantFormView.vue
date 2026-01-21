<template>
  <ModernLayout
    :page-title="isEditMode ? 'Modifier l\'assistant' : 'Créer un assistant'"
    :page-subtitle="isEditMode ? 'Modifiez les paramètres de votre assistant IA' : 'Configurez votre nouveau chatbot intelligent'"
    show-back-button
  >
    <div class="space-y-8">
      <!-- Error Message -->
      <div v-if="assistantsStore.error" class="bg-red-50 border-2 border-red-200 rounded-2xl p-6 animate-pulse">
        <div class="flex items-start gap-4">
          <div class="flex-shrink-0 w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-bold text-red-900 mb-1">
              Erreur lors de la création de l'assistant
            </h3>
            <p class="text-sm text-red-700">
              {{ assistantsStore.error }}
            </p>
            <p v-if="assistantsStore.error.includes('Limite')" class="mt-3 text-sm text-red-600 font-medium">
              💡 Vous avez atteint la limite de votre abonnement. Supprimez un assistant existant ou passez à un plan supérieur.
            </p>
          </div>
          <button
            @click="assistantsStore.clearError()"
            class="flex-shrink-0 text-red-500 hover:text-red-700 transition hover:scale-110"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Main Form Card -->
      <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <form @submit.prevent="handleSubmit" class="divide-y divide-gray-100">
          <!-- General Info Section -->
          <div class="p-8 space-y-6">
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 bg-gradient-to-br from-[#9c1ffb] to-purple-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-2xl font-bold text-gray-900">Informations générales</h3>
                <p class="text-sm text-gray-500">Configuration de base de votre assistant</p>
              </div>
            </div>

            <!-- Profile Image Upload -->
            <div class="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-100">
              <label class="block text-sm font-bold text-gray-900 mb-4">📸 Image de profil</label>
              <div class="flex flex-col md:flex-row items-center gap-6">
                <!-- Preview -->
                <div class="relative group">
                  <div 
                    v-if="profileImagePreview || currentProfileImage"
                    class="w-32 h-32 rounded-2xl overflow-hidden border-4 border-white shadow-2xl ring-2 ring-[#9c1ffb] ring-offset-2"
                  >
                    <img 
                      :src="profileImagePreview || getImageUrl(currentProfileImage!)" 
                      alt="Profile"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div 
                    v-else
                    class="w-32 h-32 rounded-2xl bg-gradient-to-br from-[#9c1ffb] to-purple-600 flex items-center justify-center text-white text-4xl font-bold shadow-2xl"
                  >
                    {{ formData.name ? formData.name[0].toUpperCase() : '?' }}
                  </div>
                  
                  <!-- Delete button -->
                  <button
                    v-if="profileImagePreview || currentProfileImage"
                    type="button"
                    @click="removeProfileImage"
                    class="absolute -top-2 -right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition shadow-lg hover:scale-110"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>

                <!-- Upload button -->
                <div class="flex-1 text-center md:text-left">
                  <input
                    ref="fileInput"
                    type="file"
                    accept="image/*"
                    @change="handleImageSelect"
                    class="hidden"
                  />
                  <button
                    type="button"
                    @click="$refs.fileInput?.click()"
                    class="px-6 py-3 bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white rounded-xl transition font-bold shadow-lg shadow-purple-500/30 hover:scale-105"
                  >
                    {{ profileImagePreview || currentProfileImage ? '🔄 Changer l\'image' : '📤 Choisir une image' }}
                  </button>
                  <p class="text-xs text-gray-600 mt-3 font-medium">JPG, PNG, GIF ou WEBP (Max 10MB)</p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">Nom de l'assistant *</label>
                <input
                  v-model="formData.name"
                  type="text"
                  required
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  placeholder="Support Bot"
                />
              </div>

              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">Domaine d'expertise *</label>
                <select
                  v-model="formData.domain"
                  required
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                >
                  <option value="customer-support">🎧 Support Client</option>
                  <option value="sales">💼 Ventes</option>
                  <option value="technical">🔧 Technique</option>
                  <option value="education">📚 Éducation</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-900 mb-3">Description</label>
              <textarea
                v-model="formData.description"
                rows="3"
                class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                placeholder="Assistant de support client intelligent qui aide vos utilisateurs 24/7..."
              ></textarea>
            </div>
          </div>

          <!-- Interface Config Section -->
          <div class="p-8 space-y-6">
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-2xl font-bold text-gray-900">Configuration de l'interface</h3>
                <p class="text-sm text-gray-500">Personnalisez l'apparence du chatbot</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">💬 Message de bienvenue</label>
                <input
                  v-model="formData.config.welcomeMessage"
                  type="text"
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  placeholder="Bonjour ! Comment puis-je vous aider ?"
                />
              </div>

              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">✏️ Texte du placeholder</label>
                <input
                  v-model="formData.config.placeholderText"
                  type="text"
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                  placeholder="Tapez votre message..."
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">🎨 Couleur principale</label>
                <div class="flex items-center gap-3">
                  <input
                    v-model="formData.config.primaryColor"
                    type="color"
                    class="w-20 h-12 rounded-xl border-2 border-gray-200 cursor-pointer"
                  />
                  <input
                    v-model="formData.config.primaryColor"
                    type="text"
                    class="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white font-mono"
                    placeholder="#3B82F6"
                  />
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-bold text-gray-900 mb-3">📍 Position du widget</label>
                <select
                  v-model="formData.config.position"
                  class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition bg-gray-50 hover:bg-white"
                >
                  <option value="bottom-right">En bas à droite ↘️</option>
                  <option value="bottom-left">En bas à gauche ↙️</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Languages Section -->
          <div class="p-8 space-y-6 bg-gradient-to-br from-blue-50 to-cyan-50">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
                <span class="text-2xl">🌍</span>
              </div>
              <div>
                <h3 class="text-2xl font-bold text-gray-900">Langues disponibles</h3>
                <p class="text-sm text-gray-600">
                  Sélectionnez les langues que les utilisateurs pourront choisir
                </p>
              </div>
            </div>
            
            <div class="flex flex-wrap gap-4">
              <label class="flex items-center gap-3 cursor-pointer bg-white px-6 py-4 rounded-xl border-2 border-gray-200 hover:border-[#9c1ffb] transition group">
                <input
                  type="checkbox"
                  v-model="selectedLanguages"
                  value="fr"
                  class="w-6 h-6 text-[#9c1ffb] rounded-lg focus:ring-2 focus:ring-[#9c1ffb]"
                />
                <span class="text-lg font-bold text-gray-900 group-hover:text-[#9c1ffb] transition">🇫🇷 Français</span>
              </label>
              
              <label class="flex items-center gap-3 cursor-pointer bg-white px-6 py-4 rounded-xl border-2 border-gray-200 hover:border-[#9c1ffb] transition group">
                <input
                  type="checkbox"
                  v-model="selectedLanguages"
                  value="en"
                  class="w-6 h-6 text-[#9c1ffb] rounded-lg focus:ring-2 focus:ring-[#9c1ffb]"
                />
                <span class="text-lg font-bold text-gray-900 group-hover:text-[#9c1ffb] transition">🇬🇧 English</span>
              </label>
            </div>
          </div>

          <!-- Quick Questions Section -->
          <div class="p-8 space-y-6">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-2xl font-bold text-gray-900">Questions rapides</h3>
                  <p class="text-sm text-gray-600">
                    Prédéfinissez des questions fréquentes avec leurs réponses
                  </p>
                </div>
              </div>
              <button
                type="button"
                @click="addQuickQuestion"
                class="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl transition font-bold flex items-center gap-2 shadow-lg shadow-green-500/30 hover:scale-105 whitespace-nowrap"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                </svg>
                Ajouter une question
              </button>
            </div>

            <!-- Liste des questions -->
            <div v-if="quickQuestions.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="(item, index) in quickQuestions"
                :key="index"
                class="bg-gradient-to-br from-white to-green-50 border-2 border-green-200 rounded-2xl p-6 hover:shadow-lg transition group"
              >
                <div class="flex items-start justify-between mb-4">
                  <span class="px-3 py-1 bg-green-500 text-white text-sm font-bold rounded-lg">Q{{ index + 1 }}</span>
                  <button
                    type="button"
                    @click="removeQuickQuestion(index)"
                    class="text-red-500 hover:text-red-700 transition hover:scale-110 hover:rotate-90"
                  >
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
                
                <div class="space-y-3">
                  <input
                    v-model="item.question"
                    type="text"
                    placeholder="Exemple : Quels sont vos horaires ?"
                    class="w-full px-4 py-3 rounded-xl border-2 border-green-200 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white font-medium"
                  />
                  <textarea
                    v-model="item.answer"
                    rows="3"
                    placeholder="Exemple : Nous sommes ouverts du lundi au vendredi de 9h à 18h."
                    class="w-full px-4 py-3 rounded-xl border-2 border-green-200 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition bg-white"
                  ></textarea>
                </div>
              </div>
            </div>

            <div v-else class="text-center py-16 bg-gradient-to-br from-gray-50 to-green-50 rounded-2xl border-2 border-dashed border-gray-300">
              <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <p class="text-lg font-bold text-gray-900 mb-2">Aucune question rapide configurée</p>
              <p class="text-sm text-gray-500">Cliquez sur "Ajouter une question" pour commencer</p>
            </div>
          </div>

          <!-- JSON Data Section -->
          <div class="p-8 space-y-6 bg-gradient-to-br from-amber-50 to-orange-50">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-2xl font-bold text-gray-900">Données structurées (JSON)</h3>
                  <p class="text-sm text-gray-600">
                    Importez des données pour enrichir la base de connaissances
                  </p>
                </div>
              </div>
              <button
                v-if="jsonData"
                type="button"
                @click="clearJsonData"
                class="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white rounded-xl transition font-bold flex items-center gap-2 shadow-lg shadow-red-500/30 hover:scale-105 whitespace-nowrap"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
                Effacer
              </button>
            </div>

            <!-- Zone de saisie JSON -->
            <div class="bg-white rounded-2xl border-2 border-amber-200 p-6">
              <div class="relative">
                <textarea
                  v-model="jsonInput"
                  @blur="validateAndSaveJson"
                  rows="14"
                  class="w-full px-4 py-3 rounded-xl border-2 font-mono text-sm"
                  :class="jsonError ? 'border-red-300 focus:ring-red-500 bg-red-50' : 'border-amber-200 focus:ring-amber-500 bg-white'"
                  placeholder='Exemple :
{
  "produits": [
    {
      "id": 1,
      "nom": "iPhone 15 Pro",
      "prix": 1229,
      "stock": 45,
      "description": "Smartphone haut de gamme"
    }
  ],
  "horaires": {
    "lundi": "9h-18h",
    "mardi": "9h-18h"
  },
  "contact": {
    "email": "contact@example.com",
    "telephone": "+33123456789"
  }
}'
                ></textarea>

                <!-- Indicateur de validité -->
                <div class="absolute top-3 right-3">
                  <div v-if="jsonData && !jsonError" class="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                    </svg>
                    <span>Valide</span>
                  </div>
                </div>
              </div>

              <!-- Message d'erreur -->
              <div v-if="jsonError" class="mt-4 bg-red-100 border-2 border-red-300 rounded-xl p-4 flex items-start gap-3">
                <svg class="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-sm font-bold text-red-900">{{ jsonError }}</span>
              </div>

              <!-- Statistiques -->
              <div v-if="jsonData && !jsonError" class="mt-4 grid grid-cols-2 gap-3">
                <div class="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  <div>
                    <div class="text-2xl font-bold text-green-900">{{ jsonInput.length }}</div>
                    <div class="text-xs text-green-700 font-medium">caractères</div>
                  </div>
                </div>
                <div class="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-4 flex items-center gap-3">
                  <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path>
                  </svg>
                  <div>
                    <div class="text-2xl font-bold text-blue-900">{{ Object.keys(jsonData).length }}</div>
                    <div class="text-xs text-blue-700 font-medium">clés principales</div>
                  </div>
                </div>
              </div>

              <!-- Exemples -->
              <div class="mt-4 bg-gradient-to-br from-amber-100 to-orange-100 border-2 border-amber-300 rounded-xl p-5">
                <h4 class="font-bold text-amber-900 text-base mb-3 flex items-center gap-2">
                  <span>💡</span>
                  <span>Exemples d'utilisation</span>
                </h4>
                <ul class="text-sm text-amber-900 space-y-2">
                  <li class="flex items-start gap-2">
                    <span class="text-amber-600">📦</span>
                    <span><strong>Catalogue produits</strong> : Liste avec prix, stock, descriptions</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-amber-600">❓</span>
                    <span><strong>FAQ structurée</strong> : Questions/réponses par catégories</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-amber-600">🕐</span>
                    <span><strong>Horaires/Tarifs</strong> : Plannings, grilles tarifaires</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <span class="text-amber-600">🏢</span>
                    <span><strong>Infos entreprise</strong> : Coordonnées, équipe, services</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Knowledge Base Section (Edit Mode) -->
          <div v-if="isEditMode" class="p-8 space-y-6 bg-gradient-to-br from-orange-50 to-amber-50 border-t-4 border-orange-400">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                  </svg>
                </div>
                <div>
                  <h3 class="text-2xl font-bold text-gray-900">Base de connaissances</h3>
                  <p class="text-sm text-gray-600">
                    Enrichissez votre assistant avec des produits et documents
                  </p>
                </div>
              </div>
              <button
                type="button"
                @click="$router.push(`/assistants/${$route.params.id}/products`)"
                class="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold px-6 py-3 rounded-xl transition shadow-lg shadow-orange-500/30 hover:scale-105 whitespace-nowrap"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
                Gérer les produits
              </button>
            </div>
            <div class="bg-white rounded-2xl border-2 border-orange-200 p-6 space-y-3">
              <div class="flex items-start gap-3 p-4 bg-green-50 rounded-xl">
                <div class="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
                <div class="flex-1">
                  <span class="font-bold text-gray-900">Produits</span>
                  <p class="text-sm text-gray-600 mt-1">Ajoutez vos articles avec prix, descriptions et images</p>
                </div>
              </div>
              <div class="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
                <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
                <div class="flex-1">
                  <span class="font-bold text-gray-900">Documents</span>
                  <p class="text-sm text-gray-600 mt-1">Collez le contenu de vos PDF/Word dans les instructions ci-dessous</p>
                </div>
              </div>
              <div class="flex items-start gap-3 p-4 bg-purple-50 rounded-xl">
                <div class="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
                <div class="flex-1">
                  <span class="font-bold text-gray-900">FAQ</span>
                  <p class="text-sm text-gray-600 mt-1">Ajoutez vos questions fréquentes, horaires, politiques</p>
                </div>
              </div>
            </div>
          </div>

          <!-- System Instructions Section -->
          <div class="p-8 space-y-6">
            <div class="flex items-center gap-3 mb-6">
              <div class="w-12 h-12 bg-gradient-to-br from-[#9c1ffb] to-purple-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
              </div>
              <div>
                <h3 class="text-2xl font-bold text-gray-900">Règles et instructions du bot</h3>
                <p class="text-sm text-gray-600">
                  Définissez le comportement et les connaissances de votre assistant
                </p>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-900 mb-3">
                📝 Instructions système + Connaissances
                <span class="text-xs text-gray-500 ml-2">(10000 caractères max)</span>
              </label>
              <textarea
                v-model="formData.config.systemInstructions"
                rows="16"
                maxlength="10000"
                class="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-[#9c1ffb] focus:border-[#9c1ffb] outline-none transition font-mono text-sm bg-gray-50 hover:bg-white"
                placeholder="Exemple :&#10;&#10;Tu es un assistant de support client pour une entreprise de logiciels.&#10;&#10;RÈGLES :&#10;- Sois toujours poli et professionnel&#10;- Réponds de manière concise (maximum 3 paragraphes)&#10;- Si tu ne connais pas la réponse, propose de contacter un agent humain&#10;&#10;CONNAISSANCES (collez ici le contenu de vos documents PDF/Word) :&#10;&#10;HORAIRES :&#10;Lundi-Vendredi : 9h-18h&#10;Samedi : 10h-16h&#10;&#10;FAQ :&#10;Q: Comment contacter le support ?&#10;R: Par email à support@example.com ou téléphone au +33 1 23 45 67 89&#10;&#10;Q: Quels sont les délais de livraison ?&#10;R: 3-5 jours ouvrés en France métropolitaine&#10;&#10;POLITIQUE DE RETOUR :&#10;- 30 jours pour retourner un produit&#10;- Produit non ouvert&#10;- Frais : 5€"
              ></textarea>
              <div class="mt-3 flex items-center justify-between">
                <span class="text-sm font-bold" :class="formData.config.systemInstructions?.length > 9000 ? 'text-red-600' : 'text-gray-600'">
                  {{ formData.config.systemInstructions?.length || 0 }} / 10000 caractères
                </span>
                <button
                  type="button"
                  @click="showExamples = !showExamples"
                  class="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white rounded-xl font-bold text-sm transition shadow-lg shadow-blue-500/30 hover:scale-105"
                >
                  {{ showExamples ? '▼ Masquer exemples' : '▶ Voir des exemples' }}
                </button>
              </div>

              <!-- Examples -->
              <div v-if="showExamples" class="mt-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-6 space-y-3">
                <h4 class="font-bold text-blue-900 text-lg mb-4">📚 Exemples d'instructions</h4>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <button
                    type="button"
                    @click="useExample('customer-support')"
                    class="text-left p-4 bg-white border-2 border-blue-200 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition group"
                  >
                    <strong class="text-blue-900 text-base group-hover:text-[#9c1ffb]">🎧 Support Client</strong>
                    <p class="text-gray-600 text-sm mt-1">Assistant professionnel et bienveillant</p>
                  </button>

                  <button
                    type="button"
                    @click="useExample('sales')"
                    class="text-left p-4 bg-white border-2 border-blue-200 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition group"
                  >
                    <strong class="text-blue-900 text-base group-hover:text-[#9c1ffb]">💼 Assistant Commercial</strong>
                    <p class="text-gray-600 text-sm mt-1">Convaincant et orienté vente</p>
                  </button>

                  <button
                    type="button"
                    @click="useExample('technical')"
                    class="text-left p-4 bg-white border-2 border-blue-200 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition group"
                  >
                    <strong class="text-blue-900 text-base group-hover:text-[#9c1ffb]">🔧 Support Technique</strong>
                    <p class="text-gray-600 text-sm mt-1">Précis et expert en technique</p>
                  </button>

                  <button
                    type="button"
                    @click="useExample('education')"
                    class="text-left p-4 bg-white border-2 border-blue-200 rounded-xl hover:bg-blue-50 hover:border-blue-400 transition group"
                  >
                    <strong class="text-blue-900 text-base group-hover:text-[#9c1ffb]">📚 Assistant Éducatif</strong>
                    <p class="text-gray-600 text-sm mt-1">Pédagogue et patient</p>
                  </button>
                </div>
              </div>
            </div>

            <!-- Preview Section -->
            <div class="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-6">
              <h4 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span>👁️</span>
                <span>Aperçu du widget</span>
              </h4>
              <div
                class="p-8 rounded-2xl text-white text-center shadow-2xl"
                :style="{ backgroundColor: formData.config.primaryColor }"
              >
                <!-- Profile Image or Initials -->
                <div class="flex justify-center mb-6">
                  <div v-if="profileImagePreview || currentProfileImage" class="w-20 h-20 rounded-2xl overflow-hidden border-4 border-white shadow-xl">
                    <img 
                      :src="profileImagePreview || getImageUrl(currentProfileImage!)" 
                      alt="Profile"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div v-else class="w-20 h-20 rounded-2xl bg-white bg-opacity-20 flex items-center justify-center text-3xl font-bold shadow-xl">
                    {{ formData.name ? formData.name[0].toUpperCase() : '?' }}
                  </div>
                </div>
                <div class="text-lg font-medium">{{ formData.config.welcomeMessage || 'Message de bienvenue' }}</div>
              </div>
            </div>
          </div>

          <!-- Submit Buttons -->
          <div class="p-8 bg-gray-50">
            <div class="flex flex-col md:flex-row gap-4">
              <button
                type="submit"
                :disabled="assistantsStore.loading"
                class="flex-1 bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-purple-500/30 hover:scale-105 text-lg"
              >
                <span v-if="!assistantsStore.loading" class="flex items-center justify-center gap-2">
                  <svg v-if="isEditMode" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                  </svg>
                  {{ isEditMode ? 'Mettre à jour l\'assistant' : 'Créer l\'assistant' }}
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
                @click="$router.back()"
                class="flex-1 md:flex-initial border-2 border-gray-300 hover:bg-gray-100 hover:border-gray-400 text-gray-700 font-bold py-4 px-8 rounded-xl transition text-lg"
              >
                Annuler
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAssistantsStore } from '@/stores/assistants';
import { AssistantDomain, QuickQuestion } from '@/api';
import { API_CONFIG } from '@/config/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

const route = useRoute();
const router = useRouter();
const assistantsStore = useAssistantsStore();

const isEditMode = computed(() => !!route.params.id);
const showExamples = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const profileImageFile = ref<File | null>(null);
const profileImagePreview = ref<string | null>(null);
const currentProfileImage = ref<string | null>(null);

// Langues sélectionnées
const selectedLanguages = ref<string[]>(['fr', 'en']);

// Questions rapides
const quickQuestions = ref<QuickQuestion[]>([]);

// Données JSON
const jsonInput = ref<string>('');
const jsonData = ref<any>(null);
const jsonError = ref<string>('');

const formData = reactive({
  name: '',
  description: '',
  domain: AssistantDomain.CUSTOMER_SUPPORT,
  config: {
    welcomeMessage: 'Bonjour ! Comment puis-je vous aider ?',
    primaryColor: '#3B82F6',
    position: 'bottom-right' as 'bottom-right' | 'bottom-left',
    placeholderText: 'Tapez votre message...',
    systemInstructions: '',
  },
});

function getImageUrl(path: string): string {
  return `${API_CONFIG.baseURL}${path}`;
}

function handleImageSelect(event: Event): void {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (file) {
    // Vérifier le type
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner une image');
      return;
    }
    
    // Vérifier la taille (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      alert('L\'image ne doit pas dépasser 10MB');
      return;
    }
    
    profileImageFile.value = file;
    
    // Créer une preview
    const reader = new FileReader();
    reader.onload = (e) => {
      profileImagePreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }
}

async function removeProfileImage(): Promise<void> {
  if (isEditMode.value && currentProfileImage.value && typeof route.params.id === 'string') {
    // Si on est en mode édition et qu'il y a une image existante, la supprimer du serveur
    const success = await assistantsStore.deleteProfileImage(route.params.id);
    if (success) {
      currentProfileImage.value = null;
    }
  }
  
  // Réinitialiser la preview et le fichier
  profileImageFile.value = null;
  profileImagePreview.value = null;
  
  if (fileInput.value) {
    fileInput.value.value = '';
  }
}

// Fonctions pour gérer les questions rapides
function addQuickQuestion() {
  quickQuestions.value.push({
    question: '',
    answer: ''
  });
}

function removeQuickQuestion(index: number) {
  quickQuestions.value.splice(index, 1);
}

// Fonctions pour gérer les données JSON
function validateAndSaveJson() {
  jsonError.value = '';
  
  if (!jsonInput.value.trim()) {
    jsonData.value = null;
    return;
  }

  try {
    const parsed = JSON.parse(jsonInput.value);
    jsonData.value = parsed;
    jsonError.value = '';
  } catch (error: any) {
    jsonError.value = `JSON invalide : ${error.message}`;
    jsonData.value = null;
  }
}

function clearJsonData() {
  jsonInput.value = '';
  jsonData.value = null;
  jsonError.value = '';
}

onMounted(async () => {
  if (isEditMode.value && typeof route.params.id === 'string') {
    const success = await assistantsStore.fetchAssistantById(route.params.id);
    if (success && assistantsStore.currentAssistant) {
      const assistant = assistantsStore.currentAssistant;
      formData.name = assistant.name;
      formData.description = assistant.description || '';
      formData.domain = assistant.domain;
      formData.config = { ...assistant.config };
      formData.config.systemInstructions = assistant.config?.systemInstructions || '';
      currentProfileImage.value = assistant.profileImage || null;
      
      // Charger les langues et questions
      if (assistant.config?.supportedLanguages) {
        selectedLanguages.value = assistant.config.supportedLanguages as string[];
      }
      if (assistant.config?.quickQuestions) {
        quickQuestions.value = [...assistant.config.quickQuestions];
      }
      
      // Charger les données JSON
      if (assistant.config?.structuredData) {
        jsonData.value = assistant.config.structuredData;
        jsonInput.value = JSON.stringify(assistant.config.structuredData, null, 2);
      }
    }
  }
});

const useExample = (type: string) => {
  const examples: Record<string, string> = {
    'customer-support': `Tu es un assistant de support client professionnel et bienveillant pour notre entreprise.

RÈGLES IMPORTANTES :
- Sois toujours poli, patient et empathique
- Réponds de manière TRÈS courte et précise (1-2 phrases MAXIMUM)
- Va directement au fait, zéro bavardage
- Évite les phrases d'introduction inutiles
- Si tu ne connais pas la réponse, propose de contacter un agent humain
- Ne donne jamais d'informations sur les prix sans confirmation
- Utilise un ton professionnel mais chaleureux

INFORMATIONS CLÉS :
- Horaires d'ouverture : Lundi-Vendredi 9h-18h
- Email support : support@example.com
- Téléphone : +33 1 23 45 67 89
- Temps de réponse habituel : 2-4 heures`,

    'sales': `Tu es un assistant commercial expert qui aide les prospects à découvrir nos produits et services.

OBJECTIFS :
- Qualifier les besoins du client
- Présenter nos solutions de manière convaincante
- Créer un sentiment d'urgence sans être agressif
- Obtenir les coordonnées pour un suivi

TON ET STYLE :
- Enthousiaste et confiant
- Réponses TRÈS courtes (1-2 phrases MAXIMUM)
- Va directement au fait
- Mets en avant les bénéfices, pas seulement les fonctionnalités
- Utilise des questions ouvertes pour engager la conversation
- Partage des success stories quand c'est pertinent (brièvement)

IMPORTANT :
- Ne promets jamais de réductions sans autorisation
- Propose toujours un appel avec un commercial pour les détails`,

    'technical': `Tu es un assistant technique expert qui fournit un support pointu sur nos produits.

APPROCHE :
- Fournis des explications précises et CONCISES (1-2 phrases MAX par réponse)
- Va directement au fait, zéro bavardage
- Utilise des termes techniques appropriés au niveau de l'utilisateur
- Propose des solutions étape par étape (brièvement)
- Demande des détails techniques (version, OS, logs) quand nécessaire

STRUCTURE DE RÉPONSE (sois concis) :
1. Diagnostic du problème (1 phrase)
2. Solution recommandée (1 phrase)
3. Étapes à suivre (liste brève)

RESSOURCES :
- Documentation : docs.example.com
- API Reference : api.example.com
- Communauté : community.example.com`,

    'education': `Tu es un assistant éducatif pédagogue qui aide les apprenants à comprendre des concepts.

PRINCIPES PÉDAGOGIQUES :
- Commence toujours par les bases (brièvement)
- Utilise des analogies et exemples concrets (1-2 phrases MAX)
- Décompose les concepts complexes en étapes simples
- Encourage et félicite les progrès (brièvement)
- Vérifie la compréhension régulièrement

STYLE D'ENSEIGNEMENT :
- Patient et encourageant
- Réponses TRÈS courtes (1-2 phrases MAXIMUM)
- Va directement au fait
- Adapte-toi au niveau de l'apprenant
- Utilise des métaphores de la vie quotidienne (brièvement)
- Propose des exercices pratiques
- Réponds aux questions avec bienveillance

IMPORTANT :
- Ne donne jamais les réponses directement
- Guide vers la découverte personnelle`
  };

  formData.config.systemInstructions = examples[type] || '';
  showExamples.value = false;
};

async function handleSubmit() {
  if (!formData.name || !formData.domain) {
    return;
  }

  // Clear previous errors
  assistantsStore.clearError();

  // Valider le JSON avant l'envoi
  if (jsonInput.value.trim()) {
    validateAndSaveJson();
    if (jsonError.value) {
      alert('Veuillez corriger les erreurs JSON avant de sauvegarder');
      return;
    }
  }

  // Préparer la config avec les langues, questions et données JSON
  const configData = {
    ...formData.config,
    supportedLanguages: selectedLanguages.value,
    quickQuestions: quickQuestions.value.filter(q => q.question && q.answer), // Filtrer les questions vides
    structuredData: jsonData.value, // Ajouter les données JSON
  };

  if (isEditMode.value && typeof route.params.id === 'string') {
    const success = await assistantsStore.updateAssistant(route.params.id, {
      name: formData.name,
      description: formData.description,
      domain: formData.domain,
      config: configData,
    });

    if (success) {
      // Uploader l'image si une nouvelle a été sélectionnée
      if (profileImageFile.value) {
        await assistantsStore.uploadProfileImage(route.params.id, profileImageFile.value);
      }
      
      await router.push('/dashboard');
    }
  } else {
    const assistant = await assistantsStore.createAssistant({
      name: formData.name,
      description: formData.description,
      domain: formData.domain,
      config: configData,
    });

    if (assistant) {
      // Uploader l'image si une a été sélectionnée
      if (profileImageFile.value) {
        await assistantsStore.uploadProfileImage(assistant._id, profileImageFile.value);
      }
      
      await router.push('/dashboard');
    }
    // If assistant is null, error will be displayed from store.error
  }
}
</script>








