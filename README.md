<img width="2480" height="1116" alt="1001177099" src="https://github.com/user-attachments/assets/fd61402d-136c-4e75-9c3d-e9e543b6f8ff" />
<img width="2480" height="1116" alt="1001177098" src="https://github.com/user-attachments/assets/bd805dd0-bd99-4bac-85ed-56ef83eef493" />
<img width="2480" height="1116" alt="1001177097" src="https://github.com/user-attachments/assets/24e85043-53a1-48ee-b4a8-0160e5efd6c6" />
<img width="2480" height="1116" alt="1001177095" src="https://github.com/user-attachments/assets/dc0609d6-4c2a-4025-bc2e-ccf80c5f9963" />
<img width="2480" height="1116" alt="1001177094" src="https://github.com/user-attachments/assets/44a75f48-0cb9-41d9-a54e-7b8956502b48" />
<img width="2480" height="1116" alt="1001177071" src="https://github.com/user-attachments/assets/39bc7a80-7076-45b0-9f26-811793b55aa4" />
<img width="2480" height="1116" alt="1001177070" src="https://github.com/user-attachments/assets/9ccd7710-0062-47be-9115-0907b27ed59f" />
<img width="2480" height="1116" alt="1001177010" src="https://github.com/user-attachments/assets/edb33910-1dc0-4aa1-b2e3-ff720fc11761" />
# Minecraft-BE-HUD
基岩版 3D 方块状态显示：红石线、中继器、比较器、漏斗、拉杆、箱子、潜影盒、熔炉、蜂箱、堆肥桶、重生锚、炼药锅、船、矿车等。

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

## 可自定义配置

在 `scripts/main.js` 顶部修改：

```js
const RED_SEARCH_RADIUS = 8;       // 红石扫描半径
const CONTAINER_SEARCH_RADIUS = 10; // 容器扫描半径
const RED_LABEL_SCALE = 0.45;      // 红石文字大小
const CONTAINER_LABEL_SCALE = 0.45; // 容器文字大小
const CONTAINER_LABEL_Y_OFFSET = 1.2; // 容器文字高度
