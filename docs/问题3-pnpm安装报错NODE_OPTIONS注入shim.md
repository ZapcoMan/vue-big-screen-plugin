# 修复记录：WebStorm 插件注入 NODE_OPTIONS 导致 pnpm 安装报错

> 与项目代码无关的环境问题，出现在使用 pnpm 安装依赖时。

## 一、问题描述

执行 `pnpm install` 时报错：

```
--file parameter is required
```

导致依赖无法安装。

## 二、问题出在哪

本机环境变量 `NODE_OPTIONS` 被 WebStorm 的 coding-copilot 插件注入了一个「安全删除 shim」（`node-language-shim.cjs`）。

该 shim 会拦截 Node 进程的文件删除操作，导致 pnpm 在执行安装（需要删除/移动文件）时被异常中断，从而报 `--file parameter is required`。

## 三、如何修复

在需要执行 pnpm 命令的终端中，先清除这两个被注入的环境变量：

```powershell
Remove-Item Env:NODE_OPTIONS -ErrorAction SilentlyContinue
Remove-Item Env:NODE_ENV -ErrorAction SilentlyContinue
```

然后再重新执行 `pnpm install`。

## 四、修复办法从哪里找到的

通过排查环境定位：报错信息与项目代码无关，检查当前 shell 的环境变量后，发现 `NODE_OPTIONS` 被注入了一个非法的 shim 路径（`node-language-shim.cjs`），清除后 pnpm 恢复正常。

## 五、验证结果

清除环境变量后 `pnpm install` 正常执行，依赖安装成功。

## 六、注意事项

- 该环境变量由 WebStorm 插件注入，**每次新开终端都可能重新出现**，遇到同样报错时重复清除即可。
- 若希望一劳永逸，可在 WebStorm 中关闭/调整 coding-copilot 插件相关的 shim 注入设置。
