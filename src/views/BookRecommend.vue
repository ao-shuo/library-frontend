<template>
  <div class="book-recommend">
    <el-page-header @back="goBack" content="新书推荐"></el-page-header>
    <el-input 
      v-model="searchKey" 
      placeholder="请输入图书名称" 
      @keyup.enter="searchBooks"
      style="width: 300px; margin-bottom: 20px"
    >
      <template #append>
        <el-button @click="searchBooks">搜索</el-button>
      </template>
    </el-input>
    
    <el-row :gutter="20">
      <el-col :span="6" v-for="book in recommendedBooks" :key="book.id">
        <el-card shadow="hover">
          <template #header>
            <div class="clearfix">
              <span>{{ book.title }}</span>
              <el-tag v-if="book.isNew" type="success">新书</el-tag>
            </div>
          </template>
          <div class="book-image">
            <img :src="book.imageUrl || 'https://picsum.photos/200/300'" alt="图书封面" class="cover">
          </div>
          <div class="book-info">
            <p>作者: {{ book.author }}</p>
            <p>出版社: {{ book.publisher }}</p>
            <p>出版日期: {{ book.publishDate }}</p>
            <p>库存: {{ book.stock }} 本</p>
            <el-button 
              v-if="book.stock > 0" 
              type="primary" 
              size="small" 
              @click="borrowBook(book.id)"
            >
              借阅
            </el-button>
            <el-button 
              v-else 
              type="info" 
              size="small" 
              disabled
            >
              已借出
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="currentPage"
      :page-sizes="[5, 10, 20]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      style="margin-top: 20px"
    >
    </el-pagination>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'BookRecommend',
  data() {
    return {
      searchKey: '',
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  computed: {
    ...mapState('book', ['recommendedBooks'])
  },
  created() {
    this.getRecommendedBooks()
  },
  methods: {
    ...mapActions('book', ['getRecommendedBooks', 'borrowBook', 'searchBooks']),
    goBack() {
      this.$router.go(-1)
    },
    async handleCurrentChange(page) {
      this.currentPage = page
      await this.getRecommendedBooks({ page: this.currentPage, pageSize: this.pageSize })
    },
    async handleSizeChange(size) {
      this.pageSize = size
      await this.getRecommendedBooks({ page: this.currentPage, pageSize: this.pageSize })
    },
    async searchBooks() {
      if (!this.searchKey.trim()) {
        return this.getRecommendedBooks()
      }
      try {
        const result = await this.searchBooks({ 
          keyword: this.searchKey.trim(),
          page: this.currentPage,
          pageSize: this.pageSize
        })
        this.recommendedBooks = result.list
        this.total = result.total
      } catch (error) {
        this.$message.error(error.message || '搜索失败')
      }
    },
    async borrowBook(bookId) {
      try {
        await this.borrowBook(bookId)
        this.$message.success('借阅成功')
        this.getRecommendedBooks()
      } catch (error) {
        this.$message.error(error.message || '借阅失败')
      }
    }
  }
}
</script>

<style scoped>
.book-recommend {
  padding: 20px;
}

.book-image {
  display: flex;
  justify-content: center;
  margin-bottom: 15px;
}

.cover {
  max-width: 100%;
  height: 200px;
  object-fit: contain;
}

.book-info {
  padding: 10px;
}
</style>