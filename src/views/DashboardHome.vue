<template>
  <div class="home-container">
    <el-container>
      <el-aside width="220px" class="sidebar">
        <div class="sidebar-logo">
          <i class="el-icon-reading"></i>
          <span>云借阅系统</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical"
          @open="handleOpen"
          @close="handleClose"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
        >
          <el-sub-menu index="1">
            <template #title>
              <i class="el-icon-menu"></i>
              <span>图书管理</span>
            </template>
            <el-menu-item index="/recommend">
              <i class="el-icon-s-promotion"></i>
              <span>新书推荐</span>
            </el-menu-item>
            <el-menu-item index="/book-manage" v-if="isAdmin">
              <i class="el-icon-s-order"></i>
              <span>图书管理</span>
            </el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="2">
            <template #title>
              <i class="el-icon-s-cooperation"></i>
              <span>借阅管理</span>
            </template>
            <el-menu-item index="/current-borrow">
              <i class="el-icon-s-claim"></i>
              <span>当前借阅</span>
            </el-menu-item>
            <el-menu-item index="/borrow-record">
              <i class="el-icon-document"></i>
              <span>借阅记录</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item index="/dashboard">
            <i class="el-icon-s-data"></i>
            <span>系统概览</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header height="60px" class="main-header">
          <div class="header-content">
            <div class="toggle-sidebar">
              <i class="el-icon-s-fold"></i>
            </div>
            <div class="breadcrumb">
              <i class="el-icon-location"></i>
              <span>{{ getBreadcrumbText }}</span>
            </div>
            <div class="user-info">
              <el-badge :value="5" class="notification-badge">
                <i class="el-icon-bell"></i>
              </el-badge>
              <el-avatar size="small" :src="userInfo.avatar || defaultAvatar"></el-avatar>
              <span class="username">{{ userInfo.name || userInfo.username || '游客' }}</span>
              <el-dropdown @command="handleCommand" trigger="click">
                <span class="el-dropdown-link">
                  <i class="el-icon-caret-bottom"></i>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">
                      <i class="el-icon-user"></i> 个人信息
                    </el-dropdown-item>
                    <el-dropdown-item command="changePwd">
                      <i class="el-icon-key"></i> 修改密码
                    </el-dropdown-item>
                    <el-dropdown-item divided command="logout">
                      <i class="el-icon-switch-button"></i> 退出登录
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <!-- 添加独立的退出按钮 -->
              <el-button
                type="danger"
                size="small"
                icon="el-icon-switch-button"
                @click="handleLogout"
                style="margin-left: 15px;"
              >
                退出
              </el-button>
            </div>
          </div>
        </el-header>
        
        <el-main>
          <!-- 系统首页概览内容 -->
          <div v-if="$route.path === '/dashboard' || $route.path === '/'">
            <el-row :gutter="20" class="overview-cards">
              <el-col :span="6">
                <!-- 概览卡片区域修改 -->
<el-card shadow="hover" class="overview-card book-total">
  <div class="card-icon">
    <i class="el-icon-notebook-2"></i>
  </div>
  <div class="card-content">
    <div class="card-title">馆藏总量</div>
    <div class="card-value">{{ statistics.totalBooks || 0 }}</div>
  </div>
</el-card>

              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="overview-card borrowed">
                  <div class="card-icon">
                    <i class="el-icon-s-claim"></i>
                  </div>
                  <div class="card-content">
                    <div class="card-title">借出总数</div>
                    <div class="card-value">{{ statistics.borrowedBooks || 0 }}</div>
                    <div class="card-footer">
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card shadow="hover" class="overview-card recommended">
                  <div class="card-icon">
                    <i class="el-icon-star-on"></i>
                  </div>
                  <div class="card-content">
                    <div class="card-title">推荐图书</div>
                    <div class="card-value">{{ statistics.recommendedBooks || 0 }}</div>
                    <div class="card-footer">
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <!-- 将借阅人数改为用户总数 -->
<el-card shadow="hover" class="overview-card users">
  <div class="card-icon">
    <i class="el-icon-user"></i>
  </div>
  <div class="card-content">
    <div class="card-title">用户总数</div>
    <div class="card-value">{{ statistics.totalUsers || 0 }}</div>
  </div>
</el-card>
              </el-col>
            </el-row>
            
            <el-row :gutter="20" class="charts-row">
              <el-col :span="16">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
  <div class="card-header">
    <span>近期借阅趋势</span>
    <el-radio-group v-model="timeRange" size="small">
      <el-radio-button label="week">周</el-radio-button>
      <el-radio-button label="month">月</el-radio-button>
      <el-radio-button label="year">年</el-radio-button>
    </el-radio-group>
  </div>
</template>
                  <div class="borrow-trend-chart" style="height: 350px;">
                    <!-- 这里可以集成ECharts等图表库 -->
                    <div class="chart-placeholder">
                      <i class="el-icon-data-line"></i>
                      <p>借阅趋势图表</p>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
  <div class="card-header">
    <span>图书分类占比</span>
  </div>
</template>
                  <div class="category-chart" style="height: 350px;">
                    <!-- 添加加载状态 -->
                    <el-empty v-if="loading" description="数据加载中...">
                      <template #image>
                        <i class="el-icon-loading" style="font-size: 30px;"></i>
                      </template>
                    </el-empty>
                    <el-empty v-else-if="categoryData.length === 0" description="暂无分类数据"></el-empty>
                    <!-- ECharts 容器 -->
                    <div v-else ref="categoryChart" class="chart-container"></div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
          
          <!-- 其他路由的内容 -->
          <router-view v-else />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import * as echarts from 'echarts/core';
import { PieChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

// 注册必要的组件
echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  PieChart,
  CanvasRenderer
]);

export default {
  name: 'DashboardHomePage',
  data() {
    return {
      defaultAvatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
      timeRange: 'month',
      statistics: {
        totalBooks: 2846,
        borrowedBooks: 315,
        recommendedBooks: 78,
        activeUsers: 423
      },
      latestBooks: [
        { title: '人工智能导论', author: '李明', createTime: '2023-05-15' },
        { title: '数据结构与算法', author: '张三', createTime: '2023-05-12' },
        { title: '机器学习实战', author: '王五', createTime: '2023-05-10' },
        { title: '网络安全基础', author: '赵六', createTime: '2023-05-08' },
        { title: '云计算架构', author: '刘七', createTime: '2023-05-06' }
      ],
      popularBooks: [
        { title: '深度学习入门', borrowCount: 128, category: '计算机科学' },
        { title: '摄影艺术', borrowCount: 98, category: '艺术' },
        { title: '经济学原理', borrowCount: 85, category: '经济' },
        { title: '心理学与生活', borrowCount: 72, category: '心理学' },
        { title: '时间简史', borrowCount: 67, category: '科学' }
      ],
      loading: true, // 添加加载状态
      categoryData: [],
      categoryChart: null,
      categoryColors: [
        '#1890ff', '#13c2c2', '#52c41a', '#faad14', '#f5222d',
        '#722ed1', '#eb2f96', '#fa8c16', '#a0d911', '#fadb14'
      ]
    }
  },
  computed: {
    ...mapState('user', ['userInfo']),
    activeMenu() {
      return this.$route.path
    },
    isAdmin() {
      return this.userInfo && this.userInfo.role === 'admin'
    },
    getBreadcrumbText() {
      const path = this.$route.path
      const pathMap = {
        '/': '系统概览',
        '/dashboard': '系统概览',
        '/recommend': '新书推荐',
        '/book-manage': '图书管理',
        '/current-borrow': '当前借阅',
        '/borrow-record': '借阅记录'
      }
      return pathMap[path] || '页面不存在'
    }
  },
  mounted() {
    // 在组件挂载后初始化图表
    this.$nextTick(() => {
      window.addEventListener('resize', this.resizeChart);
    });
  },
  beforeUnmount() {
    // 组件销毁前移除事件监听
    window.removeEventListener('resize', this.resizeChart);
    if (this.categoryChart) {
      this.categoryChart.dispose();
    }
  },
  created() {
    // 在这里获取统计数据
    this.fetchDashboardData()
  },
  methods: {
    ...mapActions('book', ['getAllBooks', 'getRecommendedBooks']),
    ...mapActions('borrow', ['getCurrentBorrowings']),
    
    handleOpen(key, keyPath) {
      console.log(key, keyPath)
    },
    handleClose(key, keyPath) {
      console.log(key, keyPath)
    },
  // 修改 handleCommand 方法，使用新的 handleLogout 方法
  handleCommand(command) {
   if (command === 'logout') {
       this.handleLogout(); // 使用上面定义的方法
    } else if (command === 'profile') {
      this.$message.info('个人信息页面开发中');
    } else if (command === 'changePwd') {
     this.$message.info('修改密码页面开发中');
    }
  },  
    formatDate(dateString) {
      if (!dateString) return '未知'
      const date = new Date(dateString)
      return date.toLocaleDateString()
    },
    async fetchDashboardData() {
      try {
        this.loading = true;
        // 获取所有数据
        const booksResult = await this.getAllBooks();
        const recommendedResult = await this.getRecommendedBooks();
        const borrowingsResult = await this.getCurrentBorrowings();
        const usersResult = await this.$store.dispatch('user/getAllUsers');
        
        // 更新统计数据
        this.statistics = {
          totalBooks: booksResult?.total || this.statistics.totalBooks,
          borrowedBooks: borrowingsResult?.length || this.statistics.borrowedBooks,
          recommendedBooks: recommendedResult?.length || this.statistics.recommendedBooks,
          totalUsers: usersResult?.length || 0
        }
        
        // 处理图书分类数据
        if (booksResult && booksResult.list && booksResult.list.length > 0) {
          this.processCategoryData(booksResult.list);
        }
        
        this.loading = false;
      } catch (error) {
        console.error('获取仪表盘数据失败:', error);
        this.loading = false;
      }
    },
    // 处理分类数据
    processCategoryData(books) {
      // 统计各分类数量
      const categoryCount = {};
      
      books.forEach(book => {
        const category = book.category || '未分类';
        if (categoryCount[category]) {
          categoryCount[category]++;
        } else {
          categoryCount[category] = 1;
        }
      });
      
      // 转换为饼图所需的数据格式
      this.categoryData = Object.keys(categoryCount).map(name => {
        return {
          name: name,
          value: categoryCount[name]
        };
      });
      
      // 按数量降序排序
      this.categoryData.sort((a, b) => b.value - a.value);
      
      // 如果分类过多，只取前7个，其他合并为"其他"
      if (this.categoryData.length > 7) {
        const topCategories = this.categoryData.slice(0, 6);
        const otherCategories = this.categoryData.slice(6);
        
        const otherCount = otherCategories.reduce((sum, item) => sum + item.value, 0);
        
        topCategories.push({
          name: '其他',
          value: otherCount
        });
        
        this.categoryData = topCategories;
      }
      
      // 初始化图表
      this.$nextTick(() => {
        this.initCategoryChart();
      });
    },
    
    // 初始化分类图表
    initCategoryChart() {
      if (this.categoryChart) {
        this.categoryChart.dispose();
      }
      
      // 确保DOM元素存在
      if (!this.$refs.categoryChart) return;
      
      this.categoryChart = echarts.init(this.$refs.categoryChart);
      
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 10,
          top: 'center',
          data: this.categoryData.map(item => item.name)
        },
        series: [
          {
            name: '图书分类',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: {
              show: false,
              position: 'center'
            },
            emphasis: {
              label: {
                show: true,
                fontSize: '18',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: this.categoryData
          }
        ],
        color: this.categoryColors
      };
      
      this.categoryChart.setOption(option);
    },
    
    // 响应窗口大小变化
    resizeChart() {
      if (this.categoryChart) {
        this.categoryChart.resize();
      }
    },
    
    // 专门的退出方法
    async handleLogout() {
      try {
        await this.$store.dispatch('user/logout');
        this.$message.success('退出登录成功');
        
        // 使用 window.location.href 而不是 router.push 确保完全刷新页面
        window.location.href = '/login';
      } catch (error) {
        console.error('退出失败:', error);
        this.$message.error('退出失败，正在尝试强制登出...');
        
        // 即使出错，也强制清除所有状态并跳转到登录页
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        localStorage.removeItem('userRole');
        localStorage.removeItem('library_token');
        
        window.location.href = '/login';
      }
    }
  }
}
</script>

<style scoped>
.home-container {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background-color: #304156;
  transition: width 0.3s;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  z-index: 10;
}

.sidebar-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #1f2d3d;
}

.sidebar-logo i {
  margin-right: 8px;
  font-size: 22px;
}

.el-menu-vertical {
  border-right: none;
}

.main-header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  position: relative;
  padding: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
}

.toggle-sidebar {
  font-size: 20px;
  cursor: pointer;
  color: #606266;
}

.breadcrumb {
  font-size: 14px;
  color: #606266;
}

.breadcrumb i {
  margin-right: 5px;
}

.user-info {
  display: flex;
  align-items: center;
}

.notification-badge {
  margin-right: 20px;
  cursor: pointer;
}

.el-avatar {
  margin-right: 8px;
}

.username {
  margin-right: 8px;
  font-size: 14px;
  color: #606266;
}

.el-dropdown-link {
  cursor: pointer;
  color: #606266;
}

.el-main {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}

/* 概览卡片样式 */
.overview-cards {
  margin-bottom: 20px;
}

.overview-card {
  height: 120px;
  display: flex;
  align-items: center;
  overflow: hidden;
  position: relative;
}

.card-icon {
  font-size: 48px;
  padding: 0 20px;
  color: rgba(0, 0, 0, 0.15);
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 8px;
}

.card-footer {
  font-size: 12px;
  color: #909399;
}

.increase {
  color: #67c23a;
  margin-left: 5px;
}

.decrease {
  color: #f56c6c;
  margin-left: 5px;
}

/* 不同卡片的样式 */
.book-total .card-icon {
  color: rgba(24, 144, 255, 0.25);
}

.book-total .card-value {
  color: #1890ff;
}

.borrowed .card-icon {
  color: rgba(250, 173, 20, 0.25);
}

.borrowed .card-value {
  color: #faad14;
}

.recommended .card-icon {
  color: rgba(245, 34, 45, 0.25);
}

.recommended .card-value {
  color: #f5222d;
}

.users .card-icon {
  color: rgba(82, 196, 26, 0.25);
}

.users .card-value {
  color: #52c41a;
}

/* 图表区域样式 */
.charts-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #909399;
}

.chart-placeholder i {
  font-size: 50px;
  margin-bottom: 10px;
}

/* 添加到现有的 style 部分 */
.chart-container {
  width: 100%;
  height: 100%;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .overview-cards .el-col {
    width: 50%;
    margin-bottom: 20px;
  }
  
  .charts-row .el-col {
    width: 100%;
    margin-bottom: 20px;
  }
}

@media (max-width: 768px) {
  .overview-cards .el-col {
    width: 100%;
  }
  
  .el-aside {
    width: 64px !important;
  }
  
  .sidebar-logo span {
    display: none;
  }
}
</style>