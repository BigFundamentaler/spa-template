/**
 * Banner Loader - 为文件添加版权信息或banner
 */
const { validate } = require('schema-utils');

// 定义选项的schema
const schema = {
  type: 'object',
  properties: {
    banner: {
      type: 'string',
      description: 'Banner text to add to the file'
    },
    position: {
      type: 'string',
      enum: ['top', 'bottom'],
      description: 'Where to place the banner'
    }
  },
  additionalProperties: false
};

module.exports = function(source) {
  // 获取loader选项
  const options = this.getOptions() || {};

  // 验证选项
  validate(schema, options, {
    name: 'Banner Loader',
    baseDataPath: 'options'
  });

  const banner = options.banner || '/* Generated file */';
  const position = options.position || 'top';

  // 根据位置添加banner
  if (position === 'top') {
    return `${banner}\n${source}`;
  } else {
    return `${source}\n${banner}`;
  }
};