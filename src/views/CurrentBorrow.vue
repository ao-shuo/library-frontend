<template>
  <div class="current-borrow">
    <el-page-header @back="goBack" content="当前借阅"></el-page-header>
    
    <el-table :data="currentBorrowings" style="width: 100%">
      <el-table-column prop="book.title" label="图书名称" width="180"></el-table-column>
      <el-table-column prop="book.author" label="作者" width="120"></el-table-column>
      <el-table-column prop="book.publisher" label="出版社" width="150"></el-table-column>
      <el-table-column label="封面" width="100">
        <template #default="scope">
          <img 
            :src="getBookCover(scope.row)" 
            alt="图书封面" 
            class="small-cover"
          >
        </template>
      </el-table-column>
      <el-table-column label="借阅日期" width="140">
        <template #default="scope">
          {{ formatDate(scope.row.borrowDate) }}
        </template>
      </el-table-column>
      <el-table-column label="应还日期" width="140">
        <template #default="scope">
          {{ formatDate(scope.row.expectedReturnDate) }}
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button 
            type="primary" 
            size="small" 
            @click="handleReturn(scope.row.id)"
            :disabled="scope.row.actualReturnDate"
          >
            {{ scope.row.actualReturnDate ? '已归还' : '归还' }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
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
  name: 'CurrentBorrow',
  data() {
    return {
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  computed: {
    ...mapState('borrow', ['currentBorrowings'])
  },
  created() {
    this.fetchCurrentBorrowings()
  },
  methods: {
    ...mapActions('borrow', {
      fetchCurrentBorrowings: 'getCurrentBorrowings',
      doReturnBook: 'returnBook'
    }),
    
    getBookCover(borrowRecord) {
      if (!borrowRecord || !borrowRecord.book) {
        return 'https://picsum.photos/80/120';
      }
      return borrowRecord.book.coverUrl || 'https://picsum.photos/80/120';
    },
    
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
      await this.fetchCurrentBorrowings()
    },
    async handleSizeChange(size) {
      this.pageSize = size
      await this.fetchCurrentBorrowings()
    },
    async handleReturn(borrowId) {
      try {
        await this.doReturnBook(borrowId)
        this.$message.success('归还成功')
        this.fetchCurrentBorrowings()
      } catch (error) {
        this.$message.error(error.message || '归还失败')
      }
    }
  }
}
</script>

<style scoped>
.current-borrow {
  padding: 20px;
}

.small-cover {
  width: 80px;
  height: 120px;
  object-fit: contain;
}
</style>