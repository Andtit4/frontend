import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Auth/LoginView.vue'),
      meta: { 
        requiresAuth: false,
        title: 'Connexion'
      }
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Auth/RegisterView.vue'),
      meta: { 
        requiresAuth: false,
        title: 'Inscription'
      }
    },
    {
      path: '/verify-email/:token',
      name: 'VerifyEmail',
      component: () => import('@/views/Auth/VerifyEmailView.vue'),
      meta: { 
        requiresAuth: false,
        title: 'Vérification d\'email'
      }
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@/views/Dashboard/DashboardView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Tableau de bord'
      }
    },
    {
      path: '/assistants',
      redirect: '/dashboard'
    },
    {
      path: '/assistants/new',
      name: 'NewAssistant',
      component: () => import('@/views/Assistant/AssistantFormView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Créer un assistant'
      }
    },
    {
      path: '/assistants/:id/edit',
      name: 'EditAssistant',
      component: () => import('@/views/Assistant/AssistantFormView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Modifier l\'assistant'
      }
    },
    {
      path: '/assistants/:id/integration',
      name: 'AssistantIntegration',
      component: () => import('@/views/Assistant/AssistantIntegrationView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Intégration de l\'assistant'
      }
    },
    {
      path: '/assistants/:id/test',
      name: 'AssistantTest',
      component: () => import('@/views/Assistant/AssistantTestView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Tester l\'assistant'
      }
    },
    {
      path: '/assistants/:id/analytics',
      name: 'AssistantAnalytics',
      component: () => import('@/views/Assistant/AssistantAnalyticsView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Statistiques de l\'assistant'
      }
    },
    {
      path: '/assistants/:id/conversations',
      name: 'AssistantConversations',
      component: () => import('@/views/Assistant/AssistantConversationsView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Historique des conversations'
      }
    },
    {
      path: '/conversations/:id',
      name: 'ConversationDetail',
      component: () => import('@/views/Conversation/ConversationDetailView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Détail de la conversation'
      }
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/Profile/ProfileView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Mon profil'
      }
    },
    {
      path: '/pricing',
      name: 'Pricing',
      component: () => import('@/views/Pricing/PricingView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Plans d\'abonnement'
      }
    },
    {
      path: '/assistants/:id/knowledge-base',
      name: 'AssistantKnowledgeBase',
      component: () => import('@/views/Assistant/AssistantKnowledgeBaseView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Base de connaissances'
      }
    },
    {
      path: '/assistants/:id/products',
      name: 'AssistantProducts',
      component: () => import('@/views/Assistant/AssistantProductsView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Base de connaissances'
      }
    },
    {
      path: '/leads',
      name: 'Leads',
      component: () => import('@/views/Leads/LeadsView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Gestion des leads'
      }
    },
    {
      path: '/admin',
      name: 'Admin',
      component: () => import('@/views/Admin/AdminDashboardView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Administration'
      }
    },
    {
      path: '/admin/users',
      name: 'AdminUsers',
      component: () => import('@/views/Admin/AdminUsersView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Gestion des utilisateurs'
      }
    },
    {
      path: '/admin/users/:id',
      name: 'AdminUserDetail',
      component: () => import('@/views/Admin/AdminUserDetailView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Détail utilisateur'
      }
    },
    {
      path: '/admin/companies',
      name: 'AdminCompanies',
      component: () => import('@/views/Admin/AdminCompaniesView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Gestion des entreprises'
      }
    },
    {
      path: '/admin/plans',
      name: 'AdminPlans',
      component: () => import('@/views/Admin/AdminPlansView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Gestion des plans'
      }
    },
    {
      path: '/admin/assistants',
      name: 'AdminAssistants',
      component: () => import('@/views/Admin/AdminAssistantsView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Gestion des assistants'
      }
    },
    {
      path: '/admin/emails',
      name: 'AdminEmails',
      component: () => import('@/views/Admin/AdminEmailsView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Historique des emails'
      }
    },
    {
      path: '/admin/orders',
      name: 'AdminOrders',
      component: () => import('@/views/Admin/AdminOrdersView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Gestion des commandes'
      }
    },
    {
      path: '/admin/orders/:id',
      name: 'AdminOrderDetails',
      component: () => import('@/views/Admin/AdminOrderDetailsView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Détails de la commande'
      }
    },
    {
      path: '/admin/assistants/:id/details',
      name: 'AdminAssistantDetails',
      component: () => import('@/views/Admin/AdminAssistantDetailsView.vue'),
      meta: { 
        requiresAuth: true,
        requiresAdmin: true,
        title: 'Détails de l\'assistant'
      }
    },
    // 🛒 Orders & Tracking
    {
      path: '/orders',
      name: 'Orders',
      component: () => import('@/views/Orders/OrdersView.vue'),
      meta: { 
        requiresAuth: true,
        title: 'Mes Commandes'
      }
    },
    {
      path: '/track/:token',
      name: 'Tracking',
      component: () => import('@/views/Tracking/TrackingView.vue'),
      meta: { 
        requiresAuth: false,
        title: 'Suivi de commande'
      }
    },
    {
      path: '/delivery/:token',
      name: 'DeliveryDriver',
      component: () => import('@/views/Delivery/DeliveryDriverView.vue'),
      meta: { 
        requiresAuth: false,
        title: 'Interface Livreur'
      }
    }
  ]
})

// Navigation guard pour l'authentification
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Mettre à jour le titre de la page
  document.title = (to.meta.title as string) || 'Dzidzoe Brain SaaS'
  
  // Vérifier si la route nécessite une authentification
  if (to.meta.requiresAuth) {
    // Si l'utilisateur n'est pas connecté, charger les infos
    if (!authStore.isAuthenticated) {
      const success = await authStore.fetchCurrentUser()
      
      if (!success) {
        // Rediriger vers login si non authentifié
        next('/login')
        return
      }
    }

    // Vérifier si la route nécessite un rôle admin
    if (to.meta.requiresAdmin) {
      const user = authStore.user
      if (!user || user.role !== 'super_admin') {
        // Rediriger vers dashboard si pas super admin
        next('/dashboard')
        return
      }
    }
  } else {
    // Si l'utilisateur est déjà connecté et tente d'accéder à login/register
    if (authStore.isAuthenticated && (to.path === '/login' || to.path === '/register')) {
      next('/dashboard')
      return
    }
  }
  
  next()
})

export default router
