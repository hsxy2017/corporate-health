import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue')
    },
    {
      path: '/company',
      name: 'company',
      component: () => import('@/views/CompanyView.vue')
    },
    {
      path: '/leisure',
      name: 'leisure',
      component: () => import('@/views/LeisureView.vue')
    },
    {
      path: '/paper',
      name: 'paper',
      component: () => import('@/views/PaperView.vue')
    },
    {
      path: '/literature',
      name: 'literature',
      component: () => import('@/views/LiteratureView.vue')
    }
  ]
})

export default router
