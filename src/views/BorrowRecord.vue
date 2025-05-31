<template>
  <div class="borrow-record-container">
    <el-card class="filter-container">
      <div class="filter-item">
        <el-input
          v-model="searchQuery"
          placeholder="搜索书名/借阅人"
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
      
      <div class="filter-item">
        <el-select v-model="statusFilter" placeholder="借阅状态" @change="handleSearch">
          <el-option label="全部" value="" />
          <el-option label="已借出" value="borrowed" />
          <el-option label="已归还" value="returned" />
          <el-option label="已逾期" value="overdue" />
        </el-select>
      </div>
      
      <div class="filter-item">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleSearch"
        />
      </div>
    </el-card>

    <el-card class="table-container">
      <el-table
        v-loading="loading"
        :data="borrowRecords"
        border
        style="width: 100%"
      >
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column prop="book.title" label="书名" min-width="160">
          <template #default="scope">
            <span>{{ scope.row.book?.title || scope.row.title || '未知书名' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="book.author" label="作者" width="120">
          <template #default="scope">
            <span>{{ scope.row.book?.author || scope.row.author || '未知作者' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="user.name" label="借阅人" width="100">
          <template #default="scope">
            <span>{{ scope.row.user?.name || scope.row.username || '未知用户' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="borrowDate" label="借阅日期" width="120" />
        <el-table-column prop="expectedReturnDate" label="应还日期" width="120" />
        <el-table-column prop="actualReturnDate" label="实际归还日期" width="120">
          <template #default="scope">
            <span>{{ scope.row.actualReturnDate || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getBorrowStatusType(scope.row)">
              {{ getBorrowStatusText(scope.row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="scope">
            <el-button
              v-if="!scope.row.actualReturnDate"
              type="primary"
              size="small"
              @click="handleReturn(scope.row)"
            >
              归还图书
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="viewDetails(scope.row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:currentPage="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 归还图书对话框 -->
    <el-dialog
      v-model="returnDialogVisible"
      title="归还图书"
      width="30%"
    >
      <div v-if="currentRecord">
        <p><strong>书名：</strong>{{ currentRecord.book?.title || currentRecord.title }}</p>
        <p><strong>借阅人：</strong>{{ currentRecord.user?.name || currentRecord.username }}</p>
        <p><strong>借阅日期：</strong>{{ currentRecord.borrowDate }}</p>
        <p><strong>应还日期：</strong>{{ currentRecord.expectedReturnDate }}</p>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="returnDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmReturn">确认归还</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="借阅详情"
      width="40%"
    >
      <div v-if="currentRecord" class="record-details">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="书名">
            {{ currentRecord.book?.title || currentRecord.title }}
          </el-descriptions-item>
          <el-descriptions-item label="作者">
            {{ currentRecord.book?.author || currentRecord.author }}
          </el-descriptions-item>
          <el-descriptions-item label="ISBN">
            {{ currentRecord.book?.isbn || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="借阅人">
            {{ currentRecord.user?.name || currentRecord.username }}
          </el-descriptions-item>
          <el-descriptions-item label="借阅日期">
            {{ currentRecord.borrowDate }}
          </el-descriptions-item>
          <el-descriptions-item label="应还日期">
            {{ currentRecord.expectedReturnDate }}
          </el-descriptions-item>
          <el-descriptions-item label="实际归还日期">
            {{ currentRecord.actualReturnDate || '未归还' }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getBorrowStatusType(currentRecord)">
              {{ getBorrowStatusText(currentRecord) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapActions } from 'vuex';
import { Search } from '@element-plus/icons-vue';

export default {
  name: 'BorrowRecord',
  components: {
    Search
  },
  data() {
    return {
      loading: false,
      borrowRecords: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      searchQuery: '',
      statusFilter: '',
      dateRange: null,
      returnDialogVisible: false,
      detailDialogVisible: false,
      currentRecord: null
    };
  },
  created() {
    this.fetchBorrowRecords();
  },
  methods: {
    ...mapActions('borrow', ['getBorrowHistory', 'returnBook']),
    
    // 获取借阅记录
    async fetchBorrowRecords() {
      this.loading = true;
      try {
        const params = {
          page: this.currentPage,
          pageSize: this.pageSize,
          keyword: this.searchQuery,
          status: this.statusFilter,
          startDate: this.dateRange ? this.dateRange[0] : null,
          endDate: this.dateRange ? this.dateRange[1] : null
        };
        
        const response = await this.getBorrowHistory(params);
        
        // 处理响应数据
        if (response && response.list) {
          // 如果返回的是分页对象
          this.borrowRecords = response.list;
          this.total = response.total;
        } else if (Array.isArray(response)) {
          // 如果直接返回数组，进行本地分页
          this.total = response.length;
          
          // 过滤数据
          let filteredRecords = response;
          
          // 应用状态过滤
          if (this.statusFilter) {
            filteredRecords = filteredRecords.filter(record => {
              if (this.statusFilter === 'borrowed') {
                return !record.actualReturnDate;
              } else if (this.statusFilter === 'returned') {
                return !!record.actualReturnDate;
              } else if (this.statusFilter === 'overdue') {
                return !record.actualReturnDate && 
                       new Date(record.expectedReturnDate) < new Date();
              }
              return true;
            });
          }
          
          // 应用关键词搜索
          if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filteredRecords = filteredRecords.filter(record => {
              const bookTitle = record.book?.title || record.title || '';
              const userName = record.user?.name || record.username || '';
              return bookTitle.toLowerCase().includes(query) || 
                     userName.toLowerCase().includes(query);
            });
          }
          
          // 应用日期过滤
          if (this.dateRange && this.dateRange[0] && this.dateRange[1]) {
            const startDate = new Date(this.dateRange[0]);
            const endDate = new Date(this.dateRange[1]);
            filteredRecords = filteredRecords.filter(record => {
              const borrowDate = new Date(record.borrowDate);
              return borrowDate >= startDate && borrowDate <= endDate;
            });
          }
          
          // 更新总数并进行本地分页
          this.total = filteredRecords.length;
          const start = (this.currentPage - 1) * this.pageSize;
          const end = start + this.pageSize;
          this.borrowRecords = filteredRecords.slice(start, end);
        }
      } catch (error) {
        console.error('获取借阅记录失败:', error);
        this.$message.error('获取借阅记录失败，请稍后重试');
      } finally {
        this.loading = false;
      }
    },
    
    // 处理搜索
    handleSearch() {
      this.currentPage = 1;
      this.fetchBorrowRecords();
    },
    
    // 处理每页条数变化
    handleSizeChange(size) {
      this.pageSize = size;
      this.fetchBorrowRecords();
    },
    
    // 处理页码变化
    handleCurrentChange(page) {
      this.currentPage = page;
      this.fetchBorrowRecords();
    },
    
    // 获取借阅状态文本
    getBorrowStatusText(record) {
      if (record.actualReturnDate) {
        return '已归还';
      } else if (new Date(record.expectedReturnDate) < new Date()) {
        return '已逾期';
      } else {
        return '借阅中';
      }
    },
    
    // 获取状态标签类型
    getBorrowStatusType(record) {
      if (record.actualReturnDate) {
        return 'success';
      } else if (new Date(record.expectedReturnDate) < new Date()) {
        return 'danger';
      } else {
        return 'warning';
      }
    },
    
    // 处理归还图书
    handleReturn(record) {
      this.currentRecord = record;
      this.returnDialogVisible = true;
    },
    
    // 确认归还
    async confirmReturn() {
      try {
        if (!this.currentRecord || !this.currentRecord.id) {
          this.$message.error('无效的借阅记录');
          return;
        }
        
        await this.returnBook(this.currentRecord.id);
        this.$message.success('图书归还成功');
        this.returnDialogVisible = false;
        this.fetchBorrowRecords();
      } catch (error) {
        console.error('图书归还失败:', error);
        this.$message.error('图书归还失败，请稍后重试');
      }
    },
    
    // 查看详情
    viewDetails(record) {
      this.currentRecord = record;
      this.detailDialogVisible = true;
    }
  }
};
</script>

<style scoped>
.borrow-record-container {
  padding: 20px;
}

.filter-container {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.filter-item {
  margin-right: 15px;
}

.table-container {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.record-details {
  padding: 10px;
}
</style>