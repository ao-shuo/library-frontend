<template>
  <div class="all-books-container">
    <!-- 搜索区域 - 移除了分类和状态过滤 -->
    <el-card class="filter-container">
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索书名/作者/ISBN"
          clearable
          @clear="handleSearch"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button @click="handleSearch">
              <el-icon><Search /></el-icon>
            </el-button>
          </template>
        </el-input>
      </div>
    </el-card>

    <!-- 图书列表区域 -->
    <el-card class="books-container">
      <el-row :gutter="20" class="book-list">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="book in books" :key="book.id" class="book-item-col">
          <el-card class="book-item" :body-style="{ padding: '0px' }">
            <div class="book-cover">
              <img :src="book.coverUrl || 'https://picsum.photos/200/300?random=' + book.id" alt="封面" />
              <div class="book-status" :class="{'status-borrowed': book.status === 'borrowed'}">
                {{ book.status === 'available' ? '可借阅' : '已借出' }}
              </div>
            </div>
            <div class="book-info">
              <h3 class="book-title">{{ book.title }}</h3>
              <p class="book-author">作者: {{ book.author }}</p>
              <p class="book-category">分类: {{ book.category || '未分类' }}</p>
              <div class="book-actions">
                <el-button 
                  type="primary" 
                  size="small" 
                  :disabled="book.status !== 'available'"
                  @click="handleBorrow(book)"
                >
                  借阅
                </el-button>
                <el-button 
                  type="info" 
                  size="small" 
                  @click="viewDetails(book)"
                >
                  详情
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:currentPage="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[12, 24, 48, 96]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 加载状态 -->
      <el-empty v-if="loading" description="数据加载中...">
        <template #image>
          <el-icon class="loading-icon"><Loading /></el-icon>
        </template>
      </el-empty>
      
      <!-- 无数据状态 -->
      <el-empty v-else-if="books.length === 0" description="暂无图书数据" />
    </el-card>

    <!-- 图书详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="图书详情"
      width="50%"
    >
      <div v-if="currentBook" class="book-details">
        <div class="book-detail-header">
          <div class="book-detail-cover">
            <img :src="currentBook.coverUrl || 'https://picsum.photos/200/300?random=' + currentBook.id" alt="封面" />
          </div>
          <div class="book-detail-info">
            <h2>{{ currentBook.title }}</h2>
            <p><strong>作者:</strong> {{ currentBook.author }}</p>
            <p><strong>出版社:</strong> {{ currentBook.publisher || '未知' }}</p>
            <p><strong>出版日期:</strong> {{ currentBook.publicationDate || '未知' }}</p>
            <p><strong>ISBN:</strong> {{ currentBook.isbn || '未知' }}</p>
            <p><strong>分类:</strong> {{ currentBook.category || '未分类' }}</p>
            <p><strong>状态:</strong> {{ currentBook.status === 'available' ? '可借阅' : '已借出' }}</p>
            <p v-if="currentBook.stock !== undefined"><strong>库存:</strong> {{ currentBook.stock }}</p>
          </div>
        </div>
        <div class="book-detail-description">
          <h3>图书简介</h3>
          <p>{{ currentBook.description || '暂无简介' }}</p>
        </div>
        <div class="book-detail-actions">
          <el-button 
            type="primary" 
            :disabled="currentBook.status !== 'available'"
            @click="handleBorrow(currentBook); detailDialogVisible = false"
          >
            借阅图书
          </el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 借阅确认对话框 -->
    <el-dialog
      v-model="borrowDialogVisible"
      title="借阅确认"
      width="30%"
    >
      <div v-if="currentBook">
        <p>您确定要借阅《{{ currentBook.title }}》吗？</p>
        <p>借阅期限：30天</p>
        <p>预计归还日期：{{ getBorrowReturnDate() }}</p>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="borrowDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmBorrow(currentBook.id)">确认借阅</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import { Search, Loading } from '@element-plus/icons-vue';

export default {
  name: 'AllBooks',
  components: {
    Search,
    Loading
  },
  data() {
    return {
      books: [],
      loading: false,
      currentPage: 1,
      pageSize: 12,
      total: 0,
      searchQuery: '',
      detailDialogVisible: false,
      borrowDialogVisible: false,
      currentBook: null
    };
  },
  computed: {
    ...mapState('user', ['userInfo', 'hasOverdueBooks']),
  },
  created() {
    this.fetchBooks();
  },
  methods: {
    ...mapActions({
      fetchAllBooks: 'book/getAllBooks',
      fetchBookList: 'book/getBookList',
      doBorrowBook: 'book/borrowBook'
    }),
    
    // 更新图书状态 - 新增方法
    updateBookStatus(book) {
      // 检查库存，如果有库存，则设置为可借阅状态
      if (book.stock && book.stock > 0) {
        book.status = 'available';
      } else {
        // 如果无库存，确保状态为已借出
        book.status = 'borrowed';
      }
      return book;
    },
    
    async fetchBooks() {
      this.loading = true;
      try {
        const params = {
          page: this.currentPage,
          pageSize: this.pageSize,
          keyword: this.searchQuery
        };
        
        const response = await this.fetchAllBooks(params);
        
        if (response && response.list) {
          // 更新每本书的状态
          this.books = response.list.map(book => this.updateBookStatus(book));
          this.total = response.total;
        } else if (Array.isArray(response)) {
          // 如果返回的是数组，先筛选再更新状态
          let filteredBooks = response;
          
          // 关键词搜索
          if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filteredBooks = filteredBooks.filter(book => 
              (book.title && book.title.toLowerCase().includes(query)) ||
              (book.author && book.author.toLowerCase().includes(query)) ||
              (book.isbn && book.isbn.toLowerCase().includes(query))
            );
          }
          
          // 更新每本书的状态
          filteredBooks = filteredBooks.map(book => this.updateBookStatus(book));
          
          this.total = filteredBooks.length;
          const start = (this.currentPage - 1) * this.pageSize;
          const end = start + this.pageSize;
          this.books = filteredBooks.slice(start, end);
        }
      } catch (error) {
        console.error('获取图书列表失败:', error);
        this.$message.error('获取图书列表失败，请稍后重试');
      } finally {
        this.loading = false;
      }
    },
    
    // 处理借阅
    handleBorrow(book) {
      // 检查用户是否有逾期图书
      if (this.hasOverdueBooks) {
        this.$message({
          type: 'warning',
          message: '您有逾期未还的图书，请先归还后再借阅新书',
          duration: 5000,
          showClose: true
        });
        return;
      }
      
      // 检查书籍状态
      book = this.updateBookStatus(book);
      
      if (book.status !== 'available') {
        this.$message.warning('该图书已被借出或无库存，无法借阅');
        return;
      }
      
      this.currentBook = book;
      this.borrowDialogVisible = true;
    },
    
    // 查看详情
    viewDetails(book) {
      // 更新当前书籍状态以确保最新
      this.currentBook = this.updateBookStatus(book);
      this.detailDialogVisible = true;
    },
    
    // 确认借阅
    async confirmBorrow(bookId) {
      try {
        if (!this.currentBook || !this.currentBook.id) {
          this.$message.error('无效的图书信息');
          return;
        }
        
        await this.doBorrowBook(bookId);
        this.$message.success(`成功借阅《${this.currentBook.title}》`);
        this.borrowDialogVisible = false;
        
        // 更新当前书籍的库存和状态
        if (this.currentBook) {
          this.currentBook.stock -= 1;
          this.currentBook = this.updateBookStatus(this.currentBook);
        }
        
        // 刷新图书列表
        this.fetchBooks();
      } catch (error) {
        console.error('图书借阅失败:', error);
        this.$message.error('图书借阅失败，请稍后重试');
      }
    },
    
    // 处理搜索
    handleSearch() {
      this.currentPage = 1;
      this.fetchBooks();
    },
    
    // 处理每页条数变化
    handleSizeChange(size) {
      this.pageSize = size;
      this.fetchBooks();
    },
    
    // 处理页码变化
    handleCurrentChange(page) {
      this.currentPage = page;
      this.fetchBooks();
    },
    
    // 获取预计归还日期
    getBorrowReturnDate() {
      const today = new Date();
      const returnDate = new Date(today);
      returnDate.setDate(today.getDate() + 30);
      return returnDate.toLocaleDateString();
    }
  }
};
</script>

<style scoped>
.all-books-container {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.search-box {
  width: 70%;
  max-width: 500px;
}

/* 移除了 .filter-item 样式 */

.books-container {
  min-height: 500px;
}

.book-list {
  margin-bottom: 20px;
}

.book-item-col {
  margin-bottom: 20px;
}

.book-item {
  height: 100%;
  transition: transform 0.3s;
}

.book-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.book-cover {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-status {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #67c23a;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.status-borrowed {
  background-color: #f56c6c;
}

.book-info {
  padding: 15px;
}

.book-title {
  margin: 0 0 10px 0;
  font-size: 16px;
  height: 40px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.book-author, .book-category {
  margin: 5px 0;
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-actions {
  margin-top: 15px;
  display: flex;
  justify-content: space-between;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.loading-icon {
  font-size: 30px;
  animation: rotating 2s linear infinite;
}

@keyframes rotating {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.book-detail-header {
  display: flex;
  margin-bottom: 20px;
}

.book-detail-cover {
  width: 200px;
  margin-right: 20px;
}

.book-detail-cover img {
  width: 100%;
  height: auto;
  border-radius: 4px;
}

.book-detail-info {
  flex: 1;
}

.book-detail-info h2 {
  margin-top: 0;
  margin-bottom: 15px;
}

.book-detail-info p {
  margin: 8px 0;
}

.book-detail-description {
  margin-bottom: 20px;
}

.book-detail-actions {
  margin-top: 20px;
}
</style>