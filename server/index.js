const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// 简单的健康检查路由
app.get('/', (req, res) => {
  res.json({ 
    message: '六味人生API服务运行中',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// 模拟登录路由
app.post('/v1/auth/login', (req, res) => {
  const { code } = req.body;
  
  // 模拟微信登录处理
  if (!code) {
    return res.status(400).json({
      code: 1,
      message: '缺少登录凭证'
    });
  }
  
  // 模拟成功响应
  res.json({
    code: 0,
    message: '登录成功',
    data: {
      access_token: 'mock_access_token_' + Date.now(),
      user_info: {
        id: 1,
        nickname: '测试用户',
        avatar: 'http://localhost:3000/avatar.png',
        user_type: 'buyer'
      }
    }
  });
});

// 模拟用户信息路由
app.get('/v1/user/profile', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 1,
      message: '未授权访问'
    });
  }
  
  // 模拟成功响应
  res.json({
    code: 0,
    message: '获取用户信息成功',
    data: {
      id: 1,
      nickname: '测试用户',
      avatar: 'http://localhost:3000/avatar.png',
      user_type: 'buyer',
      credit_score: 100
    }
  });
});

// 模拟首页统计数据路由
app.get('/v1/statistics/home', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 1,
      message: '未授权访问'
    });
  }
  
  // 模拟成功响应
  res.json({
    code: 0,
    message: '获取统计数据成功',
    data: {
      total_products: 15,
      total_demands: 8,
      total_orders: 3
    }
  });
});

// 模拟商品列表路由 - 公开访问
app.get('/v1/products', (req, res) => {
  // 商品列表不需要认证，公开访问
  const { category, page = 1, page_size = 10, sort = 'created_at' } = req.query;
  
  // 模拟商品数据
  const mockProducts = [
    {
      id: 1,
      title: '传统手工桂花糕',
      description: '传统工艺制作，香甜软糯的桂花糕',
      price_min: 25.8,
      price_max: 35.8,
      sales_count: 128,
      images: ['/default-product.png'],
      seller_avatar: '/avatar.png',
      seller_name: '老字号点心坊',
      rating: 4.8,
      is_customizable: true,
      snack_info: {
        era_background: '传统',
        region: '江南',
        flavor: ['甜', '软', '香']
      }
    },
    {
      id: 2,
      title: '麻辣牛肉干',
      description: '川味麻辣，越嚼越香的牛肉干',
      price_min: 38.5,
      price_max: 58.5,
      sales_count: 256,
      images: ['/default-product.png'],
      seller_avatar: '/avatar.png',
      seller_name: '川味特产店',
      rating: 4.9,
      is_customizable: true,
      snack_info: {
        era_background: '现代',
        region: '四川',
        flavor: ['辣', '麻', '香', '硬']
      }
    },
    {
      id: 3,
      title: '老北京糖葫芦',
      description: '酸甜可口，童年的回忆',
      price_min: 12.5,
      price_max: 18.5,
      sales_count: 189,
      images: ['/default-product.png'],
      seller_avatar: '/avatar.png',
      seller_name: '北京老糖铺',
      rating: 4.7,
      is_customizable: false,
      snack_info: {
        era_background: '传统',
        region: '北京',
        flavor: ['甜', '酸']
      }
    },
    {
      id: 4,
      title: '广东老婆饼',
      description: '广式传统点心，香甜软糯',
      price_min: 28.0,
      price_max: 42.0,
      sales_count: 167,
      images: ['/default-product.png'],
      seller_avatar: '/avatar.png',
      seller_name: '广式茶餐厅',
      rating: 4.6,
      is_customizable: true,
      snack_info: {
        era_background: '传统',
        region: '广东',
        flavor: ['甜', '软', '香']
      }
    }
  ];

  // 根据分类筛选
  let filteredProducts = mockProducts;
  if (category && category !== 'snack') {
    filteredProducts = mockProducts.filter(p => p.category === category);
  }

  // 模拟成功响应
  res.json({
    code: 0,
    message: '获取商品列表成功',
    data: {
      list: filteredProducts,
      total: filteredProducts.length
    }
  });
});

// 模拟需求列表路由 - 公开访问
app.get('/v1/demands', (req, res) => {
  // 需求列表不需要认证，公开访问
  const { category, page = 1, page_size = 10, sort = 'created_at' } = req.query;
  
  // 模拟需求数据
  const mockDemands = [
    {
      id: 1,
      title: '寻找传统手工制作的中式糕点',
      description: '希望找到能够制作传统中式糕点的师傅，要求用料纯正，工艺传统',
      budget_min: 200,
      budget_max: 500,
      apply_count: 8,
      buyer_nickname: '传统文化爱好者',
      buyer_avatar: '/user.png',
      created_at: '2小时前',
      status: 'pending',
      status_text: '进行中',
      snack_requirements: {
        era_background: '传统',
        region: '江南',
        flavor: ['甜', '香', '软']
      }
    },
    {
      id: 2,
      title: '定制健康低糖零食',
      description: '需要制作低糖健康零食，适合老年人食用，要求口感好无负担',
      budget_min: 150,
      budget_max: 300,
      apply_count: 5,
      buyer_nickname: '关爱家人',
      buyer_avatar: '/user.png',
      created_at: '5小时前',
      status: 'pending',
      status_text: '进行中',
      snack_requirements: {
        era_background: '现代',
        region: '不限',
        flavor: ['清淡', '健康']
      }
    },
    {
      id: 3,
      title: '寻找地方特色辣味零食',
      description: '寻找具有地方特色的辣味零食，要求正宗地道，包装精美',
      budget_min: 100,
      budget_max: 250,
      apply_count: 12,
      buyer_nickname: '辣味达人',
      buyer_avatar: '/user.png',
      created_at: '1天前',
      status: 'pending',
      status_text: '进行中',
      snack_requirements: {
        era_background: '现代',
        region: '四川',
        flavor: ['辣', '麻', '香']
      }
    }
  ];

  // 根据分类筛选
  let filteredDemands = mockDemands;
  if (category && category !== 'snack') {
    filteredDemands = mockDemands.filter(d => d.category === category);
  }

  // 模拟成功响应
  res.json({
    code: 0,
    message: '获取需求列表成功',
    data: {
      list: filteredDemands,
      total: filteredDemands.length
    }
  });
});

// 模拟用户统计数据路由
app.get('/v1/statistics/user', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 1,
      message: '未授权访问'
    });
  }
  
  // 模拟成功响应
  res.json({
    code: 0,
    message: '获取用户统计数据成功',
    data: {
      my_products: 5,
      my_demands: 3,
      buy_orders: 2,
      sell_orders: 4,
      total_income: 1280.5,
      total_expense: 365.8
    }
  });
});

// 模拟大师资料路由
// 获取大师资料
// 引入数据库连接
let pool;
try {
  pool = require('./config/db');
} catch (error) {
  console.error('数据库连接初始化失败:', error.message);
  console.error('请检查MySQL是否已安装配置，以及server/config/db.js中的连接信息是否正确');
}

app.get('/v1/user/master/profile', async (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 1,
      message: '未授权访问'
    });
  }
  
  try {
    // 检查数据库连接是否可用
    if (!pool) {
      throw new Error('数据库连接未初始化，请检查MySQL配置');
    }
    
    // 模拟获取当前用户ID（实际应从token解析）
    const userId = 1;
    
    // 从数据库获取大师资料
    const [rows] = await pool.execute(
      'SELECT * FROM master_profiles WHERE user_id = ?',
      [userId]
    );
    
    // 获取相关作品
    let works = [];
    if (rows.length > 0) {
      const masterId = rows[0].id;
      const [worksRows] = await pool.execute(
        'SELECT * FROM master_works WHERE master_id = ?',
        [masterId]
      );
      works = worksRows;
    }
    
    res.json({
      code: 0,
      message: '获取大师资料成功',
      data: {
        profile: rows.length > 0 ? rows[0] : null,
        works: works
      }
    });
  } catch (error) {
    console.error('获取大师资料失败:', error);
    res.status(500).json({
      code: 1,
      message: `服务器内部错误: ${error.message}。请检查MySQL是否已安装配置，以及server/config/db.js中的连接信息是否正确。`
    });
  }
});

// 保存大师资料
app.put('/v1/user/master/profile', async (req, res) => {
  const authHeader = req.headers.authorization;
  const masterData = req.body;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 1,
      message: '未授权访问'
    });
  }
  
  if (!masterData) {
    return res.status(400).json({
      code: 1,
      message: '缺少大师资料'
    });
  }
  
  try {
    // 检查数据库连接是否可用
    if (!pool) {
      throw new Error('数据库连接未初始化，请检查MySQL配置');
    }
    
    // 模拟获取当前用户ID（实际应从token解析）
    const userId = 1;
    
    // 保存大师基本资料
    const [result] = await pool.execute(
      `INSERT INTO master_profiles 
       (user_id, master_name, master_photo, master_title, master_intro, 
        work_experience, specialties, education, awards, products) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE 
       master_name = VALUES(master_name), 
       master_photo = VALUES(master_photo), 
       master_title = VALUES(master_title), 
       master_intro = VALUES(master_intro), 
       work_experience = VALUES(work_experience), 
       specialties = VALUES(specialties), 
       education = VALUES(education), 
       awards = VALUES(awards), 
       products = VALUES(products)`,
      [
        userId,
        masterData.master_name || '未知',
        masterData.master_photo || null,
        masterData.master_title || null,
        masterData.master_intro || null,
        masterData.work_experience || null,
        masterData.specialties || null,
        masterData.education || null,
        masterData.awards || null,
        JSON.stringify(masterData.products || [])
      ]
    );
    
    // 获取大师ID
    const masterId = result.insertId || (await pool.execute(
      'SELECT id FROM master_profiles WHERE user_id = ?',
      [userId]
    ))[0][0].id;
    
    // 保存作品（先删除旧作品，再插入新作品）
    await pool.execute('DELETE FROM master_works WHERE master_id = ?', [masterId]);
    
    if (masterData.works && Array.isArray(masterData.works)) {
      for (const work of masterData.works) {
        await pool.execute(
          'INSERT INTO master_works (master_id, work_photo, work_desc) VALUES (?, ?, ?)',
          [masterId, work.work_photo, work.work_desc || null]
        );
      }
    }
    
    res.json({
      code: 0,
      message: '保存大师资料成功',
      data: {
        id: masterId,
        updated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('保存大师资料失败:', error);
    res.status(500).json({
      code: 1,
      message: `服务器内部错误: ${error.message}。请检查MySQL是否已安装配置，以及server/config/db.js中的连接信息是否正确。`
    });
  }
});

// 模拟大师列表API
app.get('/v1/masters', (req, res) => {
  // 设置响应头，确保中文正确显示
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  
  // 大师列表不需要认证，公开访问
  
  // 模拟大师数据，与前端预期格式完全匹配
  const mockMasters = [
    {
      id: 1,
      name: "王师傅",
      title: "中式糕点宗师",
      specialty: "擅长传统宫廷点心制作",
      avatar: "/default-product.png",
      works: [
        { work_id: 1, image: "/default-product.png" },
        { work_id: 2, image: "/default-product.png" },
        { work_id: 3, image: "/default-product.png" },
        { work_id: 4, image: "/default-product.png" },
        { work_id: 5, image: "/default-product.png" }
      ]
    },
    {
      id: 2,
      name: "李师傅",
      title: "糖果工艺大师",
      specialty: "专注手工糖果制作30年",
      avatar: "/default-product.png",
      works: [
        { work_id: 1, image: "/default-product.png" },
        { work_id: 2, image: "/default-product.png" }
      ]
    },
    {
      id: 3,
      name: "张师傅",
      title: "现代烘焙专家",
      specialty: "融合传统与现代烘焙技艺",
      avatar: "/default-product.png",
      works: [
        { work_id: 1, image: "/default-product.png" },
        { work_id: 2, image: "/default-product.png" }
      ]
    }
  ];

  console.log('返回大师列表数据:', mockMasters);

  // 模拟成功响应
  res.json({
    code: 0,
    message: '获取大师列表成功',
    data: {
      list: mockMasters,
      total: mockMasters.length
    }
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`六味人生API服务正在运行在端口 ${PORT}`);
  console.log(`访问 http://localhost:${PORT} 查看服务状态`);
});

module.exports = app;