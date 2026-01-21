<template>
  <ModernLayout
    page-title="Intégration de l'assistant"
    :page-subtitle="assistant?.name || 'Chargement...'"
    show-back-button
  >
    <div class="space-y-4 sm:space-y-6 lg:space-y-8">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12 sm:py-16 lg:py-20">
        <div class="inline-block animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-4 border-gray-200 border-t-[#9c1ffb]"></div>
        <p class="text-gray-600 mt-4 sm:mt-6 font-medium text-base sm:text-lg">Chargement...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border-2 border-red-200 rounded-xl sm:rounded-2xl p-4 sm:p-6">
        <div class="flex items-center gap-3 sm:gap-4">
          <div class="w-10 h-10 sm:w-12 sm:h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 sm:w-6 sm:h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
          </div>
          <p class="text-red-900 font-bold text-sm sm:text-base break-words">{{ error }}</p>
        </div>
      </div>

      <!-- Integration Content -->
      <div v-else-if="assistant" class="space-y-4 sm:space-y-6 lg:space-y-8">
        <!-- Status Card -->
        <div class="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div :class="assistant.isPublished ? 'bg-gray-800' : 'bg-gray-600'" class="p-4 sm:p-6 lg:p-8">
            <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
              <div class="flex-1 min-w-0">
                <h2 class="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1 sm:mb-2">
                  {{ assistant.isPublished ? 'Assistant publié' : 'Assistant non publié' }}
                </h2>
                <p class="text-gray-300 text-sm sm:text-base">
                  {{ assistant.isPublished ? 'Votre assistant est prêt à être intégré' : 'Publiez votre assistant pour obtenir le code d\'intégration' }}
                </p>
              </div>
              <div class="w-full md:w-auto">
                <span
                  v-if="assistant.isPublished"
                  class="inline-flex items-center justify-center w-full md:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-white text-gray-800 rounded-lg font-semibold shadow-sm text-sm sm:text-base"
                >
                  Publié
                </span>
                <button
                  v-else
                  @click="publishAssistant"
                  :disabled="publishing"
                  class="w-full md:w-auto bg-white hover:bg-gray-50 text-gray-800 font-semibold px-6 sm:px-8 py-3 sm:py-4 rounded-lg transition disabled:opacity-50 shadow-sm hover:shadow-md text-sm sm:text-base"
                >
                  {{ publishing ? 'Publication...' : 'Publier maintenant' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="assistant.isPublished" class="space-y-4 sm:space-y-6 lg:space-y-8">
          <!-- Lien Direct Section -->
          <div class="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div class="bg-gray-800 p-4 sm:p-6 lg:p-8">
              <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div class="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg class="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                  </svg>
                </div>
                <div class="flex-1 min-w-0">
                  <h2 class="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-1">Méthode Recommandée : Lien Direct</h2>
                  <p class="text-gray-300 text-sm sm:text-base lg:text-lg">
                    Partagez ce lien pour que vos visiteurs discutent avec votre assistant
                  </p>
                </div>
              </div>
              
              <div class="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-300">
                <code class="block text-xs sm:text-sm lg:text-base font-mono text-gray-900 break-all mb-3 sm:mb-4 overflow-x-auto">
                  {{ directLink }}
                </code>
                <button
                  @click="copyDirectLink"
                  class="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-lg transition text-sm sm:text-base lg:text-lg font-semibold shadow-sm hover:shadow-md"
                >
                  {{ directLinkCopied ? 'Copié !' : 'Copier le lien' }}
                </button>
              </div>

              <div class="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
                <a
                  :href="directLink"
                  target="_blank"
                  class="flex-1 bg-white text-gray-800 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-gray-50 transition inline-flex items-center justify-center gap-2 sm:gap-3 border border-gray-300 shadow-sm hover:shadow-md text-sm sm:text-base lg:text-lg"
                >
                  <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                  </svg>
                  <span class="hidden sm:inline">Ouvrir le lien</span>
                  <span class="sm:hidden">Ouvrir</span>
                </a>
                <button
                  @click="testInDashboard"
                  class="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold transition border border-gray-600 shadow-sm hover:shadow-md text-sm sm:text-base lg:text-lg"
                >
                  Tester dans le dashboard
                </button>
              </div>

              <div class="mt-4 sm:mt-6 bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6">
                <h4 class="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                  Utilisations recommandées
                </h4>
                <ul class="space-y-1.5 sm:space-y-2 text-gray-700 text-sm sm:text-base">
                  <li class="flex items-start gap-2">
                    <svg class="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    <span>Ajoutez dans vos emails et newsletters</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <svg class="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path>
                    </svg>
                    <span>Partagez sur les réseaux sociaux</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <svg class="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                    </svg>
                    <span>Créez un QR code pour vos supports physiques</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <svg class="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                    </svg>
                    <span>Bouton "Chat avec nous" qui ouvre ce lien</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- API Key Section -->
          <div class="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div class="bg-gray-800 p-4 sm:p-6">
              <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path>
                </svg>
                <span>Clé API</span>
              </h2>
              <p class="text-gray-300 mt-1 sm:mt-2 text-sm sm:text-base">
                Authentifiez les requêtes de votre widget
              </p>
            </div>
            <div class="p-4 sm:p-6 lg:p-8">
              <div class="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-300 mb-4 sm:mb-6">
                <code class="block text-xs sm:text-sm lg:text-base font-mono text-gray-900 break-all font-semibold mb-3 sm:mb-4 overflow-x-auto">
                  {{ apiKey || 'Chargement...' }}
                </code>
                <button
                  @click="copyApiKey"
                  class="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 sm:px-6 py-3 sm:py-4 rounded-lg transition text-sm sm:text-base lg:text-lg font-semibold shadow-sm hover:shadow-md"
                >
                  {{ apiKeyCopied ? 'Copié !' : 'Copier la clé API' }}
                </button>
              </div>

              <div class="bg-amber-50 border border-amber-200 rounded-lg p-4 sm:p-6">
                <div class="flex items-start gap-3 sm:gap-4">
                  <div class="w-10 h-10 sm:w-12 sm:h-12 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg class="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                    </svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm sm:text-base font-bold text-amber-900 mb-1 sm:mb-2">Important - Sécurité</p>
                    <p class="text-xs sm:text-sm text-amber-800">
                      Gardez cette clé <strong>confidentielle</strong>. Ne la partagez jamais publiquement ou dans votre code front-end visible.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Widget Embed Code Section -->
          <div class="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div class="bg-gray-800 p-4 sm:p-6">
              <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                </svg>
                <span>Code d'intégration Widget</span>
              </h2>
              <p class="text-gray-300 mt-1 sm:mt-2 text-sm sm:text-base">
                Intégrez le chatbot sur votre site web en quelques secondes
              </p>
            </div>
            <div class="p-4 sm:p-6 lg:p-8">
              <div class="mb-4 sm:mb-6 bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6">
                <h4 class="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 flex items-center gap-2">
                  <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  <span>Où placer le code ?</span>
                </h4>
                <p class="text-gray-700 mb-2 sm:mb-3 text-sm sm:text-base">
                  Copiez le code ci-dessous et collez-le juste avant la balise de fermeture 
                  <code class="bg-white px-2 sm:px-3 py-0.5 sm:py-1 rounded font-mono text-xs sm:text-sm text-gray-800 border border-gray-300">&lt;/body&gt;</code> 
                  de votre site web.
                </p>
              </div>
              
              <div class="relative bg-gray-900 rounded-lg overflow-hidden shadow-lg border border-gray-700">
                <div class="absolute top-2 right-2 sm:top-4 sm:right-4 z-10">
                  <button
                    @click="copyEmbedCode"
                    class="bg-gray-800 hover:bg-gray-700 text-white px-3 sm:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-semibold transition shadow-sm hover:shadow-md"
                  >
                    <span class="hidden sm:inline">{{ embedCopied ? 'Copié !' : 'Copier' }}</span>
                    <span class="sm:hidden">{{ embedCopied ? '✓' : '📋' }}</span>
                  </button>
                </div>
                <pre class="p-4 sm:p-6 lg:p-8 overflow-x-auto text-xs sm:text-sm lg:text-base text-gray-100 font-mono"><code>{{ embedCode || 'Chargement...' }}</code></pre>
              </div>
            </div>
          </div>

          <!-- API REST Documentation -->
          <div class="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div class="bg-gray-800 p-4 sm:p-6">
              <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                <span>API REST - Intégration avancée</span>
              </h2>
              <p class="text-gray-300 mt-1 sm:mt-2 text-sm sm:text-base">
                Créez votre propre interface de chat personnalisée
              </p>
            </div>
            <div class="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
              <!-- Base URL -->
              <div>
                <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 flex items-center gap-2">
                  <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path>
                  </svg>
                  <span>URL de base</span>
                </h3>
                <code class="block bg-gray-50 p-3 sm:p-4 lg:p-5 rounded-lg border border-gray-300 text-xs sm:text-sm lg:text-base font-mono text-gray-900 font-semibold break-all overflow-x-auto">
                  {{ apiBaseUrl }}/api/v1/widget
                </code>
              </div>

              <!-- Headers Required -->
              <div>
                <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 flex items-center gap-2">
                  <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                  </svg>
                  <span>Header d'authentification</span>
                </h3>
                <code class="block bg-gray-50 p-3 sm:p-4 lg:p-5 rounded-lg border border-gray-300 text-xs sm:text-sm lg:text-base font-mono text-gray-900 font-semibold break-all overflow-x-auto">
                  x-api-key: {{ apiKey || 'VOTRE_API_KEY' }}
                </code>
              </div>

              <!-- Endpoints -->
              <div>
                <h3 class="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                  </svg>
                  <span>Endpoints disponibles</span>
                </h3>
                <div class="space-y-3 sm:space-y-4">
                  <div class="group bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6 hover:shadow-md transition">
                    <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <span class="bg-gray-800 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold">POST</span>
                      <code class="text-sm sm:text-base lg:text-lg font-mono font-semibold text-gray-900">/init</code>
                    </div>
                    <p class="text-sm sm:text-base text-gray-700 font-medium">Initialiser une nouvelle conversation</p>
                  </div>

                  <div class="group bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6 hover:shadow-md transition">
                    <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <span class="bg-gray-800 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold">POST</span>
                      <code class="text-sm sm:text-base lg:text-lg font-mono font-semibold text-gray-900">/message</code>
                    </div>
                    <p class="text-sm sm:text-base text-gray-700 font-medium mb-2 sm:mb-3">Envoyer un message</p>
                    <pre class="text-xs sm:text-sm bg-white p-3 sm:p-4 rounded-lg border border-gray-300 text-gray-800 font-mono overflow-x-auto">{ "conversationId": "...", "message": "Bonjour" }</pre>
                  </div>

                  <div class="group bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6 hover:shadow-md transition">
                    <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <span class="bg-gray-800 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold">POST</span>
                      <code class="text-sm sm:text-base lg:text-lg font-mono font-semibold text-gray-900">/message/stream</code>
                    </div>
                    <p class="text-sm sm:text-base text-gray-700 font-medium">Streaming temps réel (SSE)</p>
                  </div>

                  <div class="group bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6 hover:shadow-md transition">
                    <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      <span class="bg-gray-800 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold">GET</span>
                      <code class="text-sm sm:text-base lg:text-lg font-mono font-semibold text-gray-900">/config</code>
                    </div>
                    <p class="text-sm sm:text-base text-gray-700 font-medium">Configuration de l'assistant</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Test Integration -->
          <div class="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div class="bg-gray-800 p-4 sm:p-6">
              <h2 class="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <span>Test rapide de l'intégration</span>
              </h2>
              <p class="text-gray-300 mt-1 sm:mt-2 text-sm sm:text-base">
                Fichier HTML de test prêt à l'emploi
              </p>
            </div>
            <div class="p-4 sm:p-6 lg:p-8">
              <div class="mb-4 sm:mb-6 bg-gray-50 border border-gray-300 rounded-lg p-4 sm:p-6">
                <h4 class="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 flex items-center gap-2">
                  <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  <span>Comment tester ?</span>
                </h4>
                <ol class="text-gray-700 space-y-1.5 sm:space-y-2 list-decimal list-inside text-sm sm:text-base">
                  <li>Copiez le code HTML ci-dessous</li>
                  <li>Créez un fichier <code class="bg-white px-2 sm:px-3 py-0.5 sm:py-1 rounded font-mono text-xs sm:text-sm border border-gray-300">test.html</code></li>
                  <li>Collez le code et ouvrez le fichier dans votre navigateur</li>
                  <li>Le chatbot apparaîtra en bas à droite</li>
                </ol>
              </div>
              
              <div class="bg-gray-900 rounded-lg overflow-hidden shadow-lg border border-gray-700">
                <pre class="p-4 sm:p-6 lg:p-8 overflow-x-auto text-xs sm:text-sm lg:text-base text-gray-100 font-mono"><code>&lt;!DOCTYPE html&gt;
&lt;html lang="fr"&gt;
&lt;head&gt;
  &lt;meta charset="UTF-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1.0"&gt;
  &lt;title&gt;Test Dzidzoe Brain&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1 style="text-align: center; margin-top: 50px;"&gt;Ma Page de Test&lt;/h1&gt;
  &lt;p style="text-align: center; color: #666;"&gt;Le widget apparaîtra en bas à droite&lt;/p&gt;

  &lt;!-- Votre code d'intégration ici --&gt;
{{ embedCode }}
&lt;/body&gt;
&lt;/html&gt;</code></pre>
              </div>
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
import { apiClient } from '@/api/client';
import { API_CONFIG } from '@/config/api';
import ModernLayout from '@/components/layout/ModernLayout.vue';

interface Assistant {
  _id: string;
  name: string;
  isPublished: boolean;
  [key: string]: unknown;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const route = useRoute();
const assistantId = route.params.id as string;

const assistant = ref<Assistant | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const apiKey = ref<string>('');
const embedCode = ref<string>('');
const publishing = ref(false);
const apiKeyCopied = ref(false);
const embedCopied = ref(false);
const directLinkCopied = ref(false);

const apiBaseUrl = computed(() => `${API_CONFIG.baseURL}`);
const directLink = computed(() => `${API_CONFIG.baseURL}/api/v1/w/${assistantId}`);

async function loadAssistant() {
  try {
    loading.value = true;
    error.value = null;

    const response = await apiClient.get(`/assistants/${assistantId}`) as ApiResponse<{ assistant: Assistant }>;
    
    if (response.success && response.data) {
      assistant.value = response.data.assistant;

      // Si publié, charger l'API Key et le code embed
      if (assistant.value.isPublished) {
        await loadApiKey();
        await loadEmbedCode();
      }
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur lors du chargement';
  } finally {
    loading.value = false;
  }
}

async function loadApiKey() {
  try {
    const response = await apiClient.get(`/assistants/${assistantId}/apikey`) as ApiResponse<{ apiKey: string }>;
    if (response.success && response.data) {
      apiKey.value = response.data.apiKey;
    }
  } catch (err) {
    console.error('Erreur lors du chargement de l\'API Key:', err);
  }
}

async function loadEmbedCode() {
  try {
    const response = await apiClient.get(`/assistants/${assistantId}/embed`) as ApiResponse<{ embedCode: string }>;
    if (response.success && response.data) {
      embedCode.value = response.data.embedCode;
    }
    console.log(response.data);
  } catch (err) {
    console.error('Erreur lors du chargement du code embed:', err);
  }
}

async function publishAssistant() {
  try {
    publishing.value = true;
    
    const response = await apiClient.put(`/assistants/${assistantId}`, {
      isPublished: true
    });

    if (response.success && assistant.value) {
      assistant.value.isPublished = true;
      await loadApiKey();
      await loadEmbedCode();
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Erreur lors de la publication';
  } finally {
    publishing.value = false;
  }
}

async function copyApiKey() {
  try {
    await navigator.clipboard.writeText(apiKey.value);
    apiKeyCopied.value = true;
    setTimeout(() => {
      apiKeyCopied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}

async function copyEmbedCode() {
  try {
    await navigator.clipboard.writeText(embedCode.value);
    embedCopied.value = true;
    setTimeout(() => {
      embedCopied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}

async function copyDirectLink() {
  try {
    await navigator.clipboard.writeText(directLink.value);
    directLinkCopied.value = true;
    setTimeout(() => {
      directLinkCopied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Erreur lors de la copie:', err);
  }
}

function testInDashboard() {
  window.open(directLink.value, '_blank');
}

onMounted(() => {
  loadAssistant();
});
</script>

