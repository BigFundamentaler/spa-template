// 这个文件将被simple-loader处理
function sayHello(name) {
  return `Hello, ${name}!`;
}

const greet = (person) => {
  console.log(sayHello(person));
};

export { sayHello, greet };