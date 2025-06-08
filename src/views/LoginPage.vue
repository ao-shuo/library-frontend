<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2 class="title">云借阅图书管理系统</h2>
      
      <!-- 切换登录/注册的按钮 -->
      <div class="toggle-container">
        <span 
          :class="{ active: !isRegister }" 
          @click="isRegister = false"
        >
          登录
        </span>
        <span 
          :class="{ active: isRegister }" 
          @click="isRegister = true"
        >
          注册
        </span>
      </div>
      
      <!-- 登录表单 -->
      <el-form 
        v-if="!isRegister" 
        :model="loginForm" 
        :rules="loginRules" 
        ref="loginFormRef" 
        label-width="0"
      >
        <el-form-item prop="username">
          <el-input 
            v-model="loginForm.username" 
            prefix-icon="el-icon-user" 
            placeholder="用户名"
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="loginForm.password" 
            prefix-icon="el-icon-lock" 
            placeholder="密码" 
            show-password
            @keyup.enter="handleLogin"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleLogin" style="width: 45%">登录</el-button>
          <el-button @click="resetLoginForm" style="width: 45%; margin-left: 10%">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 注册表单 -->
      <el-form 
        v-else 
        :model="registerForm" 
        :rules="registerRules" 
        ref="registerFormRef" 
        label-width="0"
      >
        <el-form-item prop="username">
          <el-input 
            v-model="registerForm.username" 
            prefix-icon="el-icon-user" 
            placeholder="用户名"
          ></el-input>
        </el-form-item>
        <el-form-item prop="name">
          <el-input 
            v-model="registerForm.name" 
            prefix-icon="el-icon-user" 
            placeholder="姓名"
          ></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input 
            v-model="registerForm.password" 
            prefix-icon="el-icon-lock" 
            placeholder="密码" 
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input 
            v-model="registerForm.confirmPassword" 
            prefix-icon="el-icon-lock" 
            placeholder="确认密码" 
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item prop="email">
          <el-input 
            v-model="registerForm.email" 
            prefix-icon="el-icon-message" 
            placeholder="邮箱"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleRegister" style="width: 45%">注册</el-button>
          <el-button @click="resetRegisterForm" style="width: 45%; margin-left: 10%">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'LoginPage',
  data() {
    // 密码一致性验证器
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.registerForm.password) {
        callback(new Error('两次输入密码不一致'));
      } else {
        callback();
      }
    };
    
    return {
      isRegister: false,  // 控制显示登录还是注册表单
      loginForm: {
        username: '',
        password: ''
      },
      registerForm: {
        username: '',
        name: '',       // 添加 name 字段
        password: '',
        confirmPassword: '',
        email: ''
      },
      loginRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
        ]
      },
      registerRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, message: '用户名长度不能小于3位', trigger: 'blur' }
        ],
        name: [          // 添加 name 字段的验证规则
          { required: true, message: '请输入姓名', trigger: 'blur' },
          { min: 2, message: '姓名长度不能小于2位', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能小于6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请确认密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    ...mapActions('user', ['login', 'register']),
    
    // 登录相关方法
    resetLoginForm() {
      this.$refs.loginFormRef.resetFields()
    },
    async handleLogin() {
      this.$refs.loginFormRef.validate(async valid => {
        if (valid) {
          try {
            await this.login(this.loginForm)
            this.$message.success('登录成功')
            
            // 获取重定向地址，如果没有则跳转到首页
            const redirect = this.$route.query.redirect || '/dashboard'
            this.$router.push(redirect)
          } catch (error) {
            this.$message.error(error.message || '登录失败')
          }
        } else {
          return false
        }
      })
    },
    
    // 注册相关方法
    resetRegisterForm() {
      this.$refs.registerFormRef.resetFields()
    },
    async handleRegister() {
      this.$refs.registerFormRef.validate(async valid => {
        if (valid) {
          try {
            await this.register(this.registerForm)
            this.$message.success('注册成功，请登录')
            this.isRegister = false  // 注册成功后切换到登录页
            this.loginForm.username = this.registerForm.username  // 自动填入用户名
            this.resetRegisterForm()
          } catch (error) {
            this.$message.error(error.message || '注册失败')
          }
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-image: url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  overflow: hidden;
}

/* 修改渐变覆盖层，使用更柔和的颜色 */
.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.6) 0%, rgba(246, 246, 246, 0.8) 100%);
  z-index: 1;
}

.login-card {
  width: 400px;
  padding: 40px;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(5px);
  position: relative;
  z-index: 10;
  transition: all 0.3s ease;
  animation: cardFadeIn 0.8s ease-out;
}

.login-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
}

.title {
  text-align: center;
  margin-bottom: 30px;
  color: #2c3e50;
  font-size: 28px;
  font-weight: 600;
  position: relative;
}

.title::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  width: 50px;
  height: 3px;
  background-color: #409EFF;
  transform: translateX(-50%);
}

.toggle-container {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.toggle-container span {
  padding: 8px 20px;
  margin: 0 10px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  font-weight: 500;
  transition: all 0.3s ease;
}

.toggle-container span.active {
  color: #409EFF;
  border-bottom: 2px solid #409EFF;
}

.toggle-container span:hover:not(.active) {
  color: #66b1ff;
}

/* 表单项样式美化 */
.el-form-item {
  margin-bottom: 25px;
}

.el-input :deep(.el-input__inner) {
  height: 45px;
  border-radius: 8px;
  padding-left: 15px;
  transition: all 0.3s;
  background-color: #f5f7fa;
  border: 1px solid #e0e0e0;
}

.el-input :deep(.el-input__inner:focus) {
  background-color: #fff;
  border-color: #409EFF;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.el-button {
  height: 45px;
  border-radius: 8px;
  font-weight: 500;
  letter-spacing: 1px;
  transition: all 0.3s;
}

.el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

/* 添加卡片入场动画 */
@keyframes cardFadeIn {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式调整 */
@media (max-width: 480px) {
  .login-card {
    width: 90%;
    padding: 30px 20px;
  }
  
  .title {
    font-size: 24px;
  }
}
</style>