<template>
  <div class="book-recommend">
    <el-page-header @back="goBack" content="新书推荐"></el-page-header>
    <el-input 
      v-model="searchKey" 
      placeholder="请输入图书名称" 
      @keyup.enter="handleSearch"
      style="width: 300px; margin-bottom: 20px"
    >
      <template #append>
        <el-button @click="handleSearch">搜索</el-button>
      </template>
    </el-input>
    
    <el-row :gutter="20">
      <el-col :span="6" v-for="book in displayBooks" :key="book.id">
        <el-card shadow="hover">
          <template #header>
            <div class="clearfix">
              <span>{{ book.title }}</span>
              <el-tag v-if="book.isRecommended" type="success">推荐</el-tag>
            </div>
          </template>
          <div class="book-image">
            <img :src="book.coverUrl || 'https://picsum.photos/200/300'" alt="图书封面" class="cover">
          </div>
          <div class="book-info">
            <p>作者: {{ book.author }}</p>
            <p>出版社: {{ book.publisher }}</p>
            <p>出版日期: {{ formatDate(book.publicationDate) }}</p>
            <p>库存: {{ book.stock }} 本</p>
            <el-button 
              v-if="book.stock > 0" 
              type="primary" 
              size="small" 
              @click="handleBorrow(book.id)"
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
      total: 0,
      searchResults: [] // Store search results separately
    }
  },
  computed: {
    ...mapState('book', ['recommendedBooks']),
    displayBooks() {
      // Show search results if available, otherwise show recommended books
      return this.searchResults.length > 0 ? this.searchResults : this.recommendedBooks
    }
  },
  created() {
    this.fetchRecommendedBooks()
  },
  methods: {
    ...mapActions('book', {
      fetchRecommendedBooks: 'getRecommendedBooks',
      fetchSearchBooks: 'searchBooks',
      doBorrowBook: 'borrowBook'
    }),
    formatDate(dateString) {
      if (!dateString) return '未知';
      const date = new Date(dateString);
      return date.toLocaleDateString();
    },
    goBack() {
      this.$router.go(-1)
    },
    async handleCurrentChange(page) {
      this.currentPage = page
      if (this.searchKey.trim()) {
        await this.performSearch()
      } else {
        await this.fetchRecommendedBooks()
      }
    },
    async handleSizeChange(size) {
      this.pageSize = size
      if (this.searchKey.trim()) {
        await this.performSearch()
      } else {
        await this.fetchRecommendedBooks()
      }
    },
    async handleSearch() {
      if (!this.searchKey.trim()) {
        this.searchResults = []
        return this.fetchRecommendedBooks()
      }
      await this.performSearch()
    },
    async performSearch() {
      try {
        const result = await this.fetchSearchBooks({ 
          keyword: this.searchKey.trim()
        })
        this.searchResults = result
        this.total = result.length
      } catch (error) {
        this.$message.error(error.message || '搜索失败')
      }
    },
    async handleBorrow(bookId) {  // 添加参数接收
      try {
        await this.doBorrowBook(bookId)  // 使用传入的参数
        this.$message.success('借阅成功')
        // Refresh data after borrowing
        if (this.searchKey.trim()) {
          await this.performSearch()
        } else {
          await this.fetchRecommendedBooks()
        }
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