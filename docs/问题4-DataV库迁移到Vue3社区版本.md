# 修复记录：DataV 组件库迁移到 Vue3 社区版本

> DataV 与 Vue 3 兼容问题的**根本解法**：不再修补 `@jiaminghi/data-view`，而是整体迁移到社区维护的 Vue3 版本。

## 一、问题描述

`@jiaminghi/data-view` 官方版本面向 Vue 2，在 Vue 3 项目中有两个层面的问题：

1. **编译兼容问题**：其 `decoration3`、`decoration6` 组件把 `<template v-for>` 的 key 写在子元素上，导致 Vue3 编译报错（见「问题1」），需要反复手动修改 `node_modules`。
2. **运行时更新问题**：DataV 暂不支持 Vue 3 的数据更新——静态组件（边框等）可用，但动态数据修改无法正常响应。

因此每次安装依赖都要重复修补第三方库，无法稳定使用。

## 二、问题出在哪

DataV 官方（`@jiaminghi/data-view`，2.10 版本）长期只提供 Vue 2 版本，官方 Vue 3 版本尚未发布，属于上游库本身的版本限制。

## 三、如何修复

改用社区封装的 Vue 3 版 DataV：**`@kjgl77/datav-vue3`**（当前 `package.json` 中依赖版本为 `^1.7.4`），从根源上避开 Vue2 库的编译与运行时兼容问题，无需再修改 `node_modules`。

## 四、修复办法从哪里找到的

项目原 README「使用介绍 → 启动项目」一节明确提示：若不想每次都修改依赖，可使用社区封装的 Vue3 版 DataV，并给出了两个候选地址：

1. https://gitee.com/kjgl77/datav-vue3
2. https://gitee.com/wangbin3162/bin-datav

原 README 也提到「dataV 暂不支持 Vue3 的数据更新，动态数据修改可参考 bin-datav 源码」，最终本项目采用了第一个（`@kjgl77/datav-vue3`）。

## 五、验证结果

替换依赖后，项目以 `@kjgl77/datav-vue3` 正常编译运行，不再出现 `<template v-for>` key 编译错误，也无需修改 `node_modules`。

## 六、注意事项

- 迁移后组件用法与官方 DataV 基本一致（`<dv-border-box-*>`、`<dv-decoration-*>` 等）。
- 若后续 `@kjgl77/datav-vue3` 停止维护，可关注 DataV 官方 Vue3 版本的发布动态。
