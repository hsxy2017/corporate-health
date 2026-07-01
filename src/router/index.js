import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/company'
    },
    {
      path: '/company',
      name: 'company',
      component: () => import('@/views/CompanyView.vue')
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
