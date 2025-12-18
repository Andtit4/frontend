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
          <h3 class="ai-assistant-header-title">💬 Assistant IA</h3>
          <button class="ai-assistant-close" id="ai-assistant-close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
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

  // Fonctions utilitaires
  function apiRequest(endpoint, options = {}) {
    return fetch(`${API_URL}/api/v1/widget${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        ...options.headers
      }
    }).then(res => {
      if (!res.ok) throw new Error('Erreur API');
      return res.json();
    });
  }

  function addMessage(content, role = 'assistant') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-assistant-message ${role}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'ai-assistant-message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(contentDiv);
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
      addMessage('Désolé, impossible de démarrer la conversation.', 'assistant');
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
        body: JSON.stringify({ conversationId, message })
      });

      hideLoader();

      if (response.success && response.data.message) {
        addMessage(response.data.message, 'assistant');
      }
    } catch (error) {
      hideLoader();
      console.error('[AI Assistant] Erreur:', error);
      addMessage('Désolé, une erreur s\'est produite.', 'assistant');
    } finally {
      sendButton.disabled = false;
      inputField.focus();
    }
  }

  function toggleChat() {
    isOpen = !isOpen;
    chatContainer.classList.toggle('open', isOpen);

    if (isOpen && !isInitialized) {
      initializeConversation();
    }
  }

  // Event listeners
  toggleButton.addEventListener('click', toggleChat);
  closeButton.addEventListener('click', toggleChat);
  
  sendButton.addEventListener('click', sendMessage);
  
  inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });

  console.log('[AI Assistant] Widget chargé avec succès');
})();

