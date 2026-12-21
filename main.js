// ============================================================================
// 红石 + 容器 状态 3D 显示（按独立/归类开关控制，默认全关）
// 触发：使用名为 HUD设置 / HUD設置 / HUDMenu 的纸
// ============================================================================

import { world, system, TextPrimitive, BlockVolume } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";

// ============================================================================
// ⚙️ 配置区
// ============================================================================
const MENU_ITEM = "minecraft:paper";
const MENU_NAMES = ["HUD设置", "HUD設置", "HUDMenu"];

const RED_SEARCH_RADIUS = 8;
const RED_LABEL_OFFSET = { x: 0.5, y: 0.5, z: 0.5 };
const RED_LABEL_SCALE = 0.45;
const RED_LABEL_BACKGROUND = { red: 0, green: 0, blue: 0, alpha: 0.5 };
const RED_LABEL_ROTATION = { x: 90, y: 0, z: 0 };

const CONTAINER_SEARCH_RADIUS = 10;
const CONTAINER_LABEL_Y_OFFSET = 1.2;
const CONTAINER_LABEL_SCALE = 0.45;

const PREFIX = "hud_enable_";
const openingMenu = new Set();

// ============================================================================
// 开关列表
// ============================================================================
const TOGGLES = [
    // 红石类
    { key: "redstone_wire", label: "红石线" },
    { key: "repeater", label: "中继器" },
    { key: "comparator", label: "比较器" },
    { key: "hopper_lock", label: "漏斗状态" },
    { key: "lever", label: "拉杆" },

    // 容器类
    { key: "chest", label: "箱子" },
    { key: "trapped_chest", label: "陷阱箱" },
    { key: "barrel", label: "木桶" },
    { key: "shulker_box", label: "潜影盒" },
    { key: "copper_chest", label: "铜箱" },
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

    // 实体容器
    { key: "chest_boat", label: "运输船" },
    { key: "chest_minecart", label: "运输矿车" },
    { key: "hopper_minecart", label: "漏斗矿车" }
];

// 默认全部关闭
function getEnabled(key) {
    try {
        return world.getDynamicProperty(PREFIX + key) === true;
    } catch (e) {
        return false;
    }
}

function setEnabled(key, value) {
    try {
        world.setDynamicProperty(PREFIX + key, value === true);
    } catch (e) {}
}

// ============================================================================
// 状态容器
// ============================================================================
const redLabelsByKey = new Map();
let redSeenThisTick = new Set();
let redSeenLastTick = new Set();

const containerLabelsByKey = new Map();
let containerSeenThisTick = new Set();
let containerSeenLastTick = new Set();

function redLocationKey(loc, dimension) {
    return `${dimension.id}:${loc.x},${loc.y},${loc.z}`;
}

// ============================================================================
// 方块配置
// ============================================================================
const CONTAINER_BLOCKS = [
    "minecraft:chest", "minecraft:trapped_chest", "minecraft:barrel",
    "minecraft:undyed_shulker_box", "minecraft:shulker_box",
    "minecraft:white_shulker_box", "minecraft:orange_shulker_box", "minecraft:magenta_shulker_box",
    "minecraft:light_blue_shulker_box", "minecraft:yellow_shulker_box", "minecraft:lime_shulker_box",
    "minecraft:pink_shulker_box", "minecraft:gray_shulker_box", "minecraft:light_gray_shulker_box",
    "minecraft:cyan_shulker_box", "minecraft:purple_shulker_box", "minecraft:blue_shulker_box",
    "minecraft:brown_shulker_box", "minecraft:green_shulker_box", "minecraft:red_shulker_box",
    "minecraft:black_shulker_box",
    "minecraft:copper_chest", "minecraft:exposed_copper_chest", "minecraft:weathered_copper_chest", "minecraft:oxidized_copper_chest",
    "minecraft:waxed_copper_chest", "minecraft:waxed_exposed_copper_chest", "minecraft:waxed_weathered_copper_chest", "minecraft:waxed_oxidized_copper_chest",
    "minecraft:furnace", "minecraft:lit_furnace", "minecraft:blast_furnace", "minecraft:lit_blast_furnace",
    "minecraft:smoker", "minecraft:lit_smoker",
    "minecraft:dispenser", "minecraft:dropper", "minecraft:hopper",
    "minecraft:composter", "minecraft:respawn_anchor", "minecraft:cauldron",
    "minecraft:bee_nest", "minecraft:beehive"
];

const CONTAINER_ENTITIES = [
    "minecraft:chest_boat", "minecraft:oak_chest_boat", "minecraft:spruce_chest_boat",
    "minecraft:birch_chest_boat", "minecraft:jungle_chest_boat", "minecraft:acacia_chest_boat",
    "minecraft:dark_oak_chest_boat", "minecraft:mangrove_chest_boat", "minecraft:cherry_chest_boat",
    "minecraft:pale_oak_chest_boat", "minecraft:bamboo_chest_raft",
    "minecraft:chest_minecart", "minecraft:hopper_minecart"
];

// ============================================================================
// 状态解析
// ============================================================================
function getHopperLockText(block) {
    try {
        const perm = block.permutation;
        let isLocked = false;
        try {
            const toggleBit = perm.getState("toggle_bit");
            if (toggleBit === false) isLocked = true;
            else if (toggleBit === true) isLocked = false;
        } catch (e) {}
        return isLocked ? "§a未锁定" : "§c锁定";
    } catch (e) {
        return "";
    }
}

function getLeverText(block) {
    try {
        const perm = block.permutation;
        let isOpen = false;
        try {
            isOpen = perm.getState("open_bit") === true;
        } catch (e) {}
        return isOpen ? "§a开" : "§c关";
    } catch (e) {
        return "";
    }
}

function getComposterText(block) {
    try {
        const level = block.permutation.getState("composter_fill_level") ?? 0;
        if (level >= 8) return "§a可收集骨粉";
        return `§e堆肥: ${level}/8`;
    } catch (e) {
        return "";
    }
}

function getRespawnAnchorText(block) {
    try {
        const charge = block.permutation.getState("respawn_anchor_charge") ?? 0;
        return `§a充能: ${charge}/4`;
    } catch (e) {
        return "";
    }
}

function getCauldronText(block) {
    try {
        const perm = block.permutation;
        const liquid = perm.getState("cauldron_liquid");
        const fill = perm.getState("fill_level") ?? 0;

        if (!liquid || fill === 0) return "§a空";
        if (liquid === "water") return `§c水 ${fill}/6`;
        if (liquid === "lava") return `§b熔岩 ${fill}/6`;
        if (liquid === "powder_snow") return `§e细雪 ${fill}/6`;
        return `§5液体: ${liquid} ${fill}/6`;
    } catch (e) {
        return "";
    }
}

function getBeehiveText(block) {
    try {
        const perm = block.permutation;
        let honeyLevel = 0;
        try {
            honeyLevel = perm.getState("honey_level") ?? 0;
        } catch (e) {}

        if (honeyLevel >= 5) return "§6蜂蜜: §c已储满 §a(可收集)";
        return `§b蜂蜜: ${honeyLevel}/5`;
    } catch (e) {
        return "";
    }
}

// ============================================================================
// 方块 ID 映射到类别开关
// ============================================================================
function getBlockToggleKey(id) {
    if (id === "minecraft:chest") return "chest";
    if (id === "minecraft:trapped_chest") return "trapped_chest";
    if (id === "minecraft:barrel") return "barrel";
    if (id.includes("shulker_box")) return "shulker_box";
    if (id.includes("copper_chest")) return "copper_chest";

    // 熔炉类：燃烧状态归到同类
    if (id === "minecraft:furnace" || id === "minecraft:lit_furnace") return "furnace";
    if (id === "minecraft:blast_furnace" || id === "minecraft:lit_blast_furnace") return "blast_furnace";
    if (id === "minecraft:smoker" || id === "minecraft:lit_smoker") return "smoker";

    if (id === "minecraft:dispenser") return "dispenser";
    if (id === "minecraft:dropper") return "dropper";
    if (id === "minecraft:hopper") return "hopper_container";
    if (id === "minecraft:composter") return "composter";
    if (id === "minecraft:respawn_anchor") return "respawn_anchor";
    if (id === "minecraft:cauldron") return "cauldron";
    if (id === "minecraft:bee_nest") return "bee_nest";
    if (id === "minecraft:beehive") return "beehive";
    return null;
}

// ============================================================================
// 红石扫描
// ============================================================================
function processPlayerRedstoneScan(player) {
    try {
        const { x, y, z } = player.getHeadLocation();
        const searchVolume = new BlockVolume(
            { x: x - RED_SEARCH_RADIUS, y: y - RED_SEARCH_RADIUS, z: z - RED_SEARCH_RADIUS },
            { x: x + RED_SEARCH_RADIUS, y: y + RED_SEARCH_RADIUS, z: z + RED_SEARCH_RADIUS }
        );

        const blockIterator = player.dimension.getBlocks(
            searchVolume,
            {
                includeTypes: [
                    "minecraft:redstone_wire",
                    "minecraft:unpowered_repeater", "minecraft:powered_repeater",
                    "minecraft:unpowered_comparator", "minecraft:powered_comparator",
                    "minecraft:hopper",
                    "minecraft:lever"
                ]
            }
        ).getBlockLocationIterator();

        for (const blockLoc of blockIterator) {
            const block = player.dimension.getBlock(blockLoc);
            if (!block) continue;

            const id = block.typeId;
            let text = "";
            let power = 0;
            try { power = block.getRedstonePower() ?? 0; } catch (e) {}

            if (id === "minecraft:redstone_wire") {
                if (!getEnabled("redstone_wire")) continue;
                text = power > 0 ? `§c${power}` : `§7${power}`;
            } else if (id.includes("repeater")) {
                if (!getEnabled("repeater")) continue;
                let delay = 0;
                try { delay = block.permutation.getState("repeater_delay") ?? 0; } catch (e) {}
                text = `§b${delay + 1}档 §e${power}`;
            } else if (id.includes("comparator")) {
                if (!getEnabled("comparator")) continue;
                let isSubtract = false;
                try { isSubtract = block.permutation.getState("output_subtract_bit") === true; } catch (e) {}
                const mode = isSubtract ? "§c减" : "§a比";
                text = `${mode} §e${power}`;
            } else if (id === "minecraft:hopper") {
                if (!getEnabled("hopper_lock")) continue;
                text = getHopperLockText(block);
            } else if (id === "minecraft:lever") {
                if (!getEnabled("lever")) continue;
                text = getLeverText(block);
            }

            if (!text) continue;

            const key = redLocationKey(blockLoc, player.dimension);
            redSeenThisTick.add(key);
            redSeenLastTick.delete(key);

            if (!redLabelsByKey.has(key)) {
                const primitive = new TextPrimitive(
                    {
                        x: blockLoc.x + RED_LABEL_OFFSET.x,
                        y: blockLoc.y + RED_LABEL_OFFSET.y,
                        z: blockLoc.z + RED_LABEL_OFFSET.z,
                        dimension: block.dimension
                    },
                    ""
                );
                primitive.scale = RED_LABEL_SCALE;
                primitive.color = { red: 1, green: 1, blue: 1, alpha: 1 };
                primitive.backgroundColorOverride = RED_LABEL_BACKGROUND;
                primitive.rotation = RED_LABEL_ROTATION;
                primitive.depthTest = false;
                world.primitiveShapesManager.addText(primitive);
                redLabelsByKey.set(key, primitive);
            }

            const primitive = redLabelsByKey.get(key);
            if (primitive) primitive.setText(text);
        }
    } catch (e) {}
}

// ============================================================================
// 容器文字
// ============================================================================
function getContainerText(block, container) {
    const id = block.typeId;

    if (id === "minecraft:composter") return getComposterText(block);
    if (id === "minecraft:respawn_anchor") return getRespawnAnchorText(block);
    if (id === "minecraft:cauldron") return getCauldronText(block);
    if (id === "minecraft:bee_nest" || id === "minecraft:beehive") return getBeehiveText(block);

    const totalSlots = container.size;
    let usedSlots = 0;
    let totalItems = 0;

    for (let i = 0; i < totalSlots; i++) {
        const item = container.getItem(i);
        if (item) {
            usedSlots++;
            totalItems += item.amount;
        }
    }

    const fillPercentage = usedSlots / totalSlots;
    let colorCode = "§a";
    if (fillPercentage >= 0.99) colorCode = "§c";
    else if (fillPercentage >= 0.6) colorCode = "§e";

    return `${colorCode}${usedSlots}/${totalSlots} §7(${totalItems})`;
}

// ============================================================================
// 容器方块扫描
// ============================================================================
function processPlayerContainerBlockScan(player) {
    try {
        const { x, y, z } = player.getHeadLocation();
        const dimension = player.dimension;

        const searchVolume = new BlockVolume(
            { x: x - CONTAINER_SEARCH_RADIUS, y: y - CONTAINER_SEARCH_RADIUS, z: z - CONTAINER_SEARCH_RADIUS },
            { x: x + CONTAINER_SEARCH_RADIUS, y: y + CONTAINER_SEARCH_RADIUS, z: z + CONTAINER_SEARCH_RADIUS }
        );

        const blockIterator = dimension.getBlocks(
            searchVolume,
            { includeTypes: CONTAINER_BLOCKS }
        ).getBlockLocationIterator();

        for (const blockLoc of blockIterator) {
            const block = dimension.getBlock(blockLoc);
            if (!block) continue;

            const id = block.typeId;
            const toggleKey = getBlockToggleKey(id);
            if (!toggleKey || !getEnabled(toggleKey)) continue;

            let text = "";
            if (
                id === "minecraft:composter" ||
                id === "minecraft:respawn_anchor" ||
                id === "minecraft:cauldron" ||
                id === "minecraft:bee_nest" ||
                id === "minecraft:beehive"
            ) {
                text = getContainerText(block, null);
            } else {
                const invComp = block.getComponent("minecraft:inventory");
                if (!invComp || !invComp.container) continue;
                text = getContainerText(block, invComp.container);
            }

            if (!text) continue;

            const key = `${dimension.id}:${blockLoc.x},${blockLoc.y},${blockLoc.z}`;
            containerSeenThisTick.add(key);
            containerSeenLastTick.delete(key);

            if (!containerLabelsByKey.has(key)) {
                const primitive = new TextPrimitive(
                    { x: blockLoc.x + 0.5, y: blockLoc.y + CONTAINER_LABEL_Y_OFFSET, z: blockLoc.z + 0.5, dimension: dimension },
                    ""
                );
                primitive.scale = CONTAINER_LABEL_SCALE;
                primitive.backgroundColorOverride = { red: 0, green: 0, blue: 0, alpha: 0 };
                primitive.rotation = { x: 0, y: 0, z: 0 };
                primitive.depthTest = false;
                world.primitiveShapesManager.addText(primitive);
                containerLabelsByKey.set(key, primitive);
            }

            const primitive = containerLabelsByKey.get(key);
            if (primitive) primitive.setText(text);
        }
    } catch (e) {}
}

// ============================================================================
// 实体容器扫描
// ============================================================================
function processPlayerContainerEntityScan(player) {
    try {
        const dimension = player.dimension;
        const loc = player.location;

        const entities = dimension.getEntities({
            location: loc,
            maxDistance: CONTAINER_SEARCH_RADIUS
        });

        for (const entity of entities) {
            const typeId = entity.typeId;
            if (!CONTAINER_ENTITIES.includes(typeId)) continue;

            let toggleKey = null;
            if (typeId === "minecraft:chest_minecart") toggleKey = "chest_minecart";
            else if (typeId === "minecraft:hopper_minecart") toggleKey = "hopper_minecart";
            else toggleKey = "chest_boat";

            if (!getEnabled(toggleKey)) continue;

            const key = entity.id;
            containerSeenThisTick.add(key);
            containerSeenLastTick.delete(key);

            const invComp = entity.getComponent("minecraft:inventory");
            if (!invComp || !invComp.container) continue;

            const text = getContainerText(entity, invComp.container);
            const entityLoc = entity.location;

            if (!containerLabelsByKey.has(key)) {
                const primitive = new TextPrimitive(
                    { x: entityLoc.x, y: entityLoc.y + CONTAINER_LABEL_Y_OFFSET, z: entityLoc.z, dimension: dimension },
                    ""
                );
                primitive.scale = CONTAINER_LABEL_SCALE;
                primitive.backgroundColorOverride = { red: 0, green: 0, blue: 0, alpha: 0.5 };
                primitive.rotation = { x: 0, y: 0, z: 0 };
                primitive.depthTest = false;
                world.primitiveShapesManager.addText(primitive);
                containerLabelsByKey.set(key, primitive);
            }

            const primitive = containerLabelsByKey.get(key);
            if (primitive) {
                primitive.setText(text);
                primitive.setLocation({
                    x: entityLoc.x,
                    y: entityLoc.y + CONTAINER_LABEL_Y_OFFSET,
                    z: entityLoc.z,
                    dimension: dimension
                });
            }
        }
    } catch (e) {}
}

// ============================================================================
// 清理
// ============================================================================
function cleanupRedLabels() {
    redSeenLastTick.forEach((key) => {
        const primitive = redLabelsByKey.get(key);
        if (primitive) {
            try { world.primitiveShapesManager.removeText(primitive); } catch (e) {}
            redLabelsByKey.delete(key);
        }
    });
    redSeenLastTick = redSeenThisTick;
    redSeenThisTick = new Set();
}

function cleanupContainerLabels() {
    containerSeenLastTick.forEach((key) => {
        const primitive = containerLabelsByKey.get(key);
        if (primitive) {
            try { world.primitiveShapesManager.removeText(primitive); } catch (e) {}
            containerLabelsByKey.delete(key);
        }
    });
    containerSeenLastTick = containerSeenThisTick;
    containerSeenThisTick = new Set();
}

// ============================================================================
// 菜单
// ============================================================================
function openHudMenu(player) {
    const form = new ModalFormData().title("§l§b状态显示设置");

    for (const t of TOGGLES) {
        form.toggle(t.label, { defaultValue: getEnabled(t.key) });
    }

    system.run(() => {
        form.show(player).then(res => {
            if (res.canceled) return;

            res.formValues.forEach((val, i) => {
                setEnabled(TOGGLES[i].key, val === true);
            });

            player.playSound("note.pling", { pitch: 0.5, volume: 0.3 });
            player.sendMessage("§7[系统] 状态显示设置已更新。");
        });
    });
}

// ============================================================================
// 命名纸张触发
// ============================================================================
world.beforeEvents.itemUse.subscribe((event) => {
    try {
        const player = event.source;
        const item = event.itemStack;
        if (!player || !item) return;
        if (item.typeId !== MENU_ITEM) return;
        if (!MENU_NAMES.includes(item.nameTag)) return;

        event.cancel = true;

        if (openingMenu.has(player.id)) return;
        openingMenu.add(player.id);
        system.runTimeout(() => openingMenu.delete(player.id), 10);

        system.run(() => {
            if (player.isValid) openHudMenu(player);
        });
    } catch (e) {}
});

// ============================================================================
// 主循环
// ============================================================================
let loopCounter = 0;

system.runInterval(() => {
    loopCounter++;

    for (const player of world.getAllPlayers()) {
        if (loopCounter % 2 === 0) {
            processPlayerRedstoneScan(player);
            cleanupRedLabels();
        }

        if (loopCounter % 5 === 0) {
            processPlayerContainerBlockScan(player);
            processPlayerContainerEntityScan(player);
            cleanupContainerLabels();
        }
    }
}, 1);