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
          <!-- Bouton selon le domaine -->
          <button
            v-if="assistant?.domain === 'customer-support'"
            @click="openCreateQuestionModal"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Ajouter une question
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Chargement...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
        {{ error }}
      </div>

      <!-- Support Client: Questions de vérification -->
      <div v-if="assistant?.domain === 'customer-support'" class="mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Questions de vérification</h2>
        <!-- Questions List -->
        <div v-if="questions.length > 0" class="space-y-4">
          <div
            v-for="question in questions"
            :key="question._id"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-2">
                  <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {{ question.category }}
                  </span>
                  <span class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {{ getQuestionTypeLabel(question.type) }}
                  </span>
                  <span v-if="question.isRequired" class="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                    Obligatoire
                  </span>
                </div>
                <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ question.question }}</h3>
                <div v-if="question.options && question.options.length > 0" class="mt-3">
                  <p class="text-sm text-gray-600 mb-2">Options :</p>
                  <div class="flex flex-wrap gap-2">
                    <span
                      v-for="option in question.options"
                      :key="option.value"
                      class="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                    >
                      {{ option.label }}
                    </span>
                  </div>
                </div>
                <p v-if="question.aiInstructions" class="text-sm text-gray-600 mt-3 italic">
                  Instructions IA : {{ question.aiInstructions }}
                </p>
              </div>
              <div class="flex gap-2 ml-4">
                <button
                  @click="editQuestion(question)"
                  class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                </button>
                <button
                  @click="deleteQuestion(question)"
                  class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-12 bg-white rounded-xl shadow-sm">
          <svg class="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <p class="text-xl font-semibold text-gray-600 mb-4">Aucune question de vérification</p>
          <button
            @click="openCreateQuestionModal"
            class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Ajouter votre première question
          </button>
        </div>
      </div>

      <!-- Documents PDF (tous les domaines sauf Sales) -->
      <div v-if="assistant?.domain !== 'sales'">
        <h2 v-if="assistant?.domain === 'customer-support'" class="text-2xl font-bold text-gray-900 mb-6">Documents PDF</h2>
        <!-- Upload Zone -->
        <div class="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Ajouter un document PDF</h2>
          <div
            @drop.prevent="handleDrop"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            :class="isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'"
            class="border-2 border-dashed rounded-lg p-8 text-center transition-colors"
          >
            <div v-if="uploading" class="py-4">
              <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p class="text-sm text-gray-600 mt-2">Upload en cours...</p>
            </div>
            <div v-else>
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              <p class="mt-2 text-sm text-gray-600">
                Glissez votre PDF ici ou
                <label class="text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
                  parcourez
                  <input
                    type="file"
                    accept="application/pdf"
                    class="hidden"
                    @change="handleFileSelect"
                  />
                </label>
              </p>
              <p class="text-xs text-gray-500 mt-1">PDF jusqu'à 10MB</p>
            </div>
          </div>
        </div>

        <!-- Documents List -->
        <div v-if="documents.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="document in documents"
            :key="document._id"
            class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
          >
            <div class="flex items-start justify-between mb-4">
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-2">
                  <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                  </svg>
                  <div>
                    <h3 class="font-semibold text-gray-900">{{ document.originalName }}</h3>
                    <p class="text-sm text-gray-500">{{ formatFileSize(document.fileSize) }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2 mt-3">
                  <span
                    :class="document.isProcessed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'"
                    class="px-3 py-1 rounded-full text-xs font-medium"
                  >
                    {{ document.isProcessed ? 'Traité' : 'En attente' }}
                  </span>
                  <span class="text-xs text-gray-500">
                    {{ formatDate(document.createdAt) }}
                  </span>
                </div>
              </div>
              <button
                @click="deleteDocument(document)"
                class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-12 bg-white rounded-xl shadow-sm">
          <svg class="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
          </svg>
          <p class="text-xl font-semibold text-gray-600 mb-4">Aucun document PDF</p>
          <p class="text-gray-500">Uploadez votre premier document pour commencer</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAssistantsStore } from '@/stores/assistants';
import { knowledgeBaseApi, documentsApi, AssistantDomain } from '@/api';
import type { KnowledgeBaseItem, QuestionType } from '@/api/knowledge-base.api';
import type { EducationDocument } from '@/api/documents.api';

const route = useRoute();
const assistantsStore = useAssistantsStore();

const assistantId = computed(() => route.params.id as string);
const assistant = computed(() => assistantsStore.currentAssistant);

const loading = ref(false);
const error = ref<string | null>(null);
const questions = ref<KnowledgeBaseItem[]>([]);
const documents = ref<EducationDocument[]>([]);
const uploading = ref(false);
const isDragging = ref(false);

onMounted(async () => {
  await loadAssistant();
  if (assistant.value?.domain === 'customer-support') {
    await loadQuestions();
  }
  if (assistant.value?.domain !== 'sales') {
    await loadDocuments();
  }
});

async function loadAssistant() {
  await assistantsStore.fetchAssistantById(assistantId.value);
}

async function loadQuestions() {
  loading.value = true;
  error.value = null;
  try {
    const response = await knowledgeBaseApi.getAll(assistantId.value);
    if (response.success && response.data) {
      questions.value = response.data.items;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function loadDocuments() {
  loading.value = true;
  error.value = null;
  try {
    const response = await documentsApi.getDocuments(assistantId.value);
    if (response.success && response.data) {
      documents.value = response.data.documents;
    } else {
      error.value = response.error || 'Erreur lors du chargement';
    }
  } catch (err: any) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

function getQuestionTypeLabel(type: QuestionType): string {
  const labels = {
    text: 'Texte',
    choice: 'Choix multiple',
    yes_no: 'Oui/Non',
    number: 'Nombre',
    date: 'Date'
  };
  return labels[type] || type;
}

function openCreateQuestionModal() {
  // TODO: Implémenter le modal de création de question
  alert('Fonctionnalité à implémenter');
}

function editQuestion(question: KnowledgeBaseItem) {
  // TODO: Implémenter l'édition
  alert('Fonctionnalité à implémenter');
}

async function deleteQuestion(question: KnowledgeBaseItem) {
  if (!confirm(`Supprimer la question "${question.question}" ?`)) return;
  try {
    const response = await knowledgeBaseApi.delete(question._id);
    if (response.success) {
      await loadQuestions();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

async function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    await uploadDocument(input.files[0]);
  }
}

async function handleDrop(event: DragEvent) {
  isDragging.value = false;
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    const file = event.dataTransfer.files[0];
    if (file.type === 'application/pdf') {
      await uploadDocument(file);
    } else {
      alert('Seuls les fichiers PDF sont acceptés');
    }
  }
}

async function uploadDocument(file: File) {
  uploading.value = true;
  error.value = null;
  try {
    const response = await documentsApi.uploadDocument(assistantId.value, file);
    if (response.success) {
      await loadDocuments();
    } else {
      error.value = response.error || 'Erreur lors de l\'upload';
    }
  } catch (err: any) {
    error.value = err.message;
  } finally {
    uploading.value = false;
  }
}

async function deleteDocument(document: EducationDocument) {
  if (!confirm(`Supprimer le document "${document.originalName}" ?`)) return;
  try {
    const response = await documentsApi.deleteDocument(document._id);
    if (response.success) {
      await loadDocuments();
    } else {
      alert('Erreur: ' + (response.error || 'Erreur inconnue'));
    }
  } catch (err: any) {
    alert('Erreur: ' + err.message);
  }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
</script>



