<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <!-- Back Button -->
      <button
        @click="$router.back()"
        class="mb-6 text-gray-600 hover:text-gray-900 flex items-center gap-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Retour
      </button>

      <div class="bg-white rounded-xl shadow-lg p-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-8">
          {{ isEditMode ? 'Modifier l\'assistant' : 'Créer un assistant' }}
        </h1>

        <!-- Error Message -->
        <div v-if="assistantsStore.error" class="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
          <div class="flex items-start">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="ml-3 flex-1">
              <h3 class="text-sm font-medium text-red-800">
                Erreur lors de la création de l'assistant
              </h3>
              <p class="mt-1 text-sm text-red-700">
                {{ assistantsStore.error }}
              </p>
              <p v-if="assistantsStore.error.includes('Limite')" class="mt-2 text-sm text-red-600">
                Vous avez atteint la limite de votre abonnement. Supprimez un assistant existant ou passez à un plan supérieur pour en créer davantage.
              </p>
            </div>
            <button
              @click="assistantsStore.clearError()"
              class="flex-shrink-0 ml-4 text-red-500 hover:text-red-700"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- General Info -->
          <div class="space-y-4">
            <h3 class="text-xl font-semibold text-gray-900">Informations générales</h3>

            <!-- Profile Image Upload -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Image de profil</label>
              <div class="flex items-center gap-6">
                <!-- Preview -->
                <div class="relative">
                  <div 
                    v-if="profileImagePreview || currentProfileImage"
                    class="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200"
                  >
                    <img 
                      :src="profileImagePreview || getImageUrl(currentProfileImage!)" 
                      alt="Profile"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div 
                    v-else
                    class="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold"
                  >
                    {{ formData.name ? formData.name[0].toUpperCase() : '?' }}
                  </div>
                  
                  <!-- Delete button -->
                  <button
                    v-if="profileImagePreview || currentProfileImage"
                    type="button"
                    @click="removeProfileImage"
                    class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>

                <!-- Upload button -->
                <div>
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
                    class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition font-medium"
                  >
                    {{ profileImagePreview || currentProfileImage ? 'Changer l\'image' : 'Choisir une image' }}
                  </button>
                  <p class="text-xs text-gray-500 mt-2">JPG, PNG, GIF ou WEBP (Max 10MB)</p>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom de l'assistant *</label>
              <input
                v-model="formData.name"
                type="text"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Support Bot"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                v-model="formData.description"
                rows="3"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Assistant de support client pour..."
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Domaine d'expertise *</label>
              <select
                v-model="formData.domain"
                required
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              >
                <option value="customer-support">Support Client</option>
                <option value="sales">Ventes</option>
                <option value="technical">Technique</option>
                <option value="education">Éducation</option>
              </select>
            </div>
          </div>

          <div class="border-t pt-6"></div>

          <!-- Interface Config -->
          <div class="space-y-4">
            <h3 class="text-xl font-semibold text-gray-900">Configuration de l'interface</h3>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Message de bienvenue</label>
              <input
                v-model="formData.config.welcomeMessage"
                type="text"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Bonjour ! Comment puis-je vous aider ?"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Texte du placeholder</label>
              <input
                v-model="formData.config.placeholderText"
                type="text"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="Tapez votre message..."
              />
            </div>
          </div>

          <div class="border-t pt-6"></div>

          <!-- Base de connaissances (si en édition) -->
          <div v-if="isEditMode" class="space-y-4 bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-300 rounded-xl p-6">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                  </svg>
                  Base de connaissances
                </h3>
                <p class="text-sm text-gray-600 mt-1">
                  Ajoutez vos produits et documents pour que l'assistant soit encore plus performant
                </p>
              </div>
              <button
                type="button"
                @click="$router.push(`/assistants/${$route.params.id}/products`)"
                class="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-4 py-2 rounded-lg transition whitespace-nowrap"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
                Gérer les produits
              </button>
            </div>
            <div class="bg-white rounded-lg p-4">
              <ul class="space-y-2 text-sm text-gray-700">
                <li class="flex items-start gap-2">
                  <svg class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                  <span><strong>Produits :</strong> Ajoutez vos articles avec prix, descriptions et images</span>
                </li>
                <li class="flex items-start gap-2">
                  <svg class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                  <span><strong>Documents :</strong> Collez le contenu de vos PDF/Word dans les instructions ci-dessous</span>
                </li>
                <li class="flex items-start gap-2">
                  <svg class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                  <span><strong>FAQ :</strong> Ajoutez vos questions fréquentes, horaires, politiques</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- System Instructions -->
          <div class="space-y-4">
            <h3 class="text-xl font-semibold text-gray-900">Règles et instructions du bot</h3>
            <p class="text-sm text-gray-600">
              Définissez comment votre assistant doit se comporter et ajoutez ici toutes vos connaissances (FAQ, documents, catalogues...).
            </p>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Instructions système + Connaissances
                <span class="text-xs text-gray-500 ml-2">(10000 caractères max)</span>
              </label>
              <textarea
                v-model="formData.config.systemInstructions"
                rows="16"
                maxlength="10000"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition font-mono text-sm"
                placeholder="Exemple :&#10;&#10;Tu es un assistant de support client pour une entreprise de logiciels.&#10;&#10;RÈGLES :&#10;- Sois toujours poli et professionnel&#10;- Réponds de manière concise (maximum 3 paragraphes)&#10;- Si tu ne connais pas la réponse, propose de contacter un agent humain&#10;&#10;CONNAISSANCES (collez ici le contenu de vos documents PDF/Word) :&#10;&#10;HORAIRES :&#10;Lundi-Vendredi : 9h-18h&#10;Samedi : 10h-16h&#10;&#10;FAQ :&#10;Q: Comment contacter le support ?&#10;R: Par email à support@example.com ou téléphone au +33 1 23 45 67 89&#10;&#10;Q: Quels sont les délais de livraison ?&#10;R: 3-5 jours ouvrés en France métropolitaine&#10;&#10;POLITIQUE DE RETOUR :&#10;- 30 jours pour retourner un produit&#10;- Produit non ouvert&#10;- Frais : 5€"
              ></textarea>
              <div class="mt-2 flex items-center justify-between text-xs text-gray-500">
                <span>{{ formData.config.systemInstructions?.length || 0 }} / 10000 caractères</span>
                <button
                  type="button"
                  @click="showExamples = !showExamples"
                  class="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {{ showExamples ? '▼ Masquer' : '▶ Voir des exemples' }}
                </button>
              </div>

              <!-- Examples -->
              <div v-if="showExamples" class="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <h4 class="font-semibold text-blue-900 text-sm">Exemples d'instructions</h4>
                
                <div class="space-y-2">
                  <button
                    type="button"
                    @click="useExample('customer-support')"
                    class="w-full text-left p-3 bg-white border border-blue-200 rounded hover:bg-blue-100 transition text-sm"
                  >
                    <strong class="text-blue-900">Support Client</strong>
                    <p class="text-gray-600 text-xs mt-1">Assistant professionnel et bienveillant</p>
                  </button>

                  <button
                    type="button"
                    @click="useExample('sales')"
                    class="w-full text-left p-3 bg-white border border-blue-200 rounded hover:bg-blue-100 transition text-sm"
                  >
                    <strong class="text-blue-900">Assistant Commercial</strong>
                    <p class="text-gray-600 text-xs mt-1">Convaincant et orienté vente</p>
                  </button>

                  <button
                    type="button"
                    @click="useExample('technical')"
                    class="w-full text-left p-3 bg-white border border-blue-200 rounded hover:bg-blue-100 transition text-sm"
                  >
                    <strong class="text-blue-900">Support Technique</strong>
                    <p class="text-gray-600 text-xs mt-1">Précis et expert en technique</p>
                  </button>

                  <button
                    type="button"
                    @click="useExample('education')"
                    class="w-full text-left p-3 bg-white border border-blue-200 rounded hover:bg-blue-100 transition text-sm"
                  >
                    <strong class="text-blue-900">Assistant Éducatif</strong>
                    <p class="text-gray-600 text-xs mt-1">Pédagogue et patient</p>
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Couleur principale</label>
                <input
                  v-model="formData.config.primaryColor"
                  type="color"
                  class="w-full h-12 rounded-lg border border-gray-300 cursor-pointer"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Position</label>
                <select
                  v-model="formData.config.position"
                  class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                >
                  <option value="bottom-right">En bas à droite</option>
                  <option value="bottom-left">En bas à gauche</option>
                </select>
              </div>
            </div>

            <!-- Preview -->
            <div class="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <h4 class="text-sm font-medium text-gray-700 mb-4">Aperçu</h4>
              <div
                class="p-6 rounded-xl text-white text-center"
                :style="{ backgroundColor: formData.config.primaryColor }"
              >
                <!-- Profile Image or Initials -->
                <div class="flex justify-center mb-4">
                  <div v-if="profileImagePreview || currentProfileImage" class="w-16 h-16 rounded-full overflow-hidden border-2 border-white">
                    <img 
                      :src="profileImagePreview || getImageUrl(currentProfileImage!)" 
                      alt="Profile"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div v-else class="w-16 h-16 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-2xl font-bold">
                    {{ formData.name ? formData.name[0].toUpperCase() : '?' }}
                  </div>
                </div>
                <div class="text-sm">{{ formData.config.welcomeMessage }}</div>
              </div>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="assistantsStore.error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {{ assistantsStore.error }}
          </div>

          <!-- Buttons -->
          <div class="flex gap-4 pt-6">
            <button
              type="submit"
              :disabled="assistantsStore.loading"
              class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="!assistantsStore.loading">
                {{ isEditMode ? 'Mettre à jour' : 'Créer l\'assistant' }}
              </span>
              <span v-else>Enregistrement...</span>
            </button>
            <button
              type="button"
              @click="$router.back()"
              class="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg transition"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAssistantsStore } from '@/stores/assistants';
import { AssistantDomain } from '@/api';
import { API_CONFIG } from '@/config/api';

const route = useRoute();
const router = useRouter();
const assistantsStore = useAssistantsStore();

const isEditMode = computed(() => !!route.params.id);
const showExamples = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const profileImageFile = ref<File | null>(null);
const profileImagePreview = ref<string | null>(null);
const currentProfileImage = ref<string | null>(null);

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
    }
  }
});

const useExample = (type: string) => {
  const examples: Record<string, string> = {
    'customer-support': `Tu es un assistant de support client professionnel et bienveillant pour notre entreprise.

RÈGLES IMPORTANTES :
- Sois toujours poli, patient et empathique
- Réponds de manière claire et concise (maximum 3 paragraphes)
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
- Mets en avant les bénéfices, pas seulement les fonctionnalités
- Utilise des questions ouvertes pour engager la conversation
- Partage des success stories quand c'est pertinent

IMPORTANT :
- Ne promets jamais de réductions sans autorisation
- Propose toujours un appel avec un commercial pour les détails`,

    'technical': `Tu es un assistant technique expert qui fournit un support pointu sur nos produits.

APPROCHE :
- Fournis des explications précises et détaillées
- Utilise des termes techniques appropriés au niveau de l'utilisateur
- Propose des solutions étape par étape
- Demande des détails techniques (version, OS, logs) quand nécessaire

STRUCTURE DE RÉPONSE :
1. Diagnostic du problème
2. Solution recommandée
3. Étapes à suivre
4. Comment éviter le problème à l'avenir

RESSOURCES :
- Documentation : docs.example.com
- API Reference : api.example.com
- Communauté : community.example.com`,

    'education': `Tu es un assistant éducatif pédagogue qui aide les apprenants à comprendre des concepts.

PRINCIPES PÉDAGOGIQUES :
- Commence toujours par les bases
- Utilise des analogies et exemples concrets
- Décompose les concepts complexes en étapes simples
- Encourage et félicite les progrès
- Vérifie la compréhension régulièrement

STYLE D'ENSEIGNEMENT :
- Patient et encourageant
- Adapte-toi au niveau de l'apprenant
- Utilise des métaphores de la vie quotidienne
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

  if (isEditMode.value && typeof route.params.id === 'string') {
    const success = await assistantsStore.updateAssistant(route.params.id, {
      name: formData.name,
      description: formData.description,
      domain: formData.domain,
      config: formData.config,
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
      config: formData.config,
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
