import { world, system, TextPrimitive, BlockVolume } from "@minecraft/server";

const RED_SEARCH_RADIUS = 8;
const RED_LABEL_OFFSET = { x: 0.5, y: 0.5, z: 0.5 };
const RED_LABEL_SCALE = 0.45;
const RED_LABEL_BACKGROUND = { red: 0, green: 0, blue: 0, alpha: 0.5 };
const RED_LABEL_ROTATION = { x: 90, y: 0, z: 0 };

const CONTAINER_SEARCH_RADIUS = 10;
const CONTAINER_LABEL_Y_OFFSET = 1.2;
const CONTAINER_LABEL_SCALE = 0.45;

const redLabelsByKey = new Map();
let redSeenThisTick = new Set();
let redSeenLastTick = new Set();

function redLocationKey(loc, dimension) {
    return `${dimension.id}:${loc.x},${loc.y},${loc.z}`;
}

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

const containerLabelsByKey = new Map();
let containerSeenThisTick = new Set();
let containerSeenLastTick = new Set();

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

        if (!liquid || fill === 0) {
            return "§a空";
        }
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
        if (honeyLevel >= 5) {
            return "§6蜂蜜: §c已储满 §a(可收集)";
        }
        return `§b蜂蜜: ${honeyLevel}/5`;
    } catch (e) {
        return "";
    }
}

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
            const key = redLocationKey(blockLoc, player.dimension);
            redSeenThisTick.add(key);
            redSeenLastTick.delete(key);

            const block = player.dimension.getBlock(blockLoc);
            if (!block) continue;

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
            if (primitive) {
                const id = block.typeId;
                let text = "";
                let power = 0;

                try { power = block.getRedstonePower() ?? 0; } catch (e) {}

                if (id === "minecraft:redstone_wire") {
                    text = power > 0 ? `§c${power}` : `§7${power}`;
                } else if (id.includes("repeater")) {
                    let delay = 0;
                    try { delay = block.permutation.getState("repeater_delay") ?? 0; } catch (e) {}
                    text = `§b${delay + 1}档 §e${power}`;
                } else if (id.includes("comparator")) {
                    let isSubtract = false;
                    try { isSubtract = block.permutation.getState("output_subtract_bit") === true; } catch (e) {}
                    const mode = isSubtract ? "§c减" : "§a比";
                    text = `${mode} §e${power}`;
                } else if (id === "minecraft:hopper") {
                    text = getHopperLockText(block);
                } else if (id === "minecraft:lever") {
                    text = getLeverText(block);
                }

                primitive.setText(text);
            }
        }
    } catch (e) {}
}

function getContainerText(block, container) {
    const id = block.typeId;

    if (id === "minecraft:composter") {
        return getComposterText(block);
    }
    if (id === "minecraft:respawn_anchor") {
        return getRespawnAnchorText(block);
    }
    if (id === "minecraft:cauldron") {
        return getCauldronText(block);
    }
    if (id === "minecraft:bee_nest" || id === "minecraft:beehive") {
        return getBeehiveText(block);
    }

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

            const key = `${dimension.id}:${blockLoc.x},${blockLoc.y},${blockLoc.z}`;
            containerSeenThisTick.add(key);
            containerSeenLastTick.delete(key);

            let text = "";
            const id = block.typeId;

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
            if (primitive) {
                primitive.setText(text);
            }
        }
    } catch (e) {}
}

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

let loopCounter = 0;

system.runInterval(() => {
    loopCounter++;

    for (const player of world.getAllPlayers()) {
        if (loopCounter % 2 === 0) {
            processPlayerRedstoneScan(player);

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

        if (loopCounter % 5 === 0) {
            processPlayerContainerBlockScan(player);
            processPlayerContainerEntityScan(player);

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
    }
}, 1);