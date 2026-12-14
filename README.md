# vue-big-screen-plugin 数据大屏

基于 **Vue 3 + TypeScript + DataV + ECharts** 的数据可视化大屏项目，以 `.vue` 和 `.tsx` 文件编写界面，按 1920×1080 比例设计，支持任意尺寸同比例自适应缩放，图表数据支持动态刷新渲染。

## 技术栈

| 分类 | 技术 | 说明 |
| --- | --- | --- |
| 框架 | Vue 3（Composition API + JSX/TSX） | `defineComponent` + `setup` 写法 |
| 语言 | TypeScript | 版本 ^5.4.5 |
| 大屏组件库 | @jiaminghi/data-view 2.10.0 | 边框、装饰、滚动列表、数字翻牌等 |
| 图表 | ECharts 6.1.0 | 通过自定义组件统一封装 |
| 构建 | @vue/cli-service 5（webpack 5） | 包管理器使用 pnpm |
| 路由 | vue-router 4（hash 模式） | 仅一条 `/` 路由 |
| 状态 | vuex 4 | 已引入但暂未使用（store 为空） |

## 项目特性

- 采用 CSS3 `scale` 缩放适配方案（非 rem），1920×1080 基准，支持任意比例屏幕填充、居中留白。
- ECharts 图表统一封装为全局组件 `<echart>`，`options` 与手动 `initChart` 两种方式渲染。
- 所有图表数据均为**前端本地生成**（硬编码 + 随机模拟），无后端接口依赖。
- 多个模块支持定时动态刷新（`setInterval` + `Math.random` 模拟）。

## 目录结构

```
src/
├── main.ts                 # 入口：注册 Echart 组件、DataV、store、router、全局样式
├── App.vue                 # 根组件，仅挂载 <router-view>
├── router/index.ts         # hash 路由，'/' → views/index
├── store/index.ts          # vuex（当前为空，未使用）
├── constant/               # 静态配置：标题、副标题、模块信息、星期
├── utils/
│   ├── index.ts            # formatTime 时间格式化
│   └── useDraw.ts          # 屏幕适配（scale 缩放，1920×1080 基准）
├── common/echart/
│   ├── map/fujian.js       # 福建地图 GeoJSON（echarts.registerMap 注册）
│   └── style/theme.js      # ECharts 全局主题配色
├── components/
│   ├── echartCanvas/index.tsx  # ECharts 封装组件（全局注册为 <echart>）
│   └── componentInstall.ts     # 全局组件注册入口
└── views/
    ├── index/index.vue     # 主结构：标题、时间、组合所有区域模块
    ├── centerLeft1/        # 任务通过率（饼图 + 4 个数字指标）
    ├── centerLeft2/        # 地图数据（福建地图）
    ├── center/             # 任务通过率环形图 + 年度达标榜 + 水球
    ├── centerRight1/       # 产品销售渠道分析（胶囊图 + 雷达图）
    ├── centerRight2/       # 任务完成排行榜（滚动表格）
    ├── bottomLeft/         # 数据统计图（贯通率柱状 + 折线）
    └── bottomRight/        # 工单/满意度统计图（雷达 + 折线，随机模拟）
```

## 快速开始

### 环境要求

- Node.js 20+
- pnpm（项目使用 pnpm 管理依赖）

### 安装依赖

```powershell
pnpm install
```

> **注意**：若报错 `--file parameter is required`，说明本机 `NODE_OPTIONS` 被 WebStorm 的 coding-copilot 插件注入了 shim。请先执行：
> ```powershell
> Remove-Item Env:NODE_OPTIONS -ErrorAction SilentlyContinue
> Remove-Item Env:NODE_ENV -ErrorAction SilentlyContinue
> ```

### 启动开发服务器

```powershell
npm run serve
```

启动后浏览器打开 `http://localhost:8080/`，建议按 F11 全屏查看。

### 生产构建

```powershell
npm run build
```

产物输出到 `dist/`。

## 核心代码逻辑

### 1. 屏幕适配（`utils/useDraw.ts`）

放弃 rem 方案，改用 CSS3 `scale` 缩放：

- 基准尺寸 `1920 × 1080`（`baseWidth` / `baseHeight`），基准宽高比约 `1.77778`。
- 监听 `window.resize`，比较当前窗口宽高比与基准比例，计算 `scale(width, height)` 并施加到最外层容器 `transform: scale(...) translate(-50%, -50%)`。
- 同比例屏幕 100% 填充；非同比例则按比例居中缩放，不足部分留白。
- 通过 `ref` 指向 `views/index` 的最外层容器，防抖 200ms 重算。

### 2. ECharts 封装（`components/echartCanvas/index.tsx`）

- 全局注册为 `<echart>` 组件，props 支持 `id`、`className`、`width`、`height`、`options`。
- `onMounted` 时 `echarts.init` 并注册自定义主题 `myTheme`（来自 `common/echart/style/theme.js`）。
- 对外暴露 `initChart(data, clearCaching)`，动态修改数据时可手动触发更新。

### 3. 数据流与数据来源

每个图表模块采用「**容器 → 数据准备 → 渲染**」三层结构：

```
index.vue          # 容器：标题、边框、布局
└── chart/index.tsx # 数据准备：定义 reactive(cdata)，可定时更新
    └── chart/draw.tsx # 渲染：watch(cdata) → 组装 ECharts options → initChart
```

数据通过 `props.cdata` 从 `index.tsx` 传入 `draw.tsx`，`draw.tsx` 内 `watch` 监听并重新渲染。

**重要：本项目无后端接口，所有数据均为前端本地生成。**

| 模块 | 数据来源 |
| --- | --- |
| centerLeft1 饼图 | 硬编码 `seriesData`，每 1 秒 `value + 10` 自增 |
| centerLeft1 数字指标 | 硬编码 `dataArr`，每 2 秒自增 |
| centerLeft2 地图 | 硬编码福建各市 `value`；底图来自本地 `fujian.js` |
| center 排名/水球/环形 | 硬编码 `ranking`/`water`/`rate` |
| centerRight1 胶囊图 | 硬编码 `config.data` |
| centerRight1 雷达图 | 硬编码 `dataBJ`/`dataGZ`/`dataSH` |
| centerRight2 排行榜 | 硬编码 `config.data` |
| bottomLeft 柱状图 | 硬编码 `category`/`barData`/`lineData` |
| bottomRight 雷达图 | `Math.random()` 随机生成，每 6 秒刷新 |

### 4. 动态刷新

- `bottomRight/chart/index.tsx`：`setInterval` 每 6 秒重新生成随机数据。
- `centerLeft1/chart/index.tsx`：`setInterval` 每 1 秒数值自增。
- `views/index/index.vue`：`setInterval` 每 1 秒刷新顶部时间。

## 各模块功能对照

| 区域 | 目录 | 功能 | 图表类型 |
| --- | --- | --- | --- |
| 中左 1 | `centerLeft1` | 任务通过率 | 饼图 + 数字翻牌 |
| 中左 2 | `centerLeft2` | 地图数据 | 福建地图 + 涟漪散点 |
| 中 | `center` | 任务通过率/达标率、年度达标榜 | 环形图 + 滚动排名 + 水球 |
| 中右 1 | `centerRight1` | 产品销售渠道分析 | 胶囊图 + 雷达图 |
| 中右 2 | `centerRight2` | 任务完成排行榜 | 滚动表格 |
| 左下 | `bottomLeft` | 数据统计图（贯通率） | 柱状 + 折线 |
| 右下 | `bottomRight` | 工单修复及满意度统计 | 雷达 + 折线 |

## 已知问题与修复

项目初始化后遇到的第一个问题（DataV 与 Vue 3 兼容性）及修复过程，详见 [`docs/问题修复记录.md`](docs/问题修复记录.md)。
