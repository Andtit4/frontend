/**
 * AI Assistant Widget
 * Widget de chat IA intégrable sur n'importe quel site web
 * 
 * Usage:
 * <script>
 *   window.AIAssistantConfig = {
 *     apiKey: 'ai_asst_xxxxx',
 *     apiUrl: 'http://localhost:5000',
 *     config: { ... }
 *   };
 * </script>
 * <script src="ai-assistant-widget.js"></script>
 */

(function() {
  'use strict';

  // Vérifier que la configuration existe
  if (!window.AIAssistantConfig) {
    console.error('[AI Assistant] Configuration manquante');
    return;
  }

  const config = window.AIAssistantConfig;
  const API_URL = config.apiUrl || 'http://localhost:5000';
  const API_KEY = config.apiKey;
  const WIDGET_CONFIG = config.config || {};

  // Variables globales
  let conversationId = null;
  let isOpen = false;
  let isInitialized = false;
  let selectedLanguage = null;
  let quickQuestions = WIDGET_CONFIG.quickQuestions || [];
  let supportedLanguages = WIDGET_CONFIG.supportedLanguages || ['fr', 'en'];

  // Styles CSS du widget
  const styles = `
    .ai-assistant-widget {
      position: fixed;
      ${WIDGET_CONFIG.position === 'bottom-left' ? 'left' : 'right'}: 20px;
      bottom: 20px;
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .ai-assistant-button {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .ai-assistant-button:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }

    .ai-assistant-button svg {
      width: 28px;
      height: 28px;
      fill: white;
    }

    .ai-assistant-chat {
      position: fixed;
      ${WIDGET_CONFIG.position === 'bottom-left' ? 'left' : 'right'}: 20px;
      bottom: 90px;
      width: 380px;
      max-width: calc(100vw - 40px);
      height: 600px;
      max-height: calc(100vh - 120px);
      background: white;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
      display: none;
      flex-direction: column;
      overflow: hidden;
      animation: slideUp 0.3s ease-out;
    }

    .ai-assistant-chat.open {
      display: flex;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .ai-assistant-header {
      background: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      color: white;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .ai-assistant-header-title {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
    }

    .ai-assistant-close {
      background: none;
      border: none;
      color: white;
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      opacity: 0.8;
    }

    .ai-assistant-close:hover {
      opacity: 1;
    }

    .ai-assistant-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      background: #f9fafb;
    }

    .ai-assistant-message {
      margin-bottom: 12px;
      display: flex;
      gap: 8px;
    }

    .ai-assistant-message.user {
      justify-content: flex-end;
    }

    .ai-assistant-message-content {
      max-width: 80%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: ${WIDGET_CONFIG.fontSize || '14px'};
      line-height: 1.5;
    }

    .ai-assistant-message.assistant .ai-assistant-message-content {
      background: white;
      color: #1f2937;
      border: 1px solid #e5e7eb;
    }

    .ai-assistant-message.user .ai-assistant-message-content {
      background: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      color: white;
    }

    .ai-assistant-message-content a {
      color: #2563eb;
      text-decoration: underline;
      font-weight: 500;
    }

    .ai-assistant-message.user .ai-assistant-message-content a {
      color: white;
      text-decoration: underline;
    }

    .ai-assistant-message-content a:hover {
      opacity: 0.8;
    }

    .ai-assistant-language-selection {
      padding: 16px;
      text-align: center;
    }

    .ai-assistant-language-title {
      font-size: 16px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 12px;
    }

    .ai-assistant-language-buttons {
      display: flex;
      gap: 12px;
      justify-content: center;
    }

    .ai-assistant-language-btn {
      padding: 12px 24px;
      border: 2px solid ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      background: white;
      color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .ai-assistant-language-btn:hover {
      background: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      color: white;
    }

    .ai-assistant-quick-questions {
      padding: 12px 16px;
      border-bottom: 1px solid #e5e7eb;
      background: white;
    }

    .ai-assistant-quick-questions-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .ai-assistant-quick-questions-title {
      font-size: 12px;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
    }

    .ai-assistant-quick-questions-close {
      background: none;
      border: none;
      color: #9ca3af;
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      font-size: 12px;
      transition: color 0.2s;
    }

    .ai-assistant-quick-questions-close:hover {
      color: #ef4444;
    }

    .ai-assistant-quick-questions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }

    .ai-assistant-quick-question-btn {
      text-align: left;
      padding: 10px 12px;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      color: #1f2937;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
      word-wrap: break-word;
      overflow-wrap: break-word;
      hyphens: auto;
    }

    .ai-assistant-quick-question-btn:hover {
      background: #eff6ff;
      border-color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      transform: translateY(-1px);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    @media (max-width: 400px) {
      .ai-assistant-quick-questions-grid {
        grid-template-columns: 1fr;
      }
    }

    .ai-assistant-input-container {
      border-top: 1px solid #e5e7eb;
      padding: 16px;
      background: white;
      display: flex;
      gap: 8px;
    }

    .ai-assistant-input {
      flex: 1;
      border: 1px solid #e5e7eb;
      border-radius: 24px;
      padding: 10px 16px;
      font-size: ${WIDGET_CONFIG.fontSize || '14px'};
      outline: none;
      transition: border-color 0.2s;
    }

    .ai-assistant-input:focus {
      border-color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
    }

    .ai-assistant-voice-btn {
      background: white;
      border: 1px solid #e5e7eb;
      color: #6b7280;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .ai-assistant-voice-btn:hover:not(:disabled) {
      border-color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
    }

    .ai-assistant-voice-btn.recording {
      background: #ef4444;
      border-color: #ef4444;
      color: white;
      animation: pulse 1.5s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }

    .ai-assistant-voice-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .ai-assistant-send {
      background: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      border: none;
      color: white;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.2s;
    }

    .ai-assistant-send:hover:not(:disabled) {
      opacity: 0.9;
    }

    .ai-assistant-send:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .ai-assistant-message-content img {
      max-width: 100%;
      border-radius: 8px;
      margin: 8px 0;
      display: block;
    }

    .ai-assistant-loader {
      display: inline-block;
      width: 12px;
      height: 12px;
      border: 2px solid #e5e7eb;
      border-top-color: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .ai-assistant-location-btn {
      margin-top: 12px;
      padding: 12px 20px;
      background: ${WIDGET_CONFIG.primaryColor || '#3B82F6'};
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: opacity 0.2s, transform 0.2s;
      width: 100%;
      justify-content: center;
    }

    .ai-assistant-location-btn:hover:not(:disabled) {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    .ai-assistant-location-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .ai-assistant-location-btn svg {
      width: 18px;
      height: 18px;
      fill: currentColor;
    }

    @media (max-width: 480px) {
      .ai-assistant-chat {
        width: calc(100vw - 40px);
        height: calc(100vh - 120px);
      }
    }
  `;

  // Injecter les styles
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);

  // HTML du widget
  const widgetHTML = `
    <div class="ai-assistant-widget">
      <button class="ai-assistant-button" id="ai-assistant-toggle">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
        </svg>
      </button>

      <div class="ai-assistant-chat" id="ai-assistant-chat">
        <div class="ai-assistant-header">
          <h3 class="ai-assistant-header-title">💬 Dzidzoe Brain</h3>
          <button class="ai-assistant-close" id="ai-assistant-close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>

        <div id="ai-assistant-language-container" class="ai-assistant-language-selection" style="display: none;">
          <div class="ai-assistant-language-title">Choisissez votre langue / Choose your language</div>
          <div class="ai-assistant-language-buttons" id="ai-assistant-language-buttons">
            <!-- Boutons de langues injectés ici -->
          </div>
        </div>

        <div id="ai-assistant-quick-questions-container" class="ai-assistant-quick-questions" style="display: none;">
          <div class="ai-assistant-quick-questions-header">
            <div class="ai-assistant-quick-questions-title">Questions rapides</div>
            <button class="ai-assistant-quick-questions-close" id="ai-assistant-close-questions">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          </div>
          <div class="ai-assistant-quick-questions-grid" id="ai-assistant-quick-questions">
            <!-- Questions rapides injectées ici -->
          </div>
        </div>

        <div class="ai-assistant-messages" id="ai-assistant-messages">
          <!-- Messages ici -->
        </div>

        <div class="ai-assistant-input-container">
          <input
            type="text"
            class="ai-assistant-input"
            id="ai-assistant-input"
            placeholder="${WIDGET_CONFIG.placeholderText || 'Tapez votre message...'}"
          />
          <button class="ai-assistant-voice-btn" id="ai-assistant-voice" title="Message vocal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
          </button>
          <button class="ai-assistant-send" id="ai-assistant-send">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  `;

  // Injecter le widget dans le DOM
  const container = document.createElement('div');
  container.innerHTML = widgetHTML;
  document.body.appendChild(container.firstElementChild);

  // Récupérer les éléments
  const toggleButton = document.getElementById('ai-assistant-toggle');
  const chatContainer = document.getElementById('ai-assistant-chat');
  const closeButton = document.getElementById('ai-assistant-close');
  const messagesContainer = document.getElementById('ai-assistant-messages');
  const inputField = document.getElementById('ai-assistant-input');
  const sendButton = document.getElementById('ai-assistant-send');
  const voiceButton = document.getElementById('ai-assistant-voice');
  const languageContainer = document.getElementById('ai-assistant-language-container');
  const languageButtonsContainer = document.getElementById('ai-assistant-language-buttons');
  const quickQuestionsContainer = document.getElementById('ai-assistant-quick-questions-container');
  const quickQuestionsDiv = document.getElementById('ai-assistant-quick-questions');
  const closeQuestionsButton = document.getElementById('ai-assistant-close-questions');

  // Variables pour l'enregistrement vocal
  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;

  // Fonctions utilitaires
  async function apiRequest(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_URL}/api/v1/widget${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          ...options.headers
        }
      });

      // Lire le body même en cas d'erreur pour obtenir le message détaillé
      const data = await response.json();

      if (!response.ok) {
        // Extraire le message d'erreur du body si disponible
        const errorMessage = data.error || data.message || `Erreur HTTP ${response.status}`;
        console.error(`[AI Assistant] Erreur API ${response.status}:`, errorMessage);
        throw new Error(errorMessage);
      }

      return data;
    } catch (error) {
      // Si c'est déjà une Error avec un message, la relancer
      if (error instanceof Error) {
        throw error;
      }
      // Sinon, créer une nouvelle erreur
      console.error('[AI Assistant] Erreur de requête:', error);
      throw new Error('Erreur de connexion à l\'API');
    }
  }

  function addMessage(content, role = 'assistant') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-assistant-message ${role}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'ai-assistant-message-content';
    
    // Détecter le tag REQUEST_LOCATION et le retirer du contenu affiché
    const hasLocationRequest = content.includes('<!-- REQUEST_LOCATION -->');
    const cleanContent = content.replace(/<!-- REQUEST_LOCATION -->/g, '').trim();
    
    // Convertir le markdown basique en HTML (images et liens)
    // On utilise des placeholders pour éviter que les URLs dans les balises soient converties en liens
    let htmlContent = cleanContent;
    
    // 0. Détecter et conserver les balises img HTML déjà présentes (au cas où)
    const imagePlaceholders = [];
    htmlContent = htmlContent.replace(/<img\s+[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*\/?>/gi, (match, url, alt) => {
      const placeholder = `__IMAGE_${imagePlaceholders.length}__`;
      imagePlaceholders.push(`<img src="${url}" alt="${alt}" />`);
      return placeholder;
    });
    htmlContent = htmlContent.replace(/<img\s+[^>]*src=["']([^"']+)["'][^>]*\/?>/gi, (match, url) => {
      const placeholder = `__IMAGE_${imagePlaceholders.length}__`;
      imagePlaceholders.push(`<img src="${url}" alt="" />`);
      return placeholder;
    });
    
    // 1. Protéger et convertir les images markdown
    htmlContent = htmlContent.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, url) => {
      const placeholder = `__IMAGE_${imagePlaceholders.length}__`;
      imagePlaceholders.push(`<img src="${url}" alt="${alt}" />`);
      return placeholder;
    });
    
    // 2. Protéger et convertir les liens markdown
    const linkPlaceholders = [];
    htmlContent = htmlContent.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
      const placeholder = `__LINK_${linkPlaceholders.length}__`;
      linkPlaceholders.push(`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`);
      return placeholder;
    });
    
    // 3. Convertir les URLs directes restantes (qui ne sont pas dans les markdown)
    htmlContent = htmlContent.replace(/(https?:\/\/[^\s<>"]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    
    // 4. Restaurer les placeholders
    imagePlaceholders.forEach((img, i) => {
      htmlContent = htmlContent.replace(`__IMAGE_${i}__`, img);
    });
    linkPlaceholders.forEach((link, i) => {
      htmlContent = htmlContent.replace(`__LINK_${i}__`, link);
    });
    
    // 5. Sauts de ligne
    htmlContent = htmlContent.replace(/\n/g, '<br>');
    
    // Debug: afficher le HTML généré
    if (imagePlaceholders.length > 0) {
      console.log('[AI Assistant] Images détectées:', imagePlaceholders.length);
      console.log('[AI Assistant] HTML généré:', htmlContent);
    }
    
    // Utiliser innerHTML pour le contenu enrichi
    contentDiv.innerHTML = htmlContent;
    
    messageDiv.appendChild(contentDiv);
    
    // Ajouter le bouton de localisation si nécessaire
    if (hasLocationRequest && role === 'assistant') {
      const locationBtn = document.createElement('button');
      locationBtn.className = 'ai-assistant-location-btn';
      locationBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
        ${selectedLanguage === 'en' ? 'Share my location' : 'Prendre ma localisation'}
      `;
      locationBtn.addEventListener('click', handleLocationRequest);
      messageDiv.appendChild(locationBtn);
    }
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function showLoader() {
    const loaderDiv = document.createElement('div');
    loaderDiv.className = 'ai-assistant-message assistant';
    loaderDiv.id = 'ai-assistant-loader-msg';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'ai-assistant-message-content';
    contentDiv.innerHTML = '<span class="ai-assistant-loader"></span>';
    
    loaderDiv.appendChild(contentDiv);
    messagesContainer.appendChild(loaderDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function hideLoader() {
    const loader = document.getElementById('ai-assistant-loader-msg');
    if (loader) loader.remove();
  }

  async function handleLocationRequest(event) {
    const button = event.target.closest('.ai-assistant-location-btn');
    if (!button) return;

    button.disabled = true;
    const originalText = button.innerHTML;
    button.innerHTML = `
      <svg class="ai-assistant-loader" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" opacity="0.25"/>
        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
      </svg>
      ${selectedLanguage === 'en' ? 'Getting location...' : 'Récupération de la localisation...'}
    `;

    try {
      if (!navigator.geolocation) {
        throw new Error(selectedLanguage === 'en' 
          ? 'Geolocation is not supported by your browser'
          : 'La géolocalisation n\'est pas supportée par votre navigateur');
      }

      // Demander la permission de géolocalisation
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });

      const { latitude, longitude, accuracy } = position.coords;

      // Envoyer les coordonnées à l'API comme un message
      const locationMessage = `${selectedLanguage === 'en' ? 'My location' : 'Ma localisation'}: ${latitude}, ${longitude}`;
      
      // Afficher le message de l'utilisateur avec les coordonnées
      addMessage(locationMessage, 'user');
      
      // Envoyer à l'API
      showLoader();
      try {
        const response = await apiRequest('/message', {
          method: 'POST',
          body: JSON.stringify({ 
            conversationId, 
            message: locationMessage,
            location: {
              latitude,
              longitude,
              accuracy
            },
            language: selectedLanguage 
          })
        });

        hideLoader();

        if (response.success && response.data.message) {
          addMessage(response.data.message, 'assistant');
        }
      } catch (error) {
        hideLoader();
        console.error('[AI Assistant] Erreur envoi localisation:', error);
        const errorMsg = selectedLanguage === 'en'
          ? 'Error sending location.'
          : 'Erreur lors de l\'envoi de la localisation.';
        addMessage(errorMsg, 'assistant');
      }

      // Masquer le bouton après utilisation
      button.style.display = 'none';

    } catch (error) {
      console.error('[AI Assistant] Erreur géolocalisation:', error);
      const errorMsg = selectedLanguage === 'en'
        ? 'Unable to get your location. Please enter your address manually.'
        : 'Impossible d\'obtenir votre localisation. Veuillez entrer votre adresse manuellement.';
      addMessage(errorMsg, 'assistant');
      button.disabled = false;
      button.innerHTML = originalText;
    }
  }

  async function translateQuestions(questions, targetLang) {
    // Si on a déjà la langue cible ou pas besoin de traduction
    if (targetLang === 'fr') {
      return questions;
    }

    try {
      const response = await fetch(`${API_URL}/api/v1/assistants/${API_KEY}/translate-questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY
        },
        body: JSON.stringify({
          questions: questions,
          targetLanguage: targetLang
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.data.questions;
      }
    } catch (error) {
      console.error('[AI Assistant] Erreur de traduction:', error);
    }

    return questions;
  }

  async function showLanguageSelection() {
    languageContainer.style.display = 'block';
    quickQuestionsContainer.style.display = 'none';
    
    // Créer les boutons de langue
    languageButtonsContainer.innerHTML = '';
    
    supportedLanguages.forEach(lang => {
      const langLabel = {
        'fr': '🇫🇷 Français',
        'en': '🇬🇧 English'
      };
      
      const button = document.createElement('button');
      button.className = 'ai-assistant-language-btn';
      button.innerHTML = langLabel[lang] || lang;
      button.addEventListener('click', () => selectLanguage(lang));
      
      languageButtonsContainer.appendChild(button);
    });
  }

  async function selectLanguage(lang) {
    selectedLanguage = lang;
    languageContainer.style.display = 'none';
    
    // Traduire et afficher les questions rapides
    if (quickQuestions && quickQuestions.length > 0) {
      const translatedQuestions = await translateQuestions(quickQuestions, lang);
      showQuickQuestions(translatedQuestions);
    }
    
    // Initialiser la conversation
    await initializeConversation();
  }

  function showQuickQuestions(questions) {
    if (!questions || questions.length === 0) return;
    
    quickQuestionsContainer.style.display = 'block';
    quickQuestionsDiv.innerHTML = '';
    
    const titleText = selectedLanguage === 'en' ? 'Quick Questions' : 'Questions rapides';
    quickQuestionsContainer.querySelector('.ai-assistant-quick-questions-title').textContent = titleText;
    
    questions.forEach(item => {
      const button = document.createElement('button');
      button.className = 'ai-assistant-quick-question-btn';
      button.textContent = item.question;
      button.addEventListener('click', () => handleQuickQuestion(item));
      
      quickQuestionsDiv.appendChild(button);
    });
  }

  function handleQuickQuestion(item) {
    // Afficher la question de l'utilisateur
    addMessage(item.question, 'user');
    
    // Afficher la réponse prédéfinie
    setTimeout(() => {
      addMessage(item.answer, 'assistant');
    }, 300);
    
    // Ne plus masquer automatiquement les questions rapides
    // L'utilisateur doit cliquer sur le bouton Fermer pour les masquer
  }

  function closeQuickQuestions() {
    quickQuestionsContainer.style.display = 'none';
  }

  async function initializeConversation() {
    if (isInitialized) return;

    try {
      const response = await apiRequest('/init', { method: 'POST' });
      
      if (response.success) {
        conversationId = response.data.conversationId;
        isInitialized = true;
        
        // Afficher le message de bienvenue
        if (response.data.welcomeMessage) {
          addMessage(response.data.welcomeMessage, 'assistant');
        }
      }
    } catch (error) {
      console.error('[AI Assistant] Erreur d\'initialisation:', error);
      const errorMsg = selectedLanguage === 'en' 
        ? 'Sorry, unable to start the conversation.'
        : 'Désolé, impossible de démarrer la conversation.';
      addMessage(errorMsg, 'assistant');
    }
  }

  async function sendMessage() {
    const message = inputField.value.trim();
    
    if (!message || !conversationId) return;

    // Afficher le message de l'utilisateur
    addMessage(message, 'user');
    inputField.value = '';
    sendButton.disabled = true;

    // Afficher le loader
    showLoader();

    try {
      const response = await apiRequest('/message', {
        method: 'POST',
        body: JSON.stringify({ 
          conversationId, 
          message,
          language: selectedLanguage 
        })
      });

      hideLoader();

      if (response.success && response.data.message) {
        addMessage(response.data.message, 'assistant');
      }
    } catch (error) {
      hideLoader();
      console.error('[AI Assistant] Erreur:', error);
      const errorMsg = selectedLanguage === 'en'
        ? 'Sorry, an error occurred.'
        : 'Désolé, une erreur s\'est produite.';
      addMessage(errorMsg, 'assistant');
    } finally {
      sendButton.disabled = false;
      inputField.focus();
    }
  }

  async function toggleVoiceRecording() {
    if (isRecording) {
      // Arrêter l'enregistrement
      stopRecording();
    } else {
      // Démarrer l'enregistrement
      startRecording();
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        await sendVoiceMessage(audioBlob);
        
        // Arrêter le stream
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      isRecording = true;
      voiceButton.classList.add('recording');
      
      const recordingMsg = selectedLanguage === 'en' ? '🎤 Recording...' : '🎤 Enregistrement...';
      addMessage(recordingMsg, 'user');
    } catch (error) {
      console.error('[AI Assistant] Erreur microphone:', error);
      const errorMsg = selectedLanguage === 'en'
        ? 'Unable to access microphone.'
        : 'Impossible d\'accéder au microphone.';
      addMessage(errorMsg, 'assistant');
    }
  }

  function stopRecording() {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      isRecording = false;
      voiceButton.classList.remove('recording');
    }
  }

  async function sendVoiceMessage(audioBlob) {
    if (!conversationId) return;

    sendButton.disabled = true;
    voiceButton.disabled = true;
    showLoader();

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice-message.webm');
      formData.append('conversationId', conversationId);
      if (selectedLanguage) {
        formData.append('language', selectedLanguage);
      }

      const response = await fetch(`${API_URL}/api/v1/widget/message/audio`, {
        method: 'POST',
        headers: {
          'x-api-key': API_KEY
        },
        body: formData
      });

      const data = await response.json();
      hideLoader();

      if (data.success && data.data.message) {
        // Afficher la transcription
        if (data.data.transcription) {
          const lastUserMsg = messagesContainer.lastElementChild;
          if (lastUserMsg && lastUserMsg.classList.contains('user')) {
            lastUserMsg.querySelector('.ai-assistant-message-content').textContent = 
              `🎤 ${data.data.transcription}`;
          }
        }
        // Afficher la réponse de l'IA
        addMessage(data.data.message, 'assistant');
      }
    } catch (error) {
      hideLoader();
      console.error('[AI Assistant] Erreur envoi vocal:', error);
      const errorMsg = selectedLanguage === 'en'
        ? 'Error sending voice message.'
        : 'Erreur lors de l\'envoi du message vocal.';
      addMessage(errorMsg, 'assistant');
    } finally {
      sendButton.disabled = false;
      voiceButton.disabled = false;
    }
  }

  function toggleChat() {
    isOpen = !isOpen;
    chatContainer.classList.toggle('open', isOpen);

    if (isOpen && !selectedLanguage) {
      // Afficher la sélection de langue au premier ouverture
      showLanguageSelection();
    }
  }

  // Event listeners
  toggleButton.addEventListener('click', toggleChat);
  closeButton.addEventListener('click', toggleChat);
  closeQuestionsButton.addEventListener('click', closeQuickQuestions);
  
  sendButton.addEventListener('click', sendMessage);
  voiceButton.addEventListener('click', toggleVoiceRecording);
  
  inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });

  console.log('[AI Assistant] Widget chargé avec succès');
})();
