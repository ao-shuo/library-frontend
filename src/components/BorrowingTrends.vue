<!-- filepath: d:\code\vueFolder\library-frontend\src\components\BorrowingTrends.vue -->
<template>
  <div class="borrowing-trends">
    <div class="chart-header">
      <h3>借阅趋势</h3>
      <el-radio-group v-model="timeRange" size="small" @change="handleTimeRangeChange">
        <el-radio-button :value="7">近一周</el-radio-button>
        <el-radio-button :value="30">近一月</el-radio-button>
        <el-radio-button :value="90">近三月</el-radio-button>
      </el-radio-group>
    </div>
    
    <div class="chart-container" style="height: 350px; width: 100%;">
      <div v-if="loading" class="loading-container">
        <el-empty description="数据加载中...">
          <template #image>
            <i class="el-icon-loading" style="font-size: 30px;"></i>
          </template>
        </el-empty>
      </div>
      <div v-else-if="!chartData.length" class="empty-container">
        <el-empty description="暂无借阅数据"></el-empty>
      </div>
      <div v-else ref="trendChart" style="height: 100%; width: 100%;"></div>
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
  GridComponent,
  DataZoomComponent
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { getBorrowingTrends } from '@/api/recommendation';

// 注册必要的组件
echarts.use([
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DataZoomComponent,
  LineChart,
  CanvasRenderer
]);

export default {
  name: 'BorrowingTrends',
  data() {
    return {
      timeRange: 30, // 默认显示一个月的数据
      chartInstance: null,
      loading: false,
      chartData: [], // 存储图表数据
      chartInitialized: false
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
      this.$nextTick(() => {
        // 确保有数据并且DOM已经渲染
        if (this.chartData.length && this.$refs.trendChart && !this.chartInitialized) {
          try {
            this.disposeChart(); // 先销毁之前的实例
            this.chartInstance = echarts.init(this.$refs.trendChart);
            this.renderChart();
            this.chartInitialized = true;
          } catch (error) {
            console.error('初始化图表失败:', error);
          }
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
      this.chartData = [];
      this.chartInitialized = false;
      
      try {
        // 使用 API 获取后端数据
        const response = await getBorrowingTrends(this.timeRange);
        
        if (response && response.data) {
          // 处理后端返回的数据
          const data = response.data;
          
          if (Array.isArray(data)) {
            this.chartData = data.map(item => ({
              date: item.date,
              count: item.count
            }));
            
            // 初始化图表
            this.initChart();
          } else {
            console.warn('后端返回的数据格式不是数组');
          }
        } else {
          // 如果API暂未实现，使用模拟数据
          this.chartData = this.getMockData();
          this.initChart();
        }
      } catch (error) {
        console.error('获取借阅趋势数据失败:', error);
        // 出错时使用模拟数据
        this.chartData = this.getMockData();
        this.initChart();
      } finally {
        this.loading = false;
      }
    },
    
    // 生成模拟数据（临时使用）
    getMockData() {
      const result = [];
      const days = this.timeRange;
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
    
    // 渲染图表
    renderChart() {
      if (!this.chartInstance || !this.chartData.length) return;
      
      const dates = this.chartData.map(item => item.date);
      const counts = this.chartData.map(item => item.count);
      
      const option = {
        title: {
          text: '图书借阅趋势',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: '{b}: {c} 次借阅'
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
            rotate: this.timeRange > 30 ? 45 : 0
          }
        },
        yAxis: {
          type: 'value',
          name: '借阅次数'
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
      
      this.chartInstance.setOption(option);
    },
    
    // 处理时间范围变化
    handleTimeRangeChange() {
      this.fetchTrendData();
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
}
</style>