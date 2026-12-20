# Minecraft-BE-HUD
基岩版 3D 方块状态显示：红石线、中继器、比较器、漏斗、拉杆、箱子、潜影盒、熔炉、蜂箱、堆肥桶、重生锚、炼药锅、船、矿车等。

# Bedrock Redstone HUD

基岩版 3D 方块状态显示脚本：在方块上方显示红石能量、档位、漏斗锁定、容器容量以及蜂箱、堆肥桶、重生锚、炼药锅等状态。

## 功能

- 红石线能量显示
- 中继器档位与能量
- 比较器模式（比较/减法）与能量
- 漏斗锁定/未锁定
- 拉杆开/关
- 箱子、陷阱箱、木桶、潜影盒、铜箱容量
- 熔炉、高炉、烟熏炉容量
- 发射器、投掷器、漏斗容量
- 蜂巢/蜂箱储蜜量
- 堆肥桶进度
- 重生锚充能
- 炼药锅液体类型与层数
- 运输船、运输矿车、漏斗矿车容量

## 环境要求

- Minecraft Bedrock 1.26.70+
- @minecraft/server 2.12.0
- @minecraft/server-ui 2.0.0

## 安装

1. 下载本仓库
2. 将 `behavior_pack` 文件夹打包为 `.mcpack`，或直接放入 `development_behavior_packs`
3. 在创建世界时启用行为包
4. 进入游戏后靠近目标方块即可看到 3D 状态文字

## 可自定义配置

在 `scripts/main.js` 顶部修改：

```js
const RED_SEARCH_RADIUS = 8;       // 红石扫描半径
const CONTAINER_SEARCH_RADIUS = 10; // 容器扫描半径
const RED_LABEL_SCALE = 0.45;      // 红石文字大小
const CONTAINER_LABEL_SCALE = 0.45; // 容器文字大小
const CONTAINER_LABEL_Y_OFFSET = 1.2; // 容器文字高度
