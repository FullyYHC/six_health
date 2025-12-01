// 环境配置文件
const config = {
  development: {
    baseUrl: 'http://localhost:3000',
    timeout: 15000
  },
  production: {
    baseUrl: 'https://api.sixhealth.com/v1',
    timeout: 15000
  }
};

// 根据环境变量选择配置
// const env = process.env.NODE_ENV || 'development';
// export default config[env];

// 临时设置为开发环境以连接本地服务器
export default config.development;