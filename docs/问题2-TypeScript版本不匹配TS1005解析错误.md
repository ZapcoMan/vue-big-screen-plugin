# 修复记录：TypeScript 版本不匹配导致 TS1005 解析错误

> 修复「问题1」的模板编译错误后，继续编译时暴露的第二个问题。

## 一、问题描述

修复 DataV 组件 key 位置后继续编译，出现 TypeScript 语法解析错误：

```
TS1005: '?' expected.
TS1005: ':' expected.
```

出错文件：`node_modules/@babel/types/lib/index.d.ts:2882`

## 二、问题出在哪

用 pnpm 全新安装依赖时，`^` 范围的依赖被解析到了最新版本：

- `@babel/types` 被安装到 `7.29.18`，其 `.d.ts` 声明文件使用了 **TypeScript 4.7+** 才支持的 `infer N extends` 语法（条件类型中的 infer 类型变量）。
- 而项目原本锁定的 `typescript@~4.6.2` 无法解析该语法，因此报 `TS1005`。

本质是**依赖版本漂移**：新装的 `@babel/types` 声明文件语法要求比项目当前 TS 版本更高。

## 三、如何修复

升级 TypeScript，使其能解析新版 `@babel/types` 的 `.d.ts`：

`package.json` 中 `typescript` 由 `~4.6.2` 升级为 `^5.4.5`（实装 5.9.3）。

## 四、修复办法从哪里找到的

- 通过报错堆栈逐层定位：报错信息直接指向 `@babel/types` 的 `.d.ts` 文件第 2882 行，查看该文件发现使用了 TS 4.7 的 `infer extends` 语法。
- 对照 TypeScript 官方 4.7 Release Notes 中「Infer Type Variables in Conditional Types」特性，确认该语法为 4.7 新增，因此将 TypeScript 升级到支持该语法的版本即可解决。

## 五、验证结果

升级 TypeScript 后编译通过（`DONE Build complete`）。

## 六、注意事项

- 若仍使用 pnpm 且未锁定版本，`@babel/types` 等传递依赖仍可能再次漂移到更高版本，建议提交 `pnpm-lock.yaml` 锁定依赖版本。
- 升级 TypeScript 后，请确认项目中已有的类型声明（`src/*.d.ts`）与新版本兼容。
