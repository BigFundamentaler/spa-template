const {resolve} = require('path');
const merge = require('webpack-merge');
const argv  = require('yargs-parser')(process.argv.slice(2));
const _mode = argv.mode || 'development';
const _mergeConfig = require(`./config/webpack.${_mode}.js`);
const webpackBaseConfig = {
    entry: {
        main: resolve(__dirname, 'src', 'index.tsx')
    },
    output: {
        path: resolve(process.cwd(), 'dist'),
    },
    module: {
        rules: [
            {
                test: /\.(ts|tsx)$/,
                exclude: /node_modules/,
                use: {
                    loader: 'swc-loader',
                },
            },
            {
                test: /\.css$/,
                use: ['style-loader', 'css-loader']
            },
            {
                test: /\.(eot|otf|ttf|woff|woff2|svg|png|jpg|jpeg|gif)$/,
                type: 'asset/resource'
            }
        ]
    }
}
module.exports = merge.default(webpackBaseConfig, _mergeConfig);