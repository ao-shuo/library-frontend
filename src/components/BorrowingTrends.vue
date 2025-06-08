<!-- filepath: d:\code\vueFolder\library-frontend\src\components\BorrowingTrends.vue -->
<template>
  <div class="borrowing-trends">
    <div class="chart-header">
      <h3>借阅趋势</h3>
      <el-radio-group v-model="viewMode" size="small" @change="handleViewModeChange">
        <el-radio-button :value="'day'">按天</el-radio-button>
        <el-radio-button :value="'week'">按周</el-radio-button>
        <el-radio-button :value="'month'">按月</el-radio-button>
      </el-radio-group>
    </div>
    
    <div class="chart-container" style="height: 350px; width: 100%;">
      <div v-show="loading" class="loading-container">
        <el-empty description="数据加载中...">
          <template #image>
            <i class="el-icon-loading" style="font-size: 30px;"></i>
          </template>
        </el-empty>
      </div>
      <div v-show="!loading && !processedData.length" class="empty-container">
        <el-empty description="暂无借阅数据"></el-empty>
      </div>
      <div id="trendChart" ref="trendChart" style="height: 100%; width: 100%;"></div>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { getBorrowingTrends } from '@/api/recommendation';

// 注册必要的组件 - 移除不需要的组件
echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  LineChart,
  CanvasRenderer
]);

export default {
  name: 'BorrowingTrends',
  data() {
    return {
      viewMode: 'day', // 默认按天显示
      chartInstance: null,
      loading: false,
      rawData: [], // 原始数据
      processedData: [], // 处理后的数据
      days: 90 // 获取90天的数据，以支持按月展示
    };
  },
  mounted() {
    this.fetchTrendData();
    window.addEventListener('resize', this.resizeChart);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.resizeChart);
    this.disposeChart();
  },
  methods: {
    // 初始化图表
    initChart() {
      console.log('尝试初始化图表');
      this.$nextTick(() => {
        try {
          this.disposeChart();
          
          // 确保容器可见
          if (this.$refs.trendChart) {
            this.$refs.trendChart.style.display = 'block';
            
            // 延迟初始化以确保DOM完全渲染
            setTimeout(() => {
              this.chartInstance = echarts.init(this.$refs.trendChart);
              this.renderChart();
              console.log('图表初始化完成');
            }, 100);
          } else {
            console.error('找不到图表容器DOM');
          }
        } catch (error) {
          console.error('初始化图表失败:', error);
        }
      });
    },
    
    // 销毁图表实例
    disposeChart() {
      if (this.chartInstance) {
        this.chartInstance.dispose();
        this.chartInstance = null;
      }
    },
    
    // 从API获取趋势数据
    async fetchTrendData() {
      this.loading = true;
      this.rawData = [];
      this.processedData = [];
      
      try {
        console.log('开始获取借阅趋势数据，天数:', this.days);
        const response = await getBorrowingTrends(this.days);
        console.log('API响应:', response);
        
        // 直接检查响应格式
        if (response && response.data) {
          this.rawData = response.data;
        } else if (response && Array.isArray(response)) {
          // 有些API可能直接返回数组
          this.rawData = response;
        } else if (response && response.code === 200 && response.data) {
          // 标准REST响应格式
          this.rawData = response.data;
        } else {
          console.warn('API响应中没有有效数据，使用模拟数据');
          this.rawData = this.getMockData();
        }
        
        // 根据当前视图模式处理数据
        this.processData();
        
      } catch (error) {
        console.error('获取借阅趋势数据失败:', error);
        this.rawData = this.getMockData();
        this.processData();
      } finally {
        this.loading = false;
        this.initChart();
      }
    },
    
    // 根据视图模式处理数据
    processData() {
      if (!this.rawData || !this.rawData.length) {
        this.processedData = [];
        return;
      }
      
      // 确保数据按日期排序
      const sortedData = [...this.rawData].map(item => ({
        date: item.date,
        count: Number(item.count) // 确保 count 是数字类型
      })).sort((a, b) => new Date(a.date) - new Date(b.date));
      
      switch (this.viewMode) {
        case 'day':
          // 按天显示，直接使用原始数据
          this.processedData = sortedData;
          break;
          
        case 'week':
          // 按周聚合
          this.processedData = this.aggregateByWeek(sortedData);
          break;
          
        case 'month':
          // 按月聚合
          this.processedData = this.aggregateByMonth(sortedData);
          break;
      }
      
      console.log(`处理后的${this.viewMode}数据:`, this.processedData);
    },
    
    // 按周聚合数据
    aggregateByWeek(data) {
      const weeklyData = {};
      
      data.forEach(item => {
        const date = new Date(item.date);
        // 获取该日期所在的周（使用年份和周数作为键）
        const year = date.getFullYear();
        const weekNumber = this.getWeekNumber(date);
        const weekKey = `${year}-W${weekNumber}`;
        
        if (!weeklyData[weekKey]) {
          weeklyData[weekKey] = {
            date: weekKey,
            count: 0,
            startDate: this.getFirstDayOfWeek(date)
          };
        }
        
        weeklyData[weekKey].count += parseInt(item.count);
      });
      
      // 转换为数组并按日期排序
      return Object.values(weeklyData).sort((a, b) => 
        new Date(a.startDate) - new Date(b.startDate)
      );
    },
    
    // 按月聚合数据
    aggregateByMonth(data) {
      const monthlyData = {};
      
      data.forEach(item => {
        // 提取年月作为键
        const monthKey = item.date.substring(0, 7); // YYYY-MM
        
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = {
            date: monthKey,
            count: 0
          };
        }
        
        monthlyData[monthKey].count += parseInt(item.count);
      });
      
      // 转换为数组并按日期排序
      return Object.values(monthlyData).sort((a, b) => 
        a.date.localeCompare(b.date)
      );
    },
    
    // 获取日期所在的周数
    getWeekNumber(date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + 4 - (d.getDay() || 7));
      const yearStart = new Date(d.getFullYear(), 0, 1);
      return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    },
    
    // 获取周的第一天
    getFirstDayOfWeek(date) {
      const d = new Date(date);
      const day = d.getDay() || 7; // 获取星期几，星期日为0转为7
      if (day !== 1) { // 如果不是星期一
        d.setDate(d.getDate() - (day - 1)); // 设置为本周一
      }
      return this.formatDate(d, 'YYYY-MM-DD');
    },
    
    // 生成模拟数据
    getMockData() {
      const result = [];
      const days = this.days;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days + 1);
      
      for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        result.push({
          date: this.formatDate(date, 'YYYY-MM-DD'),
          count: Math.floor(Math.random() * 10) + 1
        });
      }
      
      return result;
    },
    
    // 格式化日期
    formatDate(date, format) {
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      
      if (format === 'YYYY-MM') {
        return `${year}-${month}`;
      }
      return `${year}-${month}-${day}`;
    },
    
    // 渲染图表 - 简化版，移除多余功能
    renderChart() {
      if (!this.chartInstance || !this.processedData.length) {
        console.warn('无法渲染图表: 实例不存在或数据为空');
        return;
      }
      
      // 确保数据格式一致
      const dates = this.processedData.map(item => item.date);
      const counts = this.processedData.map(item => Number(item.count));
      
      // 根据视图模式调整标题
      let title = '图书借阅趋势';
      switch (this.viewMode) {
        case 'day':
          title = '每日借阅趋势';
          break;
        case 'week':
          title = '每周借阅趋势';
          break;
        case 'month':
          title = '每月借阅趋势';
          break;
      }
      
      // 简化的图表配置 - 移除了工具箱和数据缩放功能
      const option = {
        title: {
          text: title,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const param = params[0];
            const value = param.value;
            let dateLabel = param.name;
            
            if (this.viewMode === 'week') {
              dateLabel = `第${param.name.split('W')[1]}周`;
            } else if (this.viewMode === 'month') {
              const [year, month] = param.name.split('-');
              dateLabel = `${year}年${month}月`;
            }
            
            return `${dateLabel}: ${value} 次借阅`;
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: {
            rotate: this.viewMode === 'day' ? 45 : 0,
            formatter: (value) => {
              if (this.viewMode === 'week') {
                return `W${value.split('W')[1]}`;
              } else if (this.viewMode === 'month') {
                return value.split('-')[1] + '月';
              }
              return value;
            }
          }
        },
        yAxis: {
          type: 'value',
          name: '借阅次数',
          minInterval: 1 // 确保Y轴显示整数
        },
        series: [
          {
            name: '借阅次数',
            type: 'line',
            data: counts,
            smooth: true,
            showSymbol: true,
            symbolSize: 7,
            lineStyle: {
              width: 3
            },
            itemStyle: {
              color: '#1890ff'
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(24, 144, 255, 0.5)' },
                { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
              ])
            }
          }
        ]
      };
      
      try {
        this.chartInstance.setOption(option, true); // 使用 true 完全重置选项
        console.log('图表渲染完成');
      } catch (error) {
        console.error('图表渲染失败:', error);
      }
    },
    
    // 处理视图模式变化
    handleViewModeChange() {
      console.log('视图模式变更为:', this.viewMode);
      this.processData();
      this.initChart();
    },
    
    // 响应窗口大小变化
    resizeChart() {
      if (this.chartInstance) {
        this.chartInstance.resize();
      }
    }
  }
}
</script>

<style scoped>
.borrowing-trends {
  width: 100%;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-container {
  position: relative;
}

.loading-container, .empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  position: absolute;
  top: 0;
  left: 0;
  background-color: rgba(255, 255, 255, 0.8);
  z-index: 1;
}
</style>