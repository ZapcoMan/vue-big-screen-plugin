# 迁移记录：项目从 Vue CLI 迁移到 Vite

> 将构建工具从 Vue CLI（`@vue/cli-service` 5，webpack 5）整体迁移到 Vite 5，同时顺带处理了 Sass 现代 API、配置文件后缀、DataV 换库等兼容性问题。

## 一、背景与动机

- 项目原基于 Vue CLI（webpack 5）搭建，构建链路依赖 `vue.config.js` + `babel.config.js` + 一整套 `@vue/cli-plugin-*` 插件。
- Vue CLI 已进入维护模式，Vite 提供更快的冷启动与 HMR，且配置更简洁（单文件 `vite.config`）。
- 原依赖 `@jiaminghi/data-view`（Vue2）在 Vite 下需要额外预构建优化，最终在迁移过程中一并换成了 Vue3 版 `@kjgl77/datav-vue3`（见[问题4](./问题4-DataV库迁移到Vue3社区版本.md)）。

## 二、迁移总览（提交序列）

迁移通过以下一系列提交完成（`git log` 按时间从旧到新）：

| 提交 | 说明 |
| --- | --- |
| `28b1cf2` | 切换构建工具为 Vite，调整 scripts 与依赖 |
| `a3780cc` | 更新 pnpm-lock.yaml 安装 Vite 及插件依赖 |
| `33f8324` | 新增 `vite.config.ts`：Vue/JSX 插件、`@` 别名、5173 端口 |
| `a95380b` | 新增根目录 `index.html` 作为 Vite 入口 |
| `104462a` | tsconfig 类型由 `webpack-env` 切换为 `vite/client` |
| `302eb97` | 删除 Vue CLI 配置文件 `vue.config.js` |
| `72008d8` | 删除 `babel.config.js`（Vite 用 esbuild 与 JSX 插件） |
| `b4099f7` | 删除 Vue CLI 模板 `public/index.html`（改用根目录 `index.html`） |
| `535d48f` | `vite.config.ts` 重命名为 `vite.config.mts` 消除 CJS 加载警告 |
| `3e2e4cc` / `54b0b69` | scss 将 `@import` 替换为 `@use` 语法 |
| `9031886` | Vite 配置 Sass 使用现代 API，消除 legacy 警告 |
| `327eb6c` | 配置 `@jiaminghi` 相关依赖的预构建优化 |
| `1fd1e21` | 更换为 Vue3 版 DataV（`@kjgl77/datav-vue3`），解决 c-render 模块导入错误 |

## 三、具体改动明细

### 1. scripts 与依赖切换

`package.json` 中 scripts 由 Vue CLI 命令改为 Vite 命令：

```jsonc
// 修改前
"scripts": {
  "serve": "vue-cli-service serve",
  "build": "vue-cli-service build",
  "lint": "vue-cli-service lint"
}

// 修改后
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

依赖方面：

- **移除**（Vue CLI 及 ESLint 全家桶）：
  `@typescript-eslint/eslint-plugin`、`@typescript-eslint/parser`、`@vue/babel-plugin-jsx`、`@vue/cli-plugin-babel`、`@vue/cli-plugin-eslint`、`@vue/cli-plugin-router`、`@vue/cli-plugin-typescript`、`@vue/cli-plugin-vuex`、`@vue/cli-service`、`@vue/eslint-config-typescript`、`eslint`、`eslint-plugin-vue`、`sass-loader`
- **新增**：
  `@vitejs/plugin-vue`（^5.2.0）、`@vitejs/plugin-vue-jsx`（^4.1.0）、`vite`（^5.4.0）
- **升级**：`sass` 由 `^1.26.5` 升级为 `^1.69.0`

### 2. 新增 Vite 配置（`vite.config.ts` → `vite.config.mts`）

新增配置文件，注册 Vue 与 JSX 插件、配置 `@` 别名与开发端口：

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern'
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
})
```

> 后续为消除「CJS 加载警告」，将文件名由 `vite.config.ts` 重命名为 `vite.config.mts`。

### 3. 新增根目录入口 `index.html`

Vue CLI 的入口是 `public/index.html`（由 webpack 注入），Vite 的入口是**根目录** `index.html`。新增根目录文件并直接以 `<script type="module">` 引入入口模块：

```html
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
```

### 4. tsconfig 类型切换

`tsconfig.json` 的 `compilerOptions.types` 由 `webpack-env` 切换为 `vite/client`：

```jsonc
// 修改前
"types": ["webpack-env"]

// 修改后
"types": ["vite/client"]
```

同时 `paths` 中保留 `"@/*": ["src/*"]`，与 Vite 的 `@` 别名保持一致。

### 5. 删除 Vue CLI 残留文件

- 删除 `vue.config.js`（Vue CLI 专用配置，Vite 不需要）
- 删除 `babel.config.js`（Vite 使用 esbuild + `@vitejs/plugin-vue-jsx` 处理 JSX/TSX）
- 删除 `public/index.html`（Vue CLI 模板入口，已被根目录 `index.html` 取代）

### 6. 样式语法与 Sass 现代 API

- 将 scss 中的 `@import` 替换为 `@use`（`views/index` 及各样式文件）。
- 在 `vite.config.mts` 中配置 `css.preprocessorOptions.scss.api = 'modern'`，消除 Sass legacy API 警告。

### 7. DataV 换库（迁移过程中的兼容性处理）

Vite 下 `@jiaminghi/data-view` 出现 c-render 模块导入错误，最终换成 Vue3 版：

- `package.json`：`@jiaminghi/data-view@^2.10.0` → `@kjgl77/datav-vue3@^1.7.4`
- `src/main.ts`：`import dataV from '@jiaminghi/data-view'` → `import dataV from '@kjgl77/datav-vue3'`
- `src/shims-plugins-d.ts`：`declare module '@jiaminghi/data-view'` → `declare module '@kjgl77/datav-vue3'`
- 删除 `patches/@jiaminghi__data-view@2.10.0.patch`、`pnpm-workspace.yaml` 及 Vite 中 jiaminghi 的预构建优化配置

> 详见[问题4：DataV 库迁移到 Vue3 社区版本](./问题4-DataV库迁移到Vue3社区版本.md)。

## 四、迁移中遇到的问题与处理

| 问题 | 现象 | 处理 |
| --- | --- | --- |
| CJS 加载警告 | Vite 加载配置文件时提示 CJS/ESM 混用 | 将 `vite.config.ts` 改为 `vite.config.mts` |
| Sass legacy 警告 | 使用 `@import` 触发 Sass 弃用警告 | scss 改 `@use` + 配置 `api: 'modern'` |
| jiaminghi 预构建问题 | `@jiaminghi/data-view` 在 Vite 下依赖预构建异常 | 先做预构建优化，最终直接换库 `@kjgl77/datav-vue3` |
| c-render 模块导入错误 | `@jiaminghi/data-view` 的 c-render 模块导入失败 | 更换为 Vue3 版 DataV 解决 |

## 五、验证结果

- 开发服务器切换为 `pnpm dev`（端口 5173）。
- 生产构建切换为 `pnpm build`，产物输出到 `dist/`。
- 新增 `pnpm preview` 用于本地预览构建产物。

## 六、涉及文件清单

| 操作 | 文件 |
| --- | --- |
| 新增 | `vite.config.mts`（先 `vite.config.ts`）、根目录 `index.html` |
| 删除 | `vue.config.js`、`babel.config.js`、`public/index.html`、`patches/@jiaminghi__data-view@2.10.0.patch`、`pnpm-workspace.yaml` |
| 修改 | `package.json`、`pnpm-lock.yaml`、`tsconfig.json`、`src/main.ts`、`src/shims-plugins-d.ts`、各 scss 文件（`@import` → `@use`） |
