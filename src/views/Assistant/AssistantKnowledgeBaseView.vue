<template>
  <ModernLayout
    page-title="Base de connaissances"
    :page-subtitle="assistant?.name || 'Chargement...'"
    show-back-button
  >
    <div class="space-y-8">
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

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-6 font-medium text-lg">Chargement...</p>
      </div>

      <!-- Support Client: Questions de vérification -->
      <div v-if="assistant?.domain === 'customer-support'">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 p-8">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 class="text-3xl font-bold text-white mb-2">Questions de vérification</h2>
                <p class="text-purple-100">Configurez les questions pour qualifier vos leads</p>
              </div>
              <button
                @click="openCreateQuestionModal"
                class="bg-white hover:bg-gray-100 text-[#9c1ffb] font-bold px-6 py-3 rounded-xl transition flex items-center gap-2 shadow-lg hover:scale-105 whitespace-nowrap"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Ajouter une question
              </button>
            </div>
          </div>

          <div class="p-8">
            <!-- Questions List -->
            <div v-if="questions.length > 0" class="space-y-6">
              <div
                v-for="question in questions"
                :key="question._id"
                class="group bg-gradient-to-br from-white to-purple-50 rounded-2xl border-2 border-purple-100 p-6 hover:shadow-xl hover:border-[#9c1ffb] transition-all duration-300"
              >
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex flex-wrap items-center gap-2 mb-4">
                      <span class="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl text-sm font-bold shadow-md">
                        {{ question.category }}
                      </span>
                      <span class="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl text-sm font-bold shadow-md">
                        {{ getQuestionTypeLabel(question.type) }}
                      </span>
                      <span v-if="question.isRequired" class="px-4 py-2 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl text-sm font-bold shadow-md">
                        ⚠️ Obligatoire
                      </span>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">{{ question.question }}</h3>
                    <div v-if="question.options && question.options.length > 0" class="mt-4">
                      <p class="text-sm font-bold text-gray-700 mb-3">Options disponibles :</p>
                      <div class="flex flex-wrap gap-2">
                        <span
                          v-for="option in question.options"
                          :key="option.value"
                          class="px-3 py-2 bg-white border-2 border-purple-200 text-gray-900 rounded-xl text-sm font-medium hover:bg-purple-50 transition"
                        >
                          {{ option.label }}
                        </span>
                      </div>
                    </div>
                    <p v-if="question.aiInstructions" class="text-sm text-gray-600 mt-4 p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
                      <span class="font-bold text-blue-900">💡 Instructions IA :</span> {{ question.aiInstructions }}
                    </p>
                  </div>
                  <div class="flex gap-2 ml-4">
                    <button
                      @click="editQuestion(question)"
                      class="p-3 text-blue-600 hover:bg-blue-100 rounded-xl transition hover:scale-110"
                    >
                      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                    </button>
                    <button
                      @click="deleteQuestion(question)"
                      class="p-3 text-red-600 hover:bg-red-100 rounded-xl transition hover:scale-110"
                    >
                      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-20">
              <div class="w-32 h-32 mx-auto bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mb-6">
                <svg class="w-16 h-16 text-[#9c1ffb]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <p class="text-2xl font-bold text-gray-900 mb-3">Aucune question de vérification</p>
              <p class="text-gray-500 mb-6">Créez votre première question pour qualifier vos leads</p>
              <button
                @click="openCreateQuestionModal"
                class="bg-gradient-to-r from-[#9c1ffb] to-purple-600 hover:from-[#8a1ae0] hover:to-purple-700 text-white font-bold px-8 py-4 rounded-xl transition shadow-lg shadow-purple-500/30 hover:scale-105"
              >
                Ajouter votre première question
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Documents PDF (tous les domaines sauf Sales) -->
      <div v-if="assistant?.domain !== 'sales'">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div class="bg-gradient-to-r from-blue-500 to-cyan-600 p-8">
            <h2 class="text-3xl font-bold text-white mb-2">Documents PDF</h2>
            <p class="text-blue-100">Enrichissez votre assistant avec vos documents</p>
          </div>

          <div class="p-8">
            <!-- Upload Zone -->
            <div class="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <!-- PDF Upload -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                  </svg>
                  <span>Ajouter un PDF</span>
                </h3>
                <div
                  @drop.prevent="handleDrop"
                  @dragover.prevent="isDragging = true"
                  @dragleave.prevent="isDragging = false"
                  :class="isDragging ? 'border-red-500 bg-red-50 scale-105' : 'border-gray-300 bg-gradient-to-br from-red-50 to-pink-50'"
                  class="border-4 border-dashed rounded-2xl p-8 text-center transition-all duration-300"
                >
                  <div v-if="uploading" class="py-6">
                    <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-red-600"></div>
                    <p class="text-sm font-bold text-gray-900 mt-3">Upload...</p>
                  </div>
                  <div v-else>
                    <div class="w-16 h-16 mx-auto bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center mb-4">
                      <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                      </svg>
                    </div>
                    <p class="text-sm font-bold text-gray-900 mb-2">
                      Glissez votre PDF ou
                      <label class="text-red-600 hover:text-red-700 cursor-pointer underline">
                        parcourez
                        <input
                          type="file"
                          accept="application/pdf"
                          class="hidden"
                          @change="handleFileSelect"
                        />
                      </label>
                    </p>
                    <p class="text-xs text-gray-600 bg-white px-4 py-2 rounded-lg inline-block border border-gray-200 font-medium">
                      PDF jusqu'à 10MB
                    </p>
                  </div>
                </div>
              </div>

              <!-- Excel Upload -->
              <div>
                <h3 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  <span>Ajouter un Excel</span>
                </h3>
                <div
                  @drop.prevent="handleExcelDrop"
                  @dragover.prevent="isExcelDragging = true"
                  @dragleave.prevent="isExcelDragging = false"
                  :class="isExcelDragging ? 'border-green-500 bg-green-50 scale-105' : 'border-gray-300 bg-gradient-to-br from-green-50 to-emerald-50'"
                  class="border-4 border-dashed rounded-2xl p-8 text-center transition-all duration-300"
                >
                  <div v-if="uploadingExcel" class="py-6">
                    <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-green-600"></div>
                    <p class="text-sm font-bold text-gray-900 mt-3">Upload...</p>
                  </div>
                  <div v-else>
                    <div class="w-16 h-16 mx-auto bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4">
                      <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                      </svg>
                    </div>
                    <p class="text-sm font-bold text-gray-900 mb-2">
                      Glissez vos fichiers Excel ou
                      <label class="text-green-600 hover:text-green-700 cursor-pointer underline">
                        parcourez
                        <input
                          type="file"
                          accept=".xlsx,.xls,.xlsm"
                          multiple
                          class="hidden"
                          @change="handleExcelSelect"
                        />
                      </label>
                    </p>
                    <p class="text-xs text-gray-600 bg-white px-4 py-2 rounded-lg inline-block border border-gray-200 font-medium">
                      Excel (.xlsx, .xls) - Fichiers multiples acceptés - 20MB par fichier
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Documents List -->
            <div v-if="documents.length > 0">
              <h3 class="text-xl font-bold text-gray-900 mb-6">📚 Documents importés</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div
                  v-for="document in documents"
                  :key="document._id"
                  class="group bg-gradient-to-br from-white to-red-50 rounded-2xl border-2 border-red-200 p-6 hover:shadow-2xl hover:border-red-400 transition-all duration-300"
                >
                  <div class="flex items-start justify-between mb-4">
                    <div class="flex items-start gap-3 flex-1">
                      <div class="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                        </svg>
                      </div>
                      <div class="flex-1 min-w-0">
                        <h4 class="font-bold text-gray-900 truncate mb-1">{{ document.originalName }}</h4>
                        <p class="text-sm text-gray-600 font-medium">{{ formatFileSize(document.fileSize) }}</p>
                      </div>
                    </div>
                    <button
                      @click="deleteDocument(document)"
                      class="p-2 text-red-600 hover:bg-red-100 rounded-xl transition hover:scale-110 flex-shrink-0"
                    >
                      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  </div>
                  <div class="flex items-center gap-3 mt-4">
                    <span
                      :class="document.isProcessed ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' : 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white'"
                      class="px-4 py-2 rounded-xl text-xs font-bold shadow-md flex-shrink-0"
                    >
                      {{ document.isProcessed ? '✓ Traité' : '⏳ En attente' }}
                    </span>
                    <span class="text-xs text-gray-600 font-medium">
                      {{ formatDate(document.createdAt) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center py-20">
              <div class="w-32 h-32 mx-auto bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center mb-6">
                <svg class="w-16 h-16 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                </svg>
              </div>
              <p class="text-2xl font-bold text-gray-900 mb-3">Aucun document PDF</p>
              <p class="text-gray-500">Uploadez votre premier document pour enrichir la base de connaissances</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ModernLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAssistantsStore } from '@/stores/assistants';
import { knowledgeBaseApi, documentsApi, AssistantDomain } from '@/api';
import type { KnowledgeBaseItem, QuestionType } from '@/api/knowledge-base.api';
import type { EducationDocument } from '@/api/documents.api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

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
const uploadingExcel = ref(false);
const isExcelDragging = ref(false);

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

async function handleExcelSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    await uploadMultipleExcelDocuments(Array.from(input.files));
    // Reset input pour permettre le même fichier
    input.value = '';
  }
}

async function handleExcelDrop(event: DragEvent) {
  isExcelDragging.value = false;
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    const excelFiles = Array.from(event.dataTransfer.files).filter(file => 
      file.name.match(/\.(xlsx|xls|xlsm)$/i)
    );
    
    if (excelFiles.length === 0) {
      alert('Seuls les fichiers Excel (.xlsx, .xls, .xlsm) sont acceptés');
      return;
    }
    
    await uploadMultipleExcelDocuments(excelFiles);
  }
}

async function uploadMultipleExcelDocuments(files: File[]) {
  if (files.length === 0) return;
  
  uploadingExcel.value = true;
  error.value = null;
  
  let successCount = 0;
  let errorCount = 0;
  const errors: string[] = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    try {
      const response = await documentsApi.uploadExcelDocument(assistantId.value, file);
      if (response.success) {
        successCount++;
      } else {
        errorCount++;
        errors.push(`${file.name}: ${response.error || 'Erreur inconnue'}`);
      }
    } catch (err: any) {
      errorCount++;
      errors.push(`${file.name}: ${err.message}`);
    }
  }
  
  uploadingExcel.value = false;
  await loadDocuments();
  
  // Afficher le résumé
  let message = `✅ Import terminé !\n\n`;
  message += `${successCount} fichier(s) importé(s) avec succès sur ${files.length}\n`;
  
  if (errorCount > 0) {
    message += `\n⚠️ ${errorCount} erreur(s) :\n`;
    errors.forEach(err => {
      message += `- ${err}\n`;
    });
  }
  
  alert(message);
}

async function uploadExcelDocument(file: File) {
  uploadingExcel.value = true;
  error.value = null;
  try {
    const response = await documentsApi.uploadExcelDocument(assistantId.value, file);
    if (response.success) {
      await loadDocuments();
      alert('Fichier Excel importé avec succès ! Toutes les feuilles ont été traitées.');
    } else {
      error.value = response.error || 'Erreur lors de l\'import Excel';
    }
  } catch (err: any) {
    error.value = err.message;
    alert('Erreur lors de l\'import Excel: ' + err.message);
  } finally {
    uploadingExcel.value = false;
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



