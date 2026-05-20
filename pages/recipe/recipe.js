const storage = require('../../utils/storage.js');

Page({
  data: {
    recipe: null,
    checkedIngredients: {},
    checkedSteps: {},
    showEditModal: false,
    categories: ['生鲜', '肉禽', '水产', '蔬菜', '水果', '调料', '粮油', '零食', '其他'],
    editRecipe: null
  },

  onLoad(options) {
    const { id } = options;
    this.loadRecipe(id);
  },

  loadRecipe(id) {
    const recipe = storage.getRecipe(id);
    if (recipe) {
      this.setData({ recipe });
    } else {
      wx.showToast({ title: '菜谱不存在', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  toggleIngredient(e) {
    const index = e.currentTarget.dataset.index;
    const { checkedIngredients } = this.data;
    checkedIngredients[index] = !checkedIngredients[index];
    this.setData({ checkedIngredients });
  },

  toggleStep(e) {
    const index = e.currentTarget.dataset.index;
    const { checkedSteps } = this.data;
    checkedSteps[index] = !checkedSteps[index];
    this.setData({ checkedSteps });
  },

  addToShoppingList() {
    const { recipe } = this.data;
    storage.generateShoppingList([recipe.id]);
    
    wx.showToast({
      title: '已加入购物清单',
      icon: 'success'
    });
    
    setTimeout(() => {
      wx.switchTab({ url: '/pages/shopping/shopping' });
    }, 800);
  },

  // 编辑
  editRecipe() {
    const { recipe } = this.data;
    this.setData({
      showEditModal: true,
      editRecipe: {
        name: recipe.name,
        time: recipe.time,
        servings: recipe.servings,
        tags: recipe.tags.join(', '),
        ingredients: recipe.ingredients.map(i => ({ ...i })),
        steps: [...recipe.steps]
      }
    });
  },

  hideEditModal() {
    this.setData({ showEditModal: false });
  },

  preventClose() {},

  onEditName(e) {
    this.setData({ 'editRecipe.name': e.detail.value });
  },

  onEditTime(e) {
    this.setData({ 'editRecipe.time': e.detail.value });
  },

  onEditServings(e) {
    this.setData({ 'editRecipe.servings': e.detail.value });
  },

  onEditTags(e) {
    this.setData({ 'editRecipe.tags': e.detail.value });
  },

  addEditIngredient() {
    const { editRecipe } = this.data;
    editRecipe.ingredients.push({ name: '', amount: '', category: '生鲜' });
    this.setData({ editRecipe });
  },

  removeEditIngredient(e) {
    const index = e.currentTarget.dataset.index;
    const { editRecipe } = this.data;
    if (editRecipe.ingredients.length > 1) {
      editRecipe.ingredients.splice(index, 1);
      this.setData({ editRecipe });
    }
  },

  onEditIngredientName(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`editRecipe.ingredients[${index}].name`]: e.detail.value });
  },

  onEditIngredientAmount(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`editRecipe.ingredients[${index}].amount`]: e.detail.value });
  },

  onEditIngredientCategory(e) {
    const index = e.currentTarget.dataset.index;
    const category = this.data.categories[e.detail.value];
    this.setData({ [`editRecipe.ingredients[${index}].category`]: category });
  },

  addEditStep() {
    const { editRecipe } = this.data;
    editRecipe.steps.push('');
    this.setData({ editRecipe });
  },

  removeEditStep(e) {
    const index = e.currentTarget.dataset.index;
    const { editRecipe } = this.data;
    if (editRecipe.steps.length > 1) {
      editRecipe.steps.splice(index, 1);
      this.setData({ editRecipe });
    }
  },

  onEditStep(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`editRecipe.steps[${index}]`]: e.detail.value });
  },

  saveEdit() {
    const { recipe, editRecipe } = this.data;
    
    if (!editRecipe.name.trim()) {
      wx.showToast({ title: '请输入菜谱名称', icon: 'none' });
      return;
    }
    
    const ingredients = editRecipe.ingredients.filter(i => i.name.trim());
    const steps = editRecipe.steps.filter(s => s.trim());
    
    const updates = {
      name: editRecipe.name.trim(),
      time: parseInt(editRecipe.time) || 30,
      servings: parseInt(editRecipe.servings) || 2,
      tags: editRecipe.tags.split(',').map(t => t.trim()).filter(t => t),
      ingredients,
      steps
    };
    
    storage.updateRecipe(recipe.id, updates);
    this.hideEditModal();
    this.loadRecipe(recipe.id);
    
    wx.showToast({ title: '保存成功', icon: 'success' });
  },

  deleteRecipe() {
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定吗？',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          const { recipe } = this.data;
          storage.deleteRecipe(recipe.id);
          wx.showToast({ title: '已删除', icon: 'success' });
          setTimeout(() => wx.navigateBack(), 800);
        }
      }
    });
  }
});
