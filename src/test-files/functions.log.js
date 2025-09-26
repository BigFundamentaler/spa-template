// 这个文件将被console-log-loader处理
function processData(data) {
  return data.map(item => item * 2);
}

const validateInput = (input) => {
  return input && typeof input === 'string';
};

function calculateSum(numbers) {
  return numbers.reduce((sum, num) => sum + num, 0);
}

export { processData, validateInput, calculateSum };