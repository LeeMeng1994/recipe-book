App({
  onLaunch() {
    // 初始化示例数据（首次打开）
    const storage = require('./utils/storage.js');
    storage.initSampleData();
  }
});
