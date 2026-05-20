const storage = require('../../utils/storage.js');

Page({
  data: {
    recipes: [],
    filteredRecipes: [],
    searchKeyword: '',
    activeTag: '',
    allTags: [],
    selectedRecipes: {},
    hasSelected: false,
    selectedCount: 0,
    showAddModal: false,
    categories: ['生鲜', '肉禽', '水产', '蔬菜', '水果', '调料', '粮油', '零食', '其他'],
    newRecipe: {
      name: '',
      time: '',
      servings: '',
      tags: '',
      ingredients: [{ name: '', amount: '', category: '生鲜' }],
      steps: ['']
    }
  },

  onLoad() {
    this.loadRecipes();
  },

  onShow() {
    this.loadRecipes();
  },

  loadRecipes() {
    const recipes = storage.getRecipes();
    const tags = new Set();
    recipes.forEach(r => r.tags.forEach(t => tags.add(t)));
    
    this.setData({
      recipes,
      filteredRecipes: recipes,
      allTags: Array.from(tags)
    });
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  onSearch() {
    const { searchKeyword } = this.data;
    const filtered = storage.searchRecipes(searchKeyword);
    this.setData({ filteredRecipes: filtered });
  },

  filterByTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const { recipes } = this.data;
    
    if (tag === '') {
      this.setData({ filteredRecipes: recipes, activeTag: '' });
    } else {
      const filtered = recipes.filter(r => r.tags.includes(tag));
      this.setData({ filteredRecipes: filtered, activeTag: tag });
    }
  },

  goToRecipe(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/recipe/recipe?id=${id}` });
  },

  toggleSelect(e) {
    const id = e.currentTarget.dataset.id;
    const { selectedRecipes } = this.data;
    selectedRecipes[id] = !selectedRecipes[id];
    
    const selectedCount = Object.values(selectedRecipes).filter(v => v).length;
    
    this.setData({
      selectedRecipes,
      hasSelected: selectedCount > 0,
      selectedCount
    });
  },

  generateShoppingList() {
    const { selectedRecipes } = this.data;
    const recipeIds = Object.keys(selectedRecipes).filter(id => selectedRecipes[id]);
    
    if (recipeIds.length === 0) return;
    
    storage.generateShoppingList(recipeIds);
    
    wx.showToast({
      title: '已生成购物清单',
      icon: 'success'
    });
    
    this.setData({
      selectedRecipes: {},
      hasSelected: false,
      selectedCount: 0
    });
    
    setTimeout(() => {
      wx.switchTab({ url: '/pages/shopping/shopping' });
    }, 800);
  },

  // 添加菜谱弹窗
  showAddModal() {
    this.setData({
      showAddModal: true,
      newRecipe: {
        name: '',
        time: '',
        servings: '',
        tags: '',
        ingredients: [{ name: '', amount: '', category: '生鲜' }],
        steps: ['']
      }
    });
  },

  hideAddModal() {
    this.setData({ showAddModal: false });
  },

  preventClose() {
    // 阻止冒泡
  },

  onNameInput(e) {
    this.setData({ 'newRecipe.name': e.detail.value });
  },

  onTimeInput(e) {
    this.setData({ 'newRecipe.time': e.detail.value });
  },

  onServingsInput(e) {
    this.setData({ 'newRecipe.servings': e.detail.value });
  },

  onTagsInput(e) {
    this.setData({ 'newRecipe.tags': e.detail.value });
  },

  addIngredientRow() {
    const { newRecipe } = this.data;
    newRecipe.ingredients.push({ name: '', amount: '', category: '生鲜' });
    this.setData({ newRecipe });
  },

  removeIngredient(e) {
    const index = e.currentTarget.dataset.index;
    const { newRecipe } = this.data;
    if (newRecipe.ingredients.length > 1) {
      newRecipe.ingredients.splice(index, 1);
      this.setData({ newRecipe });
    }
  },

  onIngredientNameInput(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`newRecipe.ingredients[${index}].name`]: e.detail.value });
  },

  onIngredientAmountInput(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`newRecipe.ingredients[${index}].amount`]: e.detail.value });
  },

  onIngredientCategoryChange(e) {
    const index = e.currentTarget.dataset.index;
    const category = this.data.categories[e.detail.value];
    this.setData({ [`newRecipe.ingredients[${index}].category`]: category });
  },

  addStepRow() {
    const { newRecipe } = this.data;
    newRecipe.steps.push('');
    this.setData({ newRecipe });
  },

  removeStep(e) {
    const index = e.currentTarget.dataset.index;
    const { newRecipe } = this.data;
    if (newRecipe.steps.length > 1) {
      newRecipe.steps.splice(index, 1);
      this.setData({ newRecipe });
    }
  },

  onStepInput(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`newRecipe.steps[${index}]`]: e.detail.value });
  },

  saveRecipe() {
    const { newRecipe } = this.data;
    
    if (!newRecipe.name.trim()) {
      wx.showToast({ title: '请输入菜谱名称', icon: 'none' });
      return;
    }
    
    const ingredients = newRecipe.ingredients.filter(i => i.name.trim());
    const steps = newRecipe.steps.filter(s => s.trim());
    
    if (ingredients.length === 0) {
      wx.showToast({ title: '请至少添加一种食材', icon: 'none' });
      return;
    }
    
    const recipe = {
      name: newRecipe.name.trim(),
      time: parseInt(newRecipe.time) || 30,
      servings: parseInt(newRecipe.servings) || 2,
      tags: newRecipe.tags.split(',').map(t => t.trim()).filter(t => t),
      ingredients,
      steps
    };
    
    storage.addRecipe(recipe);
    this.hideAddModal();
    this.loadRecipes();
    
    wx.showToast({ title: '添加成功', icon: 'success' });
  }
});
