import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '首页', icon: 'home' } },
  { path: '/transactions', name: 'transactions', component: () => import('../views/Transactions.vue'), meta: { title: '账单', icon: 'list' } },
  { path: '/add', name: 'add', component: () => import('../views/AddTransaction.vue'), meta: { title: '记账', icon: 'plus' } },
  { path: '/edit/:id', name: 'edit', component: () => import('../views/AddTransaction.vue'), meta: { title: '编辑', hidden: true } },
  { path: '/statistics', name: 'statistics', component: () => import('../views/Statistics.vue'), meta: { title: '统计', icon: 'chart' } },
  { path: '/budget', name: 'budget', component: () => import('../views/Budget.vue'), meta: { title: '预算', icon: 'wallet' } },
  { path: '/accounts', name: 'accounts', component: () => import('../views/Accounts.vue'), meta: { title: '账户', icon: 'bank' } },
  { path: '/categories', name: 'categories', component: () => import('../views/Categories.vue'), meta: { title: '分类', icon: 'grid' } },
  { path: '/settings', name: 'settings', component: () => import('../views/Settings.vue'), meta: { title: '设置', icon: 'settings' } }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to) => {
  document.title = `${to.meta.title || '记账'} - 智能记账`
})

export default router
