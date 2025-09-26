const {resolve} = require('path');
const merge = require('webpack-merge');
const argv  = require('yargs-parser')(process.argv.slice(2));
const _mode = argv.mode || 'development';
const _mergeConfig = require(`./config/webpack.${_mode}.js`);

const {CleanWebpackPlugin} = require('clean-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const _isProd = _mode === 'production';
const { ThemedProgressPlugin } = require('themed-progress-plugin');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

const webpackBaseConfig = {
    entry: {
        main: resolve(__dirname, 'src', 'index.tsx')
    },
    output: {
        publicPath: '/',
        path: resolve(process.cwd(), 'dist'),
        filename: 'scripts/[name].bundel.js',
        assetModuleFilename: 'images/[name].[ext]',
    },
    // 配置自定义loader的查找路径
    resolveLoader: {
        modules: [
            'node_modules',
            resolve(__dirname, 'loaders') // 自定义loader目录
        ]
    },
    resolve: {
        extensions: ['.ts', '.tsx', '.js', '.jsx'],
        plugins: [
            new TsconfigPathsPlugin({
                configFile: './tsconfig.json',
                extensions: ['.ts', '.tsx', '.js', '.jsx']
            })
        ]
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
                test: /\.css$/i,
                use: [
                    MiniCssExtractPlugin.loader,
                    {
                        loader: 'css-loader',
                        options: {
                            importLoaders: 1,
                        },
                    },
                    'postcss-loader'
                ],
                include: [
                    resolve(__dirname, 'src'),
                    resolve(__dirname, 'node_modules')
                ],
            },
            {
                test: /\.(eot|otf|ttf|woff|woff2|svg|png|jpg|jpeg|gif)$/,
                type: 'asset/resource'
            },
        ]
    },
    plugins: [
        new CleanWebpackPlugin(),
        new MiniCssExtractPlugin({
            filename: _isProd ? 'styles/[name].[contenthash:8].css' : 'styles/[name].css',
            chunkFilename: _isProd ? 'styles/[name].[contenthash:8].css' : 'styles/[name].css',
            ignoreOrder: true,
        }),
        new ThemedProgressPlugin(),
    ]
}
module.exports = merge.default(webpackBaseConfig, _mergeConfig);