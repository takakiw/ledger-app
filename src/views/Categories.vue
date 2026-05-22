<template>
  <div class="categories-page">
    <div class="page-header flex-between">
      <h2 class="page-title">分类管理</h2>
      <button class="btn btn-primary btn-sm" @click="openAdd">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        添加分类
      </button>
    </div>

    <div class="filter-tabs" style="margin-bottom: 16px">
      <span class="tab-item" :class="{ active: tabType === 'expense' }" @click="tabType = 'expense'">支出分类</span>
      <span class="tab-item" :class="{ active: tabType === 'income' }" @click="tabType = 'income'">收入分类</span>
    </div>

    <div class="cat-grid">
      <div v-for="cat in currentCategories" :key="cat.id" class="cat-card card" @click="openEdit(cat)">
        <div class="cat-icon" :style="{ background: cat.color + '20' }">{{ cat.icon }}</div>
        <div class="cat-name">{{ cat.name }}</div>
      </div>
    </div>

    <div v-if="!currentCategories.length" class="empty-state card">
      <div class="empty-state-icon">📂</div>
      <div class="empty-state-text">暂无分类</div>
    </div>

    <Modal :visible="showModal" :title="editing ? '编辑分类' : '添加分类'" size="sm" @close="showModal = false">
      <div class="form-group">
        <label class="form-label">分类名称</label>
        <input v-model="form.name" type="text" class="form-input" placeholder="输入分类名称" />
      </div>
      <div class="form-group">
        <label class="form-label">分类类型</label>
        <div class="filter-tabs">
          <span class="tab-item" :class="{ active: form.type === 'expense' }" @click="form.type = 'expense'">支出</span>
          <span class="tab-item" :class="{ active: form.type === 'income' }" @click="form.type = 'income'">收入</span>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">图标</label>
        <div class="icon-grid">
          <span v-for="icon in iconOptions" :key="icon" class="icon-option" :class="{ selected: form.icon === icon }" @click="form.icon = icon">{{ icon }}</span>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">颜色</label>
        <div class="color-grid">
          <span v-for="c in colorOptions" :key="c" class="color-option" :class="{ selected: form.color === c }" :style="{ background: c }" @click="form.color = c"></span>
        </div>
      </div>
      <template #footer>
        <button v-if="editing" class="btn btn-danger btn-sm" @click="handleDelete">删除</button>
        <div style="flex:1"></div>
        <button class="btn btn-outline" @click="showModal = false">取消</button>
        <button class="btn btn-primary" @click="handleSave">保存</button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useCategoriesStore } from '../stores/categories'
import Modal from '../components/common/Modal.vue'

const catStore = useCategoriesStore()

const tabType = ref('expense')
const showModal = ref(false)
const editing = ref(null)
const form = reactive({ name: '', icon: '📦', type: 'expense', color: '#6b7280' })

const currentCategories = computed(() => {
  return tabType.value === 'expense' ? catStore.expenseCategories : catStore.incomeCategories
})

const iconOptions = ['🍜', '🚗', '🛒', '🎮', '🏠', '💊', '📚', '👔', '🧴', '📱', '🎉', '🐾', '🎁', '✈️', '📦', '💰', '🏆', '📈', '💼', '🧧', '↩️', '💎', '☕', '🎬', '🏋️', '🎵', '🔧', '💻', '🚌', '✈️']
const colorOptions = ['#ef4444', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#06b6d4', '#d946ef', '#84cc16', '#0ea5e9', '#f97316', '#a855f7', '#e11d48', '#0891b2', '#6b7280']

function openAdd() {
  editing.value = null
  Object.assign(form, { name: '', icon: '📦', type: tabType.value, color: '#6b7280' })
  showModal.value = true
}

function openEdit(cat) {
  editing.value = cat
  Object.assign(form, { name: cat.name, icon: cat.icon, type: cat.type, color: cat.color })
  showModal.value = true
}

function handleSave() {
  if (!form.name.trim()) return
  if (editing.value) {
    catStore.updateCategory(editing.value.id, { ...form })
  } else {
    catStore.addCategory({ ...form })
  }
  showModal.value = false
}

function handleDelete() {
  if (confirm('确定删除该分类？')) {
    catStore.deleteCategory(editing.value.id)
    showModal.value = false
  }
}
</script>

<style scoped>
.categories-page {
  max-width: 800px;
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 12px;
}

.cat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.cat-card:hover {
  box-shadow: var(--shadow-md);
}

.cat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.cat-name {
  font-size: 0.8125rem;
  color: var(--text-primary);
  font-weight: 500;
  text-align: center;
}

.icon-grid {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.icon-option {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  font-size: 1.2rem;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all var(--transition-fast);
  background: var(--bg-tertiary);
}

.icon-option:hover {
  border-color: var(--primary-light);
}

.icon-option.selected {
  border-color: var(--primary);
  background: rgba(79, 70, 229, 0.1);
}

.color-grid {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.color-option {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all var(--transition-fast);
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.selected {
  border-color: var(--text-primary);
  box-shadow: 0 0 0 2px var(--bg-card);
}
</style>
