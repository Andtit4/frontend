<template>
  <v-card class="assistant-card" elevation="2" hover>
    <v-card-title class="d-flex align-center justify-space-between">
      <div class="d-flex align-center">
        <v-avatar
          :color="assistant.config.primaryColor"
          size="40"
          class="me-3"
        >
          <v-icon color="white">mdi-robot</v-icon>
        </v-avatar>
        <div>
          <div class="text-h6">{{ assistant.name }}</div>
          <v-chip
            :color="getDomainColor(assistant.domain)"
            size="x-small"
            variant="flat"
          >
            {{ getDomainLabel(assistant.domain) }}
          </v-chip>
        </div>
      </div>

      <v-menu>
        <template #activator="{ props }">
          <v-btn
            icon="mdi-dots-vertical"
            variant="text"
            size="small"
            v-bind="props"
          />
        </template>
        <v-list>
          <v-list-item @click="handleEdit">
            <template #prepend>
              <v-icon>mdi-pencil</v-icon>
            </template>
            <v-list-item-title>Modifier</v-list-item-title>
          </v-list-item>
          <v-list-item @click="handleEmbed">
            <template #prepend>
              <v-icon>mdi-code-tags</v-icon>
            </template>
            <v-list-item-title>Code embed</v-list-item-title>
          </v-list-item>
          <v-list-item @click="confirmDelete = true">
            <template #prepend>
              <v-icon color="error">mdi-delete</v-icon>
            </template>
            <v-list-item-title class="text-error">Supprimer</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-card-title>

    <v-card-text>
      <p class="text-body-2 text-medium-emphasis mb-4">
        {{ assistant.description || 'Aucune description' }}
      </p>

      <div class="d-flex align-center justify-space-between">
        <div>
          <v-chip
            v-if="assistant.isPublished"
            color="success"
            size="small"
            prepend-icon="mdi-check-circle"
            variant="flat"
          >
            Publié
          </v-chip>
          <v-chip v-else color="warning" size="small" variant="flat">
            Brouillon
          </v-chip>
        </div>

        <div class="text-body-2 text-medium-emphasis">
          <v-icon size="16" class="me-1">mdi-message</v-icon>
          {{ assistant.totalConversations }} conversations
        </div>
      </div>
    </v-card-text>

    <v-card-actions>
      <v-btn
        color="primary"
        variant="flat"
        block
        @click="handleEdit"
      >
        Gérer l'assistant
      </v-btn>
    </v-card-actions>

    <!-- Dialog de confirmation de suppression -->
    <v-dialog v-model="confirmDelete" max-width="500">
      <v-card>
        <v-card-title class="text-h6">
          Supprimer l'assistant ?
        </v-card-title>
        <v-card-text>
          Êtes-vous sûr de vouloir supprimer l'assistant <strong>{{ assistant.name }}</strong> ?
          Cette action est irréversible.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="confirmDelete = false">
            Annuler
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            :loading="assistantsStore.loading"
            @click="handleDelete"
          >
            Supprimer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog code embed -->
    <v-dialog v-model="showEmbedDialog" max-width="700">
      <v-card>
        <v-card-title class="text-h6">
          Code d'intégration
        </v-card-title>
        <v-card-text>
          <p class="mb-4">
            Copiez ce code et collez-le avant la balise <code>&lt;/body&gt;</code> de votre site web :
          </p>
          <v-textarea
            v-model="embedCode"
            readonly
            rows="10"
            variant="outlined"
            class="mb-3"
          />
          <v-btn
            color="primary"
            prepend-icon="mdi-content-copy"
            block
            @click="copyEmbedCode"
          >
            Copier le code
          </v-btn>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="showEmbedDialog = false">
            Fermer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAssistantsStore } from '@/stores/assistants';
import type { Assistant } from '@/api';
import { AssistantDomain } from '@/api';

interface Props {
  assistant: Assistant;
}

const props = defineProps<Props>();
const router = useRouter();
const assistantsStore = useAssistantsStore();

const confirmDelete = ref(false);
const showEmbedDialog = ref(false);
const embedCode = ref('');

function getDomainLabel(domain: AssistantDomain): string {
  const labels = {
    [AssistantDomain.CUSTOMER_SUPPORT]: 'Support',
    [AssistantDomain.SALES]: 'Ventes',
    [AssistantDomain.TECHNICAL]: 'Technique',
    [AssistantDomain.EDUCATION]: 'Éducation',
  };
  return labels[domain] || domain;
}

function getDomainColor(domain: AssistantDomain): string {
  const colors = {
    [AssistantDomain.CUSTOMER_SUPPORT]: 'blue',
    [AssistantDomain.SALES]: 'green',
    [AssistantDomain.TECHNICAL]: 'purple',
    [AssistantDomain.EDUCATION]: 'orange',
  };
  return colors[domain] || 'grey';
}

function handleEdit() {
  router.push(`/assistants/${props.assistant._id}/edit`);
}

async function handleEmbed() {
  const code = await assistantsStore.getEmbedCode(props.assistant._id);
  if (code) {
    embedCode.value = code;
    showEmbedDialog.value = true;
  }
}

async function handleDelete() {
  const success = await assistantsStore.deleteAssistant(props.assistant._id);
  if (success) {
    confirmDelete.value = false;
  }
}

async function copyEmbedCode() {
  try {
    await navigator.clipboard.writeText(embedCode.value);
    // Ajouter une notification de succès ici si nécessaire
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}
</script>

<style scoped>
.assistant-card {
  height: 100%;
  transition: transform 0.2s;
}

.assistant-card:hover {
  transform: translateY(-4px);
}

code {
  background-color: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
}
</style>













