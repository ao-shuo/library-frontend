<template>
  <div class="book-management">
    <el-page-header @back="goBack" content="图书管理"></el-page-header>
    
    <!-- 搜索和添加按钮区域 -->
    <div class="operation-bar">
      <el-input 
        v-model="searchKey" 
        placeholder="请输入图书名称" 
        @keyup.enter="handleSearch"
        style="width: 300px;"
      >
        <template #append>
          <el-button @click="handleSearch">搜索</el-button>
        </template>
      </el-input>
      
      <el-button type="primary" @click="handleAdd">添加图书</el-button>
    </div>
    
    <!-- 图书表格 -->
    <el-table :data="books" style="width: 100%" border>
      <el-table-column prop="id" label="ID" width="80"></el-table-column>
      <el-table-column prop="title" label="书名" width="180"></el-table-column>
      <el-table-column prop="author" label="作者" width="120"></el-table-column>
      <el-table-column prop="publisher" label="出版社" width="150"></el-table-column>
      <el-table-column label="封面" width="100">
        <template #default="scope">
          <img 
            :src="scope.row.coverUrl || 'https://picsum.photos/80/120'" 
            alt="图书封面" 
            class="small-cover"
          >
        </template>
      </el-table-column>
      <el-table-column prop="publicationDate" label="出版日期" width="140">
        <template #default="scope">
          {{ formatDate(scope.row.publicationDate) }}
        </template>
      </el-table-column>
      <el-table-column prop="category" label="分类" width="120"></el-table-column>
      <el-table-column prop="stock" label="库存" width="80"></el-table-column>
      <el-table-column label="推荐" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.isRecommended" type="success">推荐</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button 
            type="primary" 
            size="small" 
            @click="handleEdit(scope.row)"
          >
            编辑
          </el-button>
          <el-button 
            type="danger" 
            size="small" 
            @click="handleDelete(scope.row.id)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="currentPage"
      :page-sizes="[5, 10, 20, 50]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      style="margin-top: 20px"
    >
    </el-pagination>
    
    <!-- 添加/编辑图书对话框 -->
    <el-dialog 
      :title="dialogType === 'add' ? '添加图书' : '编辑图书'" 
      v-model="dialogVisible"
    >
      <el-form :model="bookForm" :rules="rules" ref="bookFormRef" label-width="100px">
        <el-form-item label="书名" prop="title">
          <el-input v-model="bookForm.title"></el-input>
        </el-form-item>
        <el-form-item label="作者" prop="author">
          <el-input v-model="bookForm.author"></el-input>
        </el-form-item>
        <el-form-item label="出版社" prop="publisher">
          <el-input v-model="bookForm.publisher"></el-input>
        </el-form-item>
        <el-form-item label="出版日期" prop="publicationDate">
          <el-date-picker 
            v-model="bookForm.publicationDate" 
            type="date" 
            placeholder="选择日期"
            value-format="yyyy-MM-dd"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="ISBN" prop="isbn">
          <el-input v-model="bookForm.isbn"></el-input>
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-input v-model="bookForm.category"></el-input>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input type="textarea" v-model="bookForm.description"></el-input>
        </el-form-item>
        <el-form-item label="封面URL" prop="coverUrl">
          <el-input v-model="bookForm.coverUrl"></el-input>
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="bookForm.stock" :min="0"></el-input-number>
        </el-form-item>
        <el-form-item label="是否推荐" prop="isRecommended">
          <el-switch v-model="bookForm.isRecommended"></el-switch>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'BookManagement',
  data() {
    return {
      searchKey: '',
      currentPage: 1,
      pageSize: 10,
      total: 0,
      dialogVisible: false,
      dialogType: 'add', // 'add' or 'edit'
      bookForm: {
        id: null,
        title: '',
        author: '',
        publisher: '',
        publicationDate: '',
        isbn: '',
        category: '',
        description: '',
        coverUrl: '',
        stock: 0,
        isRecommended: false
      },
      rules: {
        title: [
          { required: true, message: '请输入书名', trigger: 'blur' }
        ],
        author: [
          { required: true, message: '请输入作者', trigger: 'blur' }
        ],
        publisher: [
          { required: true, message: '请输入出版社', trigger: 'blur' }
        ],
        isbn: [
          { required: true, message: '请输入ISBN', trigger: 'blur' }
        ],
        stock: [
          { required: true, message: '请输入库存数量', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    ...mapState('book', ['books'])
  },
  created() {
    this.fetchBooks()
  },
  methods: {
    ...mapActions('book', {
      fetchAllBooks: 'getAllBooks',
      fetchSearchBooks: 'searchBooks',
      addBookAction: 'addBook',
      updateBookAction: 'updateBook',
      deleteBookAction: 'deleteBook'
    }),
    formatDate(dateString) {
      if (!dateString) return '未知';
      const date = new Date(dateString);
      return date.toLocaleDateString();
    },
    goBack() {
      this.$router.go(-1)
    },
    async fetchBooks() {
      try {
        const result = await this.fetchAllBooks({
          page: this.currentPage,
          pageSize: this.pageSize,
          keyword: this.searchKey.trim()
        })
        if (result && result.total) {
          this.total = result.total
        }
      } catch (error) {
        this.$message.error(error.message || '获取图书列表失败')
      }
    },
    async handleCurrentChange(page) {
      this.currentPage = page
      await this.fetchBooks()
    },
    async handleSizeChange(size) {
      this.pageSize = size
      this.currentPage = 1
      await this.fetchBooks()
    },
    async handleSearch() {
      this.currentPage = 1
      await this.fetchBooks()
    },
    handleAdd() {
      this.dialogType = 'add'
      this.resetForm()
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogType = 'edit'
      this.bookForm = JSON.parse(JSON.stringify(row)) // 深拷贝避免引用问题
      this.dialogVisible = true
    },
    async handleDelete(id) {
      this.$confirm('确认删除该图书?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await this.deleteBookAction(id)
          this.$message.success('删除成功')
          this.fetchBooks()
        } catch (error) {
          this.$message.error(error.message || '删除失败')
        }
      }).catch(() => {
        this.$message.info('已取消删除')
      })
    },
    resetForm() {
      this.bookForm = {
        id: null,
        title: '',
        author: '',
        publisher: '',
        publicationDate: '',
        isbn: '',
        category: '',
        description: '',
        coverUrl: '',
        stock: 0,
        isRecommended: false
      }
      // 如果表单已经被验证过，需要清除验证结果
      if (this.$refs.bookFormRef) {
        this.$refs.bookFormRef.resetFields()
      }
    },
submitForm() {
  this.$refs.bookFormRef.validate(async valid => {
    if (valid) {
      try {
        // 深拷贝表单数据，避免直接修改原始对象
        const formData = JSON.parse(JSON.stringify(this.bookForm));
        
        // 确保日期格式正确
        if (formData.publicationDate && typeof formData.publicationDate === 'string') {
          // 如果日期是无效的格式模板，设为空
          if (formData.publicationDate.includes('yyyy') || !formData.publicationDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
            formData.publicationDate = null;
          }
        }
        
        // 其他字段处理...
        
        if (this.dialogType === 'add') {
          await this.addBookAction(formData);
          this.$message.success('添加成功');
        } else {
          await this.updateBookAction(formData);
          this.$message.success('更新成功');
        }
        this.dialogVisible = false;
        this.fetchBooks();
      } catch (error) {
        this.$message.error(error.message || (this.dialogType === 'add' ? '添加失败' : '更新失败'));
      }
    } else {
      return false;
    }
  });
}
  }
}
</script>

<style scoped>
.book-management {
  padding: 20px;
}

.operation-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.small-cover {
  width: 80px;
  height: 120px;
  object-fit: contain;
}
</style>