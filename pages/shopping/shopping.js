const storage = require('../../utils/storage.js');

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

Page({
  data: {
    shoppingList: [],
    groupedList: [],
    checkedCount: 0,
    progressPercent: 0
  },

  onLoad() {
    this.loadShoppingList();
  },

  onShow() {
    // 不自动加载，避免覆盖用户操作
  },

  loadShoppingList() {
    let list = storage.getShoppingList();
    list = storage.sortByCategory(list);
    
    // 强制修复所有数据：重新计算 targetQty
    let hasLegacy = false;
    list.forEach(i => {
      if (i.amount) {
        const newTargetQty = parseTargetQty(i.amount);
        if (i.targetQty !== newTargetQty) {
          i.targetQty = newTargetQty;
          hasLegacy = true;
        }
      }
    });
    if (hasLegacy) storage.saveShoppingList(list);
    
    const checkedCount = list.filter(i => i.checked && i.quantity >= (i.targetQty || 1)).length;
    const totalCount = list.length;
    const progressPercent = totalCount > 0 
      ? Math.round((checkedCount / totalCount) * 100) 
      : 0;
    
    const grouped = this.groupByCategory(list);
    
    console.log('=== loadShoppingList debug ===');
    console.log('list:', JSON.stringify(list));
    console.log('checkedCount:', checkedCount, 'totalCount:', totalCount);
    
    this.setData({
      shoppingList: list,
      groupedList: grouped,
      checkedCount,
      progressPercent
    });
  },

  groupByCategory(list) {
    const groups = {};
    list.forEach(item => {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    });
    
    return Object.keys(groups).map(category => ({
      category,
      items: groups[category]
    }));
  },

  toggleItem(e) {
    const id = String(e.currentTarget.dataset.id);
    console.log('toggleItem clicked, id:', id);
    
    // 直接操作数据
    let list = storage.getShoppingList();
    const item = list.find(i => i.id === id);
    if (item) {
      item.checked = !item.checked;
      storage.saveShoppingList(list);
      console.log('toggled, new checked:', item.checked);
      
      // 只更新当前项和统计，不重新分组
      const checkedCount = list.filter(i => i.checked && i.quantity >= (i.targetQty || 1)).length;
      const totalCount = list.length;
      const progressPercent = totalCount > 0 
        ? Math.round((checkedCount / totalCount) * 100) 
        : 0;
      
      // 找到当前项在 groupedList 中的位置
      const groupedList = this.data.groupedList;
      groupedList.forEach(group => {
        group.items.forEach(i => {
          if (i.id === id) {
            i.checked = item.checked;
          }
        });
      });
      
      this.setData({
        groupedList: groupedList,
        checkedCount,
        progressPercent
      });
    }
  },

  onCheckTap(e) {
    console.log('onCheckTap');
    e.stopPropagation && e.stopPropagation();
  },

  onQtyTap(e) {
    e.stopPropagation && e.stopPropagation();
  },

  decreaseQty(e) {
    const id = String(e.currentTarget.dataset.id);
    const list = storage.getShoppingList();
    const item = list.find(i => i.id === id);
    if (item && (item.quantity || 0) > 0) {
      const newQty = (item.quantity || 0) - 1;
      item.quantity = newQty;
      // 数量减少后取消勾选
      if (newQty < (item.targetQty || 1)) {
        item.checked = false;
      }
      storage.saveShoppingList(list);
      this.loadShoppingList();
    }
  },

  increaseQty(e) {
    const id = String(e.currentTarget.dataset.id);
    const list = storage.getShoppingList();
    const item = list.find(i => i.id === id);
    if (item) {
      const newQty = (item.quantity || 0) + 1;
      item.quantity = newQty;
      // 数量买全后自动勾选
      if (newQty >= (item.targetQty || 1)) {
        item.checked = true;
      }
      storage.saveShoppingList(list);
      this.loadShoppingList();
    }
  },

  deleteItem(e) {
    const id = String(e.currentTarget.dataset.id);
    storage.deleteShoppingItem(id);
    this.loadShoppingList();
    
    wx.showToast({ title: '已删除', icon: 'success' });
  },

  clearChecked() {
    wx.showModal({
      title: '确认清除',
      content: '清除所有已购买的物品？',
      success: (res) => {
        if (res.confirm) {
          storage.clearCheckedItems();
          this.loadShoppingList();
          wx.showToast({ title: '已清除', icon: 'success' });
        }
      }
    });
  },

  clearAll() {
    wx.showModal({
      title: '确认清空',
      content: '清空整个购物清单？',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          storage.clearShoppingList();
          this.loadShoppingList();
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  },

  goToRecipes() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
