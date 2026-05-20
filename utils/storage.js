const RECIPES_KEY = 'rb_recipes';
const SHOPPING_KEY = 'rb_shopping';

// 示例菜谱数据
const SAMPLE_RECIPES = [
  {
    id: '1',
    name: '番茄炒蛋',
    image: '',
    tags: ['家常菜', '快手菜'],
    time: 15,
    servings: 2,
    ingredients: [
      { name: '番茄', amount: '2个', category: '生鲜' },
      { name: '鸡蛋', amount: '3个', category: '生鲜' },
      { name: '食用油', amount: '适量', category: '调料' },
      { name: '盐', amount: '1茶匙', category: '调料' },
      { name: '糖', amount: '1/2茶匙', category: '调料' }
    ],
    steps: [
      '番茄切块，鸡蛋打散备用',
      '热锅倒油，倒入蛋液炒散盛出',
      '再倒少许油，炒番茄出汁',
      '倒入鸡蛋，加盐糖调味，翻炒均匀即可'
    ]
  },
  {
    id: '2',
    name: '红烧排骨',
    image: '',
    tags: ['硬菜', '下饭'],
    time: 45,
    servings: 3,
    ingredients: [
      { name: '猪排骨', amount: '500g', category: '生鲜' },
      { name: '生抽', amount: '2勺', category: '调料' },
      { name: '老抽', amount: '1勺', category: '调料' },
      { name: '料酒', amount: '2勺', category: '调料' },
      { name: '冰糖', amount: '15g', category: '调料' },
      { name: '姜片', amount: '3片', category: '生鲜' },
      { name: '八角', amount: '2个', category: '调料' }
    ],
    steps: [
      '排骨冷水下锅，加料酒姜片焯水去血沫',
      '捞出洗净，沥干水分',
      '锅中倒油，小火炒冰糖至焦糖色',
      '倒入排骨翻炒上色',
      '加生抽、老抽、料酒、八角，加水没过排骨',
      '大火烧开转小火炖40分钟，最后大火收汁'
    ]
  },
  {
    id: '3',
    name: '蒜蓉西兰花',
    image: '',
    tags: ['素菜', '健康'],
    time: 10,
    servings: 2,
    ingredients: [
      { name: '西兰花', amount: '1颗', category: '生鲜' },
      { name: '大蒜', amount: '5瓣', category: '生鲜' },
      { name: '蚝油', amount: '1勺', category: '调料' },
      { name: '盐', amount: '少许', category: '调料' },
      { name: '食用油', amount: '适量', category: '调料' }
    ],
    steps: [
      '西兰花切小朵，盐水浸泡10分钟',
      '水烧开加少许油，焯西兰花1分钟捞出',
      '大蒜切末',
      '热锅倒油，爆香蒜末',
      '倒入西兰花，加蚝油、盐，快速翻炒均匀'
    ]
  }
];

// 初始化示例数据（仅首次打开或缓存为空时）
function initSampleData() {
  const existing = wx.getStorageSync(RECIPES_KEY);
  if (!existing) {
    wx.setStorageSync(RECIPES_KEY, JSON.stringify(SAMPLE_RECIPES));
  }
}

// 获取所有菜谱
function getRecipes() {
  try {
    const data = wx.getStorageSync(RECIPES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

// 保存菜谱
function saveRecipes(recipes) {
  wx.setStorageSync(RECIPES_KEY, JSON.stringify(recipes));
}

// 获取单个菜谱
function getRecipe(id) {
  const recipes = getRecipes();
  return recipes.find(r => r.id === id);
}

// 添加菜谱
function addRecipe(recipe) {
  const recipes = getRecipes();
  recipe.id = Date.now().toString();
  recipes.unshift(recipe);
  saveRecipes(recipes);
  return recipe;
}

// 更新菜谱
function updateRecipe(id, updates) {
  const recipes = getRecipes();
  const index = recipes.findIndex(r => r.id === id);
  if (index > -1) {
    recipes[index] = { ...recipes[index], ...updates };
    saveRecipes(recipes);
    return recipes[index];
  }
  return null;
}

// 删除菜谱
function deleteRecipe(id) {
  const recipes = getRecipes();
  const filtered = recipes.filter(r => r.id !== id);
  saveRecipes(filtered);
}

// 搜索菜谱
function searchRecipes(keyword) {
  const recipes = getRecipes();
  if (!keyword) return recipes;
  const lower = keyword.toLowerCase();
  return recipes.filter(r => 
    r.name.toLowerCase().includes(lower) ||
    r.tags.some(t => t.toLowerCase().includes(lower)) ||
    r.ingredients.some(i => i.name.toLowerCase().includes(lower))
  );
}

// 获取购物清单
function getShoppingList() {
  try {
    const data = wx.getStorageSync(SHOPPING_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

// 保存购物清单
function saveShoppingList(list) {
  wx.setStorageSync(SHOPPING_KEY, JSON.stringify(list));
}

// 从菜谱生成购物清单
function generateShoppingList(recipeIds) {
  const recipes = getRecipes();
  const existingList = getShoppingList();
  
  const ingredientMap = new Map();
  
  recipeIds.forEach(id => {
    const recipe = recipes.find(r => r.id === id);
    if (recipe) {
      recipe.ingredients.forEach(ing => {
        const key = `${ing.name}_${ing.category}`;
        if (ingredientMap.has(key)) {
          ingredientMap.get(key).recipes.push(recipe.name);
        } else {
          ingredientMap.set(key, {
            id: Date.now().toString() + '_' + Math.floor(Math.random() * 10000),
            name: ing.name,
            amount: ing.amount,
            targetQty: parseTargetQty(ing.amount),
            quantity: 0,
            category: ing.category,
            recipes: [recipe.name],
            checked: false
          });
        }
      });
    }
  });
  
  const newItems = Array.from(ingredientMap.values());
  const merged = [...existingList, ...newItems];
  saveShoppingList(merged);
  return merged;
}

// 从数量字符串解析目标数量（如 "5瓣" -> 5, "2个" -> 2, "500g" -> 500, "适量" -> 1, "1/2茶匙" -> 2）
function parseTargetQty(amountStr) {
  if (!amountStr || amountStr === '适量' || amountStr === '少许') return 1;
  // 先匹配分数如 "1/2"，返回分母表示需要多少份
  const fractionMatch = amountStr.match(/(\d+)\/(\d+)/);
  if (fractionMatch) {
    return parseInt(fractionMatch[2], 10);
  }
  const match = amountStr.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 1;
}

// 更新购物项数量
function updateShoppingItemQuantity(id, quantity) {
  const list = getShoppingList();
  const item = list.find(i => i.id === id);
  if (item) {
    item.quantity = Math.max(0, parseInt(quantity) || 0);
    saveShoppingList(list);
  }
  return list;
}

// 更新购物项状态
function toggleShoppingItem(id) {
  const list = getShoppingList();
  const item = list.find(i => i.id === id);
  if (item) {
    item.checked = !item.checked;
    saveShoppingList(list);
  }
  return list;
}

// 删除购物项
function deleteShoppingItem(id) {
  const list = getShoppingList();
  const filtered = list.filter(i => i.id !== id);
  saveShoppingList(filtered);
  return filtered;
}

// 清空已购物项
function clearCheckedItems() {
  const list = getShoppingList();
  const unchecked = list.filter(i => !i.checked);
  saveShoppingList(unchecked);
  return unchecked;
}

// 清空全部购物清单
function clearShoppingList() {
  wx.removeStorageSync(SHOPPING_KEY);
}

// 按超市区域排序
function sortByCategory(list) {
  const categoryOrder = ['生鲜', '肉禽', '水产', '蔬菜', '水果', '调料', '粮油', '零食', '其他'];
  return [...list].sort((a, b) => {
    const orderA = categoryOrder.indexOf(a.category);
    const orderB = categoryOrder.indexOf(b.category);
    if (orderA !== orderB) return orderA - orderB;
    return a.name.localeCompare(b.name);
  });
}

module.exports = {
  initSampleData,
  getRecipes,
  saveRecipes,
  getRecipe,
  addRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  getShoppingList,
  saveShoppingList,
  generateShoppingList,
  toggleShoppingItem,
  deleteShoppingItem,
  updateShoppingItemQuantity,
  clearCheckedItems,
  clearShoppingList,
  sortByCategory
};
