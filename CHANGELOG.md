# 更新日志

本项目遵循语义化版本（Semantic Versioning）。

## [1.0.1] - 2026-12-14

### 新增

- 页面右下角显示当前版本号 `v1.0.1`
- 新增 GitHub Pages 官网部署工作流（`.github/workflows/pages.yml`），官网目录为 `dist/`
- Vite 构建 `base` 设为 `./`，适配 GitHub Pages 子路径部署

### 变更

- 构建工具由 Vue CLI（webpack 5）迁移至 Vite 5
- 包管理器由 npm 迁移至 pnpm

### 修复

- 修复 DataV 组件库在 Vue 3 下的模板编译兼容性问题
- 修复 TypeScript 版本不匹配导致的 TS1005 解析错误
- 修复 pnpm 安装时 NODE_OPTIONS 被注入 shim 导致的 `--file parameter is required` 报错

### 说明

- 本项目为纯前端数据可视化大屏，无后端接口，图表数据均为本地生成
- 首次发布：仅部署官网并打版本 tag，不产出 Release 资产
