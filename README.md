<img width="2480" height="1116" alt="1001177099" src="https://github.com/user-attachments/assets/fd61402d-136c-4e75-9c3d-e9e543b6f8ff" />
<img width="2480" height="1116" alt="1001177098" src="https://github.com/user-attachments/assets/bd805dd0-bd99-4bac-85ed-56ef83eef493" />
<img width="2480" height="1116" alt="1001177097" src="https://github.com/user-attachments/assets/24e85043-53a1-48ee-b4a8-0160e5efd6c6" />
<img width="2480" height="1116" alt="1001177095" src="https://github.com/user-attachments/assets/dc0609d6-4c2a-4025-bc2e-ccf80c5f9963" />
<img width="2480" height="1116" alt="1001177094" src="https://github.com/user-attachments/assets/44a75f48-0cb9-41d9-a54e-7b8956502b48" />
<img width="2480" height="1116" alt="1001177071" src="https://github.com/user-attachments/assets/39bc7a80-7076-45b0-9f26-811793b55aa4" />
<img width="2480" height="1116" alt="1001177070" src="https://github.com/user-attachments/assets/9ccd7710-0062-47be-9115-0907b27ed59f" />
<img width="2480" height="1116" alt="1001177010" src="https://github.com/user-attachments/assets/edb33910-1dc0-4aa1-b2e3-ff720fc11761" />

## 功能

- 红石线-能量显示
- 中继器-档位与输出能量
- 比较器-模式与输出能量
- 漏斗-的容量与锁定或未锁定状态
- 拉杆-添加开或关文字显示
- 箱子、陷阱箱、木桶、潜影盒、铜箱容量
- 熔炉、高炉、烟熏炉容量
- 发射器、投掷器容量
- 蜂巢、蜂箱储蜜量
- 堆肥桶进度
- 重生锚充能次数
- 炼药锅液体类型与层数
- 运输船、运输矿车、漏斗矿车容量

## 环境要求

- Minecraft Bedrock 1.26.70+
- @minecraft/server 2.12.0
- @minecraft/server-ui 2.0.0

## 可自定义配置

所有主要配置都在 `scripts/main.js` 顶部：

```js
// 菜单触发物品与名字
const MENU_ITEM = "minecraft:paper";
const MENU_NAMES = ["HUD设置", "HUD設置", "HUDMenu"];

// 扫描半径
const RED_SEARCH_RADIUS = 8;
const CONTAINER_SEARCH_RADIUS = 10;

// 红石文字样式
const RED_LABEL_OFFSET = { x: 0.5, y: 0.5, z: 0.5 };
const RED_LABEL_SCALE = 0.45;
const RED_LABEL_BACKGROUND = { red: 0, green: 0, blue: 0, alpha: 0.5 };
const RED_LABEL_ROTATION = { x: 90, y: 0, z: 0 };

// 容器文字样式
const CONTAINER_LABEL_Y_OFFSET = 1.2;
const CONTAINER_LABEL_SCALE = 0.45;

// 动态属性前缀
const PREFIX = "hud_enable_";

// 开关列表（可改显示名、增删开关）
const TOGGLES = [
    { key: "redstone_wire", label: "红石线" },
    { key: "repeater", label: "中继器" },
    { key: "comparator", label: "比较器" },
    { key: "hopper_lock", label: "漏斗锁定状态" },
    { key: "lever", label: "拉杆" },

    { key: "chest", label: "普通箱子" },
    { key: "trapped_chest", label: "陷阱箱" },
    { key: "barrel", label: "木桶" },
    { key: "shulker_box", label: "潜影盒（全部颜色）" },
    { key: "copper_chest", label: "铜箱（全部氧化 / 涂蜡变种）" },
    { key: "furnace", label: "熔炉" },
    { key: "blast_furnace", label: "高炉" },
    { key: "smoker", label: "烟熏炉" },
    { key: "dispenser", label: "发射器" },
    { key: "dropper", label: "投掷器" },
    { key: "hopper_container", label: "漏斗容量" },
    { key: "composter", label: "堆肥桶" },
    { key: "respawn_anchor", label: "重生锚" },
    { key: "cauldron", label: "炼药锅" },
    { key: "bee_nest", label: "蜂巢" },
    { key: "beehive", label: "蜂箱" },

    { key: "chest_boat", label: "运输船（全部木种）" },
    { key: "chest_minecart", label: "运输矿车" },
    { key: "hopper_minecart", label: "漏斗矿车" }
];

  可调项说明：

· MENU_ITEM / MENU_NAMES：菜单触发物品与名称
· *_SEARCH_RADIUS：扫描半径，越大范围越广但更吃性能
· *_LABEL_*：文字偏移、大小、背景、旋转
· PREFIX：动态属性前缀，避免与其他脚本冲突
· TOGGLES：显示名称、开关条目增删
