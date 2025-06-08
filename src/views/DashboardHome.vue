<template>
  <!-- 主容器 -->
  <div class="home-container">
    <el-container>
      <!-- 左侧边栏 -->
      <el-aside width="220px" class="sidebar">
        <div class="sidebar-logo">
          <i class="el-icon-reading"></i>
          <span>云借阅系统</span>
        </div>
        <!-- 导航菜单 -->
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
        >
<!-- 图书管理菜单 -->
<el-sub-menu index="1">
  <template #title>
    <i class="el-icon-reading"></i>
    <span>图书服务</span>
  </template>
  <el-menu-item index="/all-books">
    <i class="el-icon-collection"></i>
    <span>所有图书</span>
  </el-menu-item>
  <el-menu-item index="/book-recommend"> <!-- 确保这里是 /book-recommend -->
    <i class="el-icon-star-on"></i>
    <span>推荐图书</span>
  </el-menu-item>
  <el-menu-item index="/book-manage" v-if="isAdmin">
    <i class="el-icon-s-order"></i>
    <span>图书管理</span>
  </el-menu-item>
</el-sub-menu>
          
          <!-- 借阅管理菜单 -->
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
          
          <!-- 系统概览菜单 -->
          <el-menu-item index="/dashboard">
            <i class="el-icon-s-data"></i>
            <span>系统概览</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 右侧主内容区 -->
      <el-container>
        <!-- 顶部导航栏 -->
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
              <el-avatar size="small" :src="userInfo?.avatar || defaultAvatar"></el-avatar>
              <span class="username">{{ userInfo?.name || userInfo?.username || '游客' }}</span>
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
        
        <!-- 主内容区域 -->
        <el-main>
          <!-- 系统首页概览内容 -->
          <div v-if="$route.path === '/dashboard' || $route.path === '/'">
            <!-- 概览卡片区域 -->
            <el-row :gutter="20" class="overview-cards">
              <!-- 馆藏总量卡片 -->
              <el-col :span="6">
                <el-card shadow="hover" class="overview-card book-total">
                  <div class="card-icon">
                    <i class="el-icon-notebook-2"></i>
                  </div>
                  <div class="card-content">
                    <div class="card-title">馆藏总量</div>
                    <div class="card-value">{{ statistics.totalBooks }}</div>
                  </div>
                </el-card>
              </el-col>
              
              <!-- 借出总数卡片 -->
              <el-col :span="6">
                <el-card shadow="hover" class="overview-card borrowed">
                  <div class="card-icon">
                    <i class="el-icon-s-claim"></i>
                  </div>
                  <div class="card-content">
                    <div class="card-title">借出总数</div>
                    <div class="card-value">{{ statistics.borrowedBooks }}</div>
                  </div>
                </el-card>
              </el-col>
              
              <!-- 推荐图书卡片 -->
              <el-col :span="6">
                <el-card shadow="hover" class="overview-card recommended">
                  <div class="card-icon">
                    <i class="el-icon-star-on"></i>
                  </div>
                  <div class="card-content">
                    <div class="card-title">推荐图书</div>
                    <div class="card-value">{{ statistics.recommendedBooks }}</div>
                  </div>
                </el-card>
              </el-col>
              
              <!-- 用户总数卡片 -->
              <el-col :span="6">
                <el-card shadow="hover" class="overview-card users">
                  <div class="card-icon">
                    <i class="el-icon-user"></i>
                  </div>
                  <div class="card-content">
                    <div class="card-title">用户总数</div>
                    <div class="card-value">{{ statistics.totalUsers }}</div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
            
            <!-- 图表区域 -->
            <el-row :gutter="20" class="charts-row">
              <!-- 借阅趋势图表 -->
              <el-col :span="16">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
                    <div class="card-header">
                      <span>近期借阅趋势</span>
                    </div>
                  </template>
                  <BorrowingTrends />
                </el-card>
              </el-col>
              
              <!-- 图书分类图表 -->
              <el-col :span="8">
                <el-card shadow="hover" class="chart-card">
                  <template #header>
                    <div class="card-header">
                      <span>图书分类占比</span>
                    </div>
                  </template>
                  <div class="category-chart" style="height: 350px;">
                    <!-- 加载状态 -->
                    <el-empty v-if="loading" description="数据加载中...">
                      <template #image>
                        <i class="el-icon-loading" style="font-size: 30px;"></i>
                      </template>
                    </el-empty>
                    <!-- 无数据状态 -->
                    <el-empty v-else-if="categoryData.length === 0" description="暂无分类数据"></el-empty>
                    <!-- 图表容器 -->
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
    
    <!-- 添加逾期图书提醒弹窗 -->
    <el-dialog
      v-model="overdueDialogVisible"
      title="逾期图书提醒"
      width="500px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
    >
      <div class="overdue-dialog-content">
        <el-alert
          type="warning"
          :closable="false"
          show-icon
        >
          <template #title>
            您有<span class="overdue-count">{{ overdueBooks.length }}</span>本图书已逾期，请尽快归还！
          </template>
          <template #default>
            逾期未还图书将影响您的借阅权限。
          </template>
        </el-alert>
        
        <el-table :data="overdueBooks" style="width: 100%; margin-top: 15px;">
          <el-table-column prop="title" label="书名" min-width="120"></el-table-column>
          <el-table-column prop="expectedReturnDate" label="应还日期" width="100">
            <template #default="scope">
              {{ formatDate(scope.row.expectedReturnDate) }}
            </template>
          </el-table-column>
          <el-table-column prop="overdueDays" label="逾期天数" width="90">
            <template #default="scope">
              <span class="overdue-days">{{ calculateOverdueDays(scope.row.expectedReturnDate) }}天</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="goToCurrentBorrows">前往还书</el-button>
          <el-button @click="closeOverdueDialog">稍后处理</el-button>
        </span>
      </template>
    </el-dialog>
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
import BorrowingTrends from '@/components/BorrowingTrends.vue';

// 注册必要的ECharts组件
echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  PieChart,
  CanvasRenderer
]);

export default {
  name: 'DashboardHomePage',
  components: {
    BorrowingTrends
  },
  data() {
    return {
      defaultAvatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
      timeRange: 'month', // 时间范围选择
      statistics: {        // 统计数据，初始化为0
        totalBooks: 0,     // 馆藏总量
        borrowedBooks: 0,  // 借出总数
        recommendedBooks: 0, // 推荐图书数
        totalUsers: 0      // 用户总数
      },
      loading: true,      // 加载状态
      categoryData: [],    // 分类数据
      categoryChart: null, // ECharts实例
      categoryColors: [    // 分类图表颜色
        '#1890ff', '#13c2c2', '#52c41a', '#faad14', '#f5222d',
        '#722ed1', '#eb2f96', '#fa8c16', '#a0d911', '#fadb14'
      ],
      
      // 添加逾期图书相关属性
      overdueDialogVisible: false,
      overdueBooks: [],
      hasOverdueBooks: false,
      overdueReminderDismissed: false
    }
  },
  computed: {
    ...mapState('user', ['userInfo']), // 从Vuex获取用户信息
    
    // 当前激活的菜单项
    activeMenu() {
      return this.$route.path
    },
    
    // 是否是管理员
    isAdmin() {
      return this.userInfo && this.userInfo.role === 'admin'
    },
    
    // 面包屑文本
    getBreadcrumbText() {
      const pathMap = {
        '/': '系统概览',
        '/dashboard': '系统概览',
        '/recommend': '新书推荐',
        '/book-manage': '图书管理',
        '/current-borrow': '当前借阅',
        '/borrow-record': '借阅记录'
      }
      return pathMap[this.$route.path] || '页面不存在'
    }
  },
  watch: {
    // 监听路由变化，在路由变化时也检查逾期状态
    '$route'() {
      if (!this.overdueReminderDismissed) {
        this.checkOverdueBooks();
      }
    }
  },
  mounted() {
    // 添加窗口大小变化监听
    window.addEventListener('resize', this.resizeChart);
    
    // 检查逾期图书
    this.checkOverdueBooks();
  },
  beforeUnmount() {
    // 组件销毁前移除监听并销毁图表
    window.removeEventListener('resize', this.resizeChart);
    if (this.categoryChart) {
      this.categoryChart.dispose();
    }
  },
  created() {
    // 组件创建时获取数据
    this.fetchDashboardData()
  },
  methods: {
    ...mapActions('book', ['getAllBooks', 'getRecommendedBooks', 'getAllBooksData']),
    ...mapActions('borrow', ['getCurrentBorrowings', 'getOverdueBooks']),
    
    /**
     * 处理下拉菜单命令
     * @param {string} command - 命令类型
     */
    handleCommand(command) {
      if (command === 'logout') {
        this.handleLogout();
      } else if (command === 'profile') {
        this.$message.info('个人信息页面开发中');
      } else if (command === 'changePwd') {
        this.$message.info('修改密码页面开发中');
      }
    },
    
    /**
     * 获取仪表盘数据
     */
async fetchDashboardData() {
  this.loading = true;
  
  try {
    // 调用后端统计API，一次获取所有数据
    const response = await this.$store.dispatch('dashboard/getStats');
    console.log('仪表盘原始响应:', response);
    
    // 检查响应是否有效
    if (!response) {
      throw new Error('获取仪表盘数据失败：响应为空');
    }
    
    // 从响应中提取数据
    let statsData = response;
    
    // 如果响应有data属性，使用data属性
    if (response.data) {
      statsData = response.data;
    }
    
    console.log('处理后的统计数据:', statsData);
    
    // 更新统计数据
    this.statistics = {
      totalBooks: statsData.totalBooks || 0,
      borrowedBooks: statsData.borrowedBooks || 0,
      recommendedBooks: statsData.recommendedBooks || 0,
      totalUsers: statsData.totalUsers || 0
    };
    
    // 更新分类数据
    if (statsData.categoryStats && statsData.categoryStats.length > 0) {
      this.categoryData = statsData.categoryStats;
      this.$nextTick(this.initCategoryChart);
    }
    
    console.log('最终统计数据:', this.statistics);
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
    // 设置默认统计数据避免UI显示undefined
    this.statistics = {
      totalBooks: 0,
      borrowedBooks: 0,
      recommendedBooks: 0,
      totalUsers: 0
    };
    this.$message.error('获取数据失败，请稍后重试');
  } finally {
    this.loading = false;
  }
},
    
    /**
     * 计算未归还的图书数量
     * @param {Array} borrowRecords - 借阅记录数组
     * @returns {number} 未归还的图书数量
     */
    calculateBorrowedCount(borrowRecords) {
      return borrowRecords.filter(record => !record.actualReturnDate).length;
    },
    
    /**
     * 处理图书分类数据 - 正确处理图书对象
     * @param {Array} books - 图书数组
     */
    processCategoryData(books) {
      console.log('处理分类数据:', books);
      
      // 确保books是有效数组
      if (!Array.isArray(books) || books.length === 0) {
        console.warn('没有有效的图书数据');
        this.categoryData = [];
        return;
      }
      
      // 统计各分类数量
      const categoryCount = {};
      
      books.forEach(book => {
        // 获取分类名称，默认为"未分类"
        const category = book.category || '未分类';
        
        // 累计该分类的数量
        if (categoryCount[category]) {
          categoryCount[category]++;
        } else {
          categoryCount[category] = 1;
        }
      });
      
      console.log('分类统计:', categoryCount);
      
      // 转换为饼图所需格式并按数量降序排序
      this.categoryData = Object.entries(categoryCount)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
      
      // 如果分类过多，只取前6个，其他合并为"其他"
      if (this.categoryData.length > 6) {
        const topCategories = this.categoryData.slice(0, 6);
        const otherCount = this.categoryData.slice(6).reduce((sum, item) => sum + item.value, 0);
        
        this.categoryData = [
          ...topCategories,
          { name: '其他', value: otherCount }
        ];
      }
      
      console.log('最终图表数据:', this.categoryData);
      
      // 在下一个DOM更新周期初始化图表
      this.$nextTick(this.initCategoryChart);
    },
    
    /**
     * 初始化分类图表
     */
    initCategoryChart() {
      console.log('初始化图表，数据:', this.categoryData);
      
      // 检查之前的实例并销毁
      if (this.categoryChart) {
        this.categoryChart.dispose();
        this.categoryChart = null;
      }
      
      // 确保DOM元素存在
      if (!this.$refs.categoryChart) {
        console.error('找不到图表容器DOM元素!');
        return;
      }
      
      // 检查数据是否为空
      if (!this.categoryData || this.categoryData.length === 0) {
        console.warn('没有分类数据，图表将为空');
        return;
      }
      
      try {
        // 创建图表实例
        this.categoryChart = echarts.init(this.$refs.categoryChart);
        
        // 配置选项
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
          series: [{
            name: '图书分类',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: '#fff',
              borderWidth: 2
            },
            label: { show: false },
            emphasis: {
              label: {
                show: true,
                fontSize: '18',
                fontWeight: 'bold'
              }
            },
            labelLine: { show: false },
            data: this.categoryData
          }],
          color: this.categoryColors
        };
        
        // 设置图表选项
        this.categoryChart.setOption(option);
        console.log('图表初始化完成');
      } catch (error) {
        console.error('图表初始化失败:', error);
      }
    },
    
    /**
     * 响应窗口大小变化，重新调整图表大小
     */
    resizeChart() {
      if (this.categoryChart) {
        this.categoryChart.resize();
      }
    },
    
    /**
     * 处理退出登录
     */
    async handleLogout() {
      try {
        // 先设置临时用户信息避免渲染错误
        this.$store.commit('user/SET_USER_INFO', { 
          name: '游客',
          username: '游客',
          avatar: this.defaultAvatar
        });
        
        // 调用登出接口
        await this.$store.dispatch('user/logout');
        this.$message.success('退出登录成功');
        
        // 完全刷新页面确保状态清除
        window.location.href = '/login';
      } catch (error) {
        console.error('退出失败:', error);
        this.$message.error('退出失败，正在尝试强制登出...');
        
        // 强制清除所有状态
        localStorage.clear();
        window.location.href = '/login';
      }
    },
    
    /**
     * 检查用户是否有逾期图书
     */
    async checkOverdueBooks() {
      // 确保用户已登录
      if (!this.userInfo || !this.userInfo.id) {
        return;
      }
      
      try {
        // 获取用户的逾期图书
        const response = await this.getOverdueBooks();
        
        // 处理响应数据
        let overdueData = [];
        if (response && response.data) {
          overdueData = response.data;
        } else if (Array.isArray(response)) {
          overdueData = response;
        }
        
        // 更新状态
        this.overdueBooks = overdueData;
        this.hasOverdueBooks = overdueData.length > 0;
        
        // 如果有逾期图书且未关闭过提醒，则显示弹窗
        if (this.hasOverdueBooks && !this.overdueReminderDismissed) {
          this.showOverdueDialog();
          
          // 将逾期状态存储到Vuex和localStorage
          this.$store.commit('user/SET_OVERDUE_STATUS', true);
        } else {
          // 无逾期图书，重置状态
          this.$store.commit('user/SET_OVERDUE_STATUS', false);
        }
        
        console.log('逾期图书检查完成:', this.overdueBooks);
      } catch (error) {
        console.error('检查逾期图书失败:', error);
      }
    },
    
    /**
     * 显示逾期图书提醒弹窗
     */
    showOverdueDialog() {
      this.overdueDialogVisible = true;
    },
    
    /**
     * 关闭逾期图书提醒弹窗
     */
    closeOverdueDialog() {
      this.overdueDialogVisible = false;
      this.overdueReminderDismissed = true;
    },
    
    /**
     * 跳转到当前借阅页面
     */
    goToCurrentBorrows() {
      this.overdueDialogVisible = false;
      this.overdueReminderDismissed = true;
      this.$router.push('/current-borrow');
    },
    
    /**
     * 格式化日期显示
     */
    formatDate(dateString) {
      if (!dateString) return '-';
      const date = new Date(dateString);
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
    },
    
    /**
     * 计算逾期天数
     */
    calculateOverdueDays(expectedReturnDate) {
      if (!expectedReturnDate) return 0;
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const returnDate = new Date(expectedReturnDate);
      returnDate.setHours(0, 0, 0, 0);
      
      const diffTime = today - returnDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return diffDays > 0 ? diffDays : 0;
    }
  }
}
</script>

<style scoped>
/* 主容器样式 - 添加背景图片 */
.home-container {
  height: 100vh;
  overflow: hidden;
  background-image: url('https://img.freepik.com/free-photo/blurred-abstract-background-interior-view-looking-out-toward-empty-office-lobby-entrance-doors-glass-curtain-wall-with-frame_1339-6363.jpg');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  position: relative;
}

/* 添加覆盖层使背景变暗，确保前景内容可读 */
.home-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.85); /* 白色半透明覆盖层 */
  z-index: 0;
}

/* 确保内容在覆盖层之上 */
.el-container {
  position: relative;
  z-index: 1;
}

/* 侧边栏样式 */
.sidebar {
  background-color: rgba(48, 65, 86, 0.95); /* 稍微透明的侧边栏 */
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

/* 顶部导航栏样式 */
.main-header {
  background-color: rgba(255, 255, 255, 0.9); /* 稍微透明的顶栏 */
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

/* 主内容区域样式 */
.el-main {
  background-color: rgba(240, 242, 245, 0.7); /* 半透明的主内容区 */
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

/* 不同卡片的颜色样式 */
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

.chart-container {
  width: 100%;
  height: 100%;
}

/* 逾期提醒弹窗样式 */
.overdue-dialog-content {
  max-height: 400px;
  overflow-y: auto;
}

.overdue-count {
  font-weight: bold;
  color: #f56c6c;
  font-size: 16px;
  margin: 0 3px;
}

.overdue-days {
  color: #f56c6c;
  font-weight: bold;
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