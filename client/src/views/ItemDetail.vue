<template>
  <div v-if="loading" style="text-align:center;padding:60px;color:white;">
    加载中...
  </div>

  <div v-else-if="!item" class="empty-state card">
    <h2>物品不存在</h2>
    <router-link to="/">
      <button class="btn btn-primary">返回首页</button>
    </router-link>
  </div>

  <div v-else class="card" style="max-width:900px;margin:0 auto;">
    <div class="grid grid-2">
      <div>
        <div style="width:100%;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#f0f0f0;">
          <img
            :src="appendAuth(item.image)"
            alt="物品图片"
            style="width:100%;height:100%;object-fit:cover;"/>
        </div>
        <div v-if="!item.revealInfo" style="margin-top:12px;text-align:center;color:#666;font-size:13px;">
          图片模糊处理中，交换成功后显示原图
        </div>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <span :class="item.status === 'available' ? 'badge badge-available' : 'badge badge-exchanged'"
                  style="margin-bottom:8px;display:inline-block;">
              {{ item.status === 'available' ? '可交换' : '已交换' }}
            </span>
            <h2 style="font-size:24px;">
              {{ item.revealInfo ? item.realName : getCategoryName(item.category) }}
            </h2>
          </div>
          <router-link to="/">
            <button class="btn btn-secondary">返回列表</button>
          </router-link>
        </div>

        <div style="margin-bottom:20px;">
          <h4 style="margin-bottom:8px;color:#666;">神秘标签</h4>
          <div>
            <span v-for="tag in item.mysteryTags" :key="tag" class="tag" style="font-size:14px;padding:6px 14px;">
              {{ tag }}
            </span>
          </div>
        </div>

        <div v-if="item.revealInfo && item.description" style="margin-bottom:20px;">
          <h4 style="margin-bottom:8px;color:#666;">详细描述</h4>
          <p style="color:#444;line-height:1.6;">{{ item.description }}</p>
        </div>

        <div v-if="item.revealInfo && item.ownerName" style="margin-bottom:20px;">
          <h4 style="margin-bottom:8px;color:#666;">发布者</h4>
          <p style="color:#444;">{{ item.ownerName }}</p>
        </div>

        <div v-if="item.revealInfo && item.contact" style="margin-bottom:20px;">
          <h4 style="margin-bottom:8px;color:#666;">联系方式</h4>
          <p style="color:#444;font-size:16px;font-weight:500;">{{ item.contact }}</p>
        </div>

        <div v-if="item.exchange && item.exchange.otherItem" class="card"
             style="background:#f5f7fa;margin-bottom:20px;">
          <h4 style="margin-bottom:12px;">交换信息</h4>
          <div style="display:flex;gap:16px;align-items:center;">
            <img :src="appendAuth(item.exchange.otherItem.image)"
                 style="width:80px;height:80px;object-fit:cover;border-radius:8px;"/>
            <div style="flex:1;">
              <p style="font-weight:500;margin-bottom:4px;">{{ item.exchange.otherItem.realName }}</p>
              <p style="color:#666;font-size:13px;margin-bottom:4px;">
                发布者：{{ item.exchange.otherItem.ownerName }}
              </p>
              <p v-if="item.exchange.contact" style="color:#667eea;font-weight:500;">
                对方联系方式：{{ item.exchange.contact }}
              </p>
            </div>
          </div>
        </div>

        <div v-if="item.status === 'available' && !isOwner">
          <div style="background:#eef2ff;padding:16px;border-radius:12px;margin-bottom:16px;">
            <h4 style="margin-bottom:12px;">选择你的物品进行交换</h4>
            <div v-if="myItemsLoading" style="color:#666;">加载中...</div>
            <div v-else-if="availableItems.length === 0" style="color:#666;">
              你没有可交换的物品，
              <router-link to="/publish" style="color:#667eea;text-decoration:underline;">去发布一个</router-link>
            </div>
            <select v-else v-model="selectedMyItemId" style="margin-bottom:12px;">
              <option value="">请选择一个物品</option>
              <option v-for="it in availableItems" :key="it.id" :value="it.id">
                {{ it.realName }} ({{ it.mysteryTags.join(', ') }})
              </option>
            </select>
          </div>
          <button
            class="btn btn-primary"
            style="width:100%;padding:16px;font-size:16px;"
            :disabled="!selectedMyItemId || exchanging"
            @click="handleExchange"
          >
            {{ exchanging ? '交换申请中...' : '确认交换' }}
          </button>
          <p style="color:#999;font-size:12px;text-align:center;margin-top:8px;">
            确认交换后，双方的真实信息和联系方式将互相公开
          </p>
        </div>

        <div v-if="isOwner && item.status === 'available'" style="padding:16px;background:#fff8e1;border-radius:12px;text-align:center;">
          <p style="color:#b8860b;">这是你发布的物品，等待其他用户来交换吧！</p>
        </div>
      </div>
    </div>

    <div v-if="!similarLoading && similarItems.length > 0" style="margin-top:40px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
        <h3 style="margin:0;font-size:20px;">
          🎁 相似盲盒推荐
          <span style="font-size:13px;color:#999;font-weight:normal;margin-left:8px;">
            基于「{{ getCategoryName(item.category) }}」类别和神秘标签匹配
          </span>
        </h3>
      </div>
      <div class="grid grid-3" style="gap:16px;">
        <div
          v-for="similar in similarItems"
          :key="similar.item.id"
          class="card"
          style="cursor:pointer;transition:transform .2s,box-shadow .2s;"
          @click="goToDetail(similar.item.id)"
        >
          <div style="position:relative;">
            <div style="width:100%;aspect-ratio:1;border-radius:8px;overflow:hidden;background:#f0f0f0;">
              <img
                :src="appendAuth(similar.item.image)"
                alt="物品图片"
                style="width:100%;height:100%;object-fit:cover;"/>
            </div>
            <div style="position:absolute;top:8px;right:8px;">
              <span class="badge badge-available" style="font-size:11px;">可交换</span>
            </div>
          </div>
          <div style="margin-top:12px;">
            <h4 style="margin:0 0 8px 0;font-size:15px;">
              {{ getCategoryName(similar.item.category) }}
            </h4>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px;">
              <span
                v-for="tag in similar.item.mysteryTags"
                :key="tag"
                class="tag"
                style="font-size:11px;padding:2px 8px;"
              >
                {{ tag }}
              </span>
            </div>
            <div style="padding:10px;background:#eef2ff;border-radius:8px;">
              <p style="margin:0 0 4px 0;font-size:12px;color:#667eea;font-weight:500;">
                推荐依据
              </p>
              <ul style="margin:0;padding-left:16px;font-size:12px;color:#555;line-height:1.5;">
                <li v-for="(reason, idx) in similar.reasons" :key="idx">{{ reason }}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="similarLoading" style="margin-top:40px;text-align:center;padding:40px;color:#999;">
      <div class="card" style="max-width:900px;margin:0 auto;">
        <p>正在为您寻找相似盲盒...</p>
      </div>
    </div>

    <div v-if="!similarLoading && similarItems.length === 0 && item" style="margin-top:40px;">
      <div class="card" style="max-width:900px;margin:0 auto;padding:32px;text-align:center;background:#fafafa;">
        <p style="margin:0 0 8px 0;font-size:16px;color:#666;">
          🔍 暂时没有找到相似的盲盒
        </p>
        <p style="margin:0;font-size:13px;color:#999;">
          目前市场中没有与该盲盒「{{ getCategoryName(item.category) }}」类别和标签匹配的可交换物品
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getItemDetail, getMyItems, createExchange, appendAuth, getSimilarItems } from '../api/index.js'
import { userStore } from '../store/user.js'

const route = useRoute()
const router = useRouter()

const item = ref(null)
const loading = ref(true)
const myItems = ref([])
const myItemsLoading = ref(true)
const selectedMyItemId = ref('')
const exchanging = ref(false)
const similarItems = ref([])
const similarLoading = ref(false)

const categories = {
  book: '书籍类',
  figure: '手办类',
  toy: '玩具类',
  game: '游戏类',
  digital: '数码类',
  other: '其他'
}

const isOwner = computed(function() {
  return item.value && item.value.ownerId === userStore.user.id
})

const availableItems = computed(function() {
  return myItems.value.filter(function(i) { return i.status === 'available' })
})

function getCategoryName(key) {
  return categories[key] || key
}

async function loadItem() {
  loading.value = true
  try {
    item.value = await getItemDetail(route.params.id, userStore.user.id)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function loadSimilarItems() {
  similarLoading.value = true
  try {
    const data = await getSimilarItems(route.params.id, userStore.user.id, 6)
    similarItems.value = data.items || []
  } catch (e) {
    console.error(e)
    similarItems.value = []
  } finally {
    similarLoading.value = false
  }
}

async function loadMyItems() {
  myItemsLoading.value = true
  try {
    myItems.value = await getMyItems(userStore.user.id)
  } catch (e) {
    console.error(e)
  } finally {
    myItemsLoading.value = false
  }
}

async function handleExchange() {
  if (!confirm('确定要交换吗？交换后双方的真实信息将互相公开。')) {
    return
  }
  exchanging.value = true
  try {
    await createExchange(selectedMyItemId.value, route.params.id)
    alert('交换成功！双方的真实信息已互相公开，请通过联系方式联系对方完成交换。')
    loadItem()
  } catch (e) {
    alert('交换失败：' + (e.response && e.response.data ? e.response.data.error : e.message))
  } finally {
    exchanging.value = false
  }
}

function goToDetail(id) {
  router.push(`/item/${id}`)
}

onMounted(function() {
  loadItem()
  loadMyItems()
  loadSimilarItems()
})
</script>
