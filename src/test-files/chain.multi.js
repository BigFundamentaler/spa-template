// 这个文件将被多个loader链式处理
const utility = {
  formatDate: (date) => {
    return date.toLocaleDateString();
  },

  formatCurrency: (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }
};

export default utility;