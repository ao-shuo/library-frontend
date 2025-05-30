const webpack = require('webpack')

module.exports = {
  configureWebpack: (config) => {
    // 开发环境（可选，默认值已满足）
    if (process.env.NODE_ENV === 'development') {
      return {
        plugins: [
          new webpack.DefinePlugin({
            __VUE_OPTIONS_API__: JSON.stringify(true),
            __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
            __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false)
          })
        ]
      }
    }
    // 生产环境（必须显式配置）
    return {
      plugins: [
        new webpack.DefinePlugin({
          __VUE_OPTIONS_API__: JSON.stringify(true), // 若使用 Options API 则保留 true
          __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
          __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false)
        })
      ]
    }
  },
  devServer: {
    port: 8081,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        pathRewrite: null // 不重写路径
      }
    }
  }
}
