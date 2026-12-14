# 修复记录：DataV 组件在 Vue3 下的 `<template v-for>` key 编译错误

> 项目初始化后遇到的第一个问题，属于**项目本身自带的问题**（非本次开发引入）。

## 一、问题描述

安装依赖后运行启动命令，编译到 38% 时报错：

```
VueCompilerError: <template v-for> key should be placed on the <template> tag.
```

出错文件（第三方库内部）：

- `node_modules/@jiaminghi/data-view/lib/components/decoration3/src/main.vue`
- `node_modules/@jiaminghi/data-view/lib/components/decoration6/src/main.vue`

## 二、问题出在哪

`@jiaminghi/data-view@2.10.0` 是 **Vue 2** 组件库，而本项目是 **Vue 3**。

Vue 3 有一条 breaking change：`<template v-for>` 的 `key` 必须写在 `<template>` 标签上，而不是它的子元素上。该库在 `decoration3`、`decoration6` 两个组件里，把 `:key="i"` 错误地写在了子元素 `<rect>` 上：

```html
<template v-for="(point, i) in points">
  <rect :key="i" ... />   <!-- ❌ Vue3 不允许 -->
</template>
```

## 三、如何修复

把 `:key="i"` 从 `<rect>` 移到 `<template v-for>` 上（与项目原 README 中作者给出的手动修复方式一致）：

```html
<!-- 修改前 -->
<template v-for="(point, i) in points">
  <rect :key="i" ... />
</template>

<!-- 修改后 -->
<template v-for="(point, i) in points" :key="i">
  <rect ... />
</template>
```

共需修改两个文件：`decoration3/src/main.vue` 与 `decoration6/src/main.vue`。

## 四、修复办法从哪里找到的

- 项目原 README「使用介绍 → 启动项目」一节中，作者已明确承认并记录此已知 bug，并提供了 `other_modules/@jiaminghi.rar` 修复包（解压后替换 `node_modules` 里的同名文件）。
- 原 README 同时给出了手动改法（把 v-for 的 key 移动到 template 标签上、删除子元素上的 key）。
- 作者已就该问题向 DataV 官方提交了 gitee Issues。

## 五、验证结果

修改后编译通过（`DONE Build complete`），仅剩体积性能 warning（非错误）。

## 六、注意事项

修改的是 `node_modules` 内的第三方库文件，**重新安装依赖（`pnpm install` 或删除 node_modules 重装）会丢失**，建议用 `pnpm patch` 持久化：

```powershell
pnpm patch @jiaminghi/data-view@2.10.0
# 在输出的临时目录里修改 decoration3 / decoration6，然后：
pnpm patch-commit <临时目录>
```
