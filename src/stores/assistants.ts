import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  assistantsApi,
  type Assistant,
  type CreateAssistantData,
  type UpdateAssistantData,
} from '@/api';

/**
 * Store des assistants
 */
export const useAssistantsStore = defineStore('assistants', () => {
  // State
  const assistants = ref<Assistant[]>([]);
  const currentAssistant = ref<Assistant | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const assistantCount = computed(() => assistants.value.length);
  const activeAssistants = computed(() =>
    assistants.value.filter((a) => a.isActive)
  );
  const publishedAssistants = computed(() =>
    assistants.value.filter((a) => a.isPublished)
  );

  /**
   * Récupérer tous les assistants
   */
  async function fetchAssistants(): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.getAll();
      
      if (response.success && response.data) {
        assistants.value = response.data.assistants;
        return true;
      }
      
      error.value = response.error || 'Erreur lors de la récupération des assistants';
      return false;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la récupération';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Récupérer un assistant par ID
   */
  async function fetchAssistantById(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.getById(id);
      
      if (response.success && response.data) {
        currentAssistant.value = response.data.assistant;
        return true;
      }
      
      error.value = response.error || 'Assistant non trouvé';
      return false;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la récupération';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Créer un nouvel assistant
   */
  async function createAssistant(data: CreateAssistantData): Promise<Assistant | null> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.create(data);
      
      if (response.success && response.data) {
        const newAssistant = response.data.assistant;
        assistants.value.push(newAssistant);
        return newAssistant;
      }
      
      error.value = response.error || 'Erreur lors de la création';
      return null;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la création';
      error.value = errorMessage;
      return null;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Mettre à jour un assistant
   */
  async function updateAssistant(
    id: string,
    data: UpdateAssistantData
  ): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.update(id, data);
      
      if (response.success && response.data) {
        const updatedAssistant = response.data.assistant;
        
        // Mettre à jour dans la liste
        const index = assistants.value.findIndex((a) => a._id === id);
        if (index !== -1) {
          assistants.value[index] = updatedAssistant;
        }
        
        // Mettre à jour l'assistant courant si c'est le même
        if (currentAssistant.value?._id === id) {
          currentAssistant.value = updatedAssistant;
        }
        
        return true;
      }
      
      error.value = response.error || 'Erreur lors de la mise à jour';
      return false;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la mise à jour';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Supprimer un assistant
   */
  async function deleteAssistant(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.delete(id);
      
      if (response.success) {
        // Retirer de la liste
        assistants.value = assistants.value.filter((a) => a._id !== id);
        
        // Réinitialiser l'assistant courant si c'est le même
        if (currentAssistant.value?._id === id) {
          currentAssistant.value = null;
        }
        
        return true;
      }
      
      error.value = response.error || 'Erreur lors de la suppression';
      return false;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la suppression';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Obtenir le code embed
   */
  async function getEmbedCode(id: string): Promise<string | null> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.getEmbedCode(id);
      
      if (response.success && response.data) {
        return response.data.embedCode;
      }
      
      error.value = response.error || 'Erreur lors de la génération du code';
      return null;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la génération';
      error.value = errorMessage;
      return null;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Réinitialiser les erreurs
   */
  function clearError(): void {
    error.value = null;
  }

  /**
   * Réinitialiser l'assistant courant
   */
  function clearCurrentAssistant(): void {
    currentAssistant.value = null;
  }

  /**
   * Uploader une image de profil
   */
  async function uploadProfileImage(id: string, file: File): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.uploadProfileImage(id, file);
      
      if (response.success && response.data) {
        // Mettre à jour l'assistant dans la liste
        const index = assistants.value.findIndex(a => a._id === id);
        if (index !== -1) {
          assistants.value[index] = response.data.assistant;
        }
        
        // Mettre à jour l'assistant courant si c'est le même
        if (currentAssistant.value?._id === id) {
          currentAssistant.value = response.data.assistant;
        }
        
        return true;
      }
      
      error.value = response.message || 'Erreur lors de l\'upload de l\'image';
      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'upload';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  /**
   * Supprimer l'image de profil
   */
  async function deleteProfileImage(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      const response = await assistantsApi.deleteProfileImage(id);
      
      if (response.success && response.data) {
        // Mettre à jour l'assistant dans la liste
        const index = assistants.value.findIndex(a => a._id === id);
        if (index !== -1) {
          assistants.value[index] = response.data.assistant;
        }
        
        // Mettre à jour l'assistant courant si c'est le même
        if (currentAssistant.value?._id === id) {
          currentAssistant.value = response.data.assistant;
        }
        
        return true;
      }
      
      error.value = response.message || 'Erreur lors de la suppression de l\'image';
      return false;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la suppression';
      error.value = errorMessage;
      return false;
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    assistants,
    currentAssistant,
    loading,
    error,
    
    // Getters
    assistantCount,
    activeAssistants,
    publishedAssistants,
    
    // Actions
    fetchAssistants,
    fetchAssistantById,
    createAssistant,
    updateAssistant,
    deleteAssistant,
    getEmbedCode,
    uploadProfileImage,
    deleteProfileImage,
    clearError,
    clearCurrentAssistant,
  };
});







