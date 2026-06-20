package com.pastorallife.block;

import com.pastorallife.PastoralLife;
import com.pastorallife.block.crop.PastoralCropBlock;
import com.pastorallife.block.crop.RegrowableCropBlock;
import com.pastorallife.block.processing.CuttingBoardBlock;
import com.pastorallife.block.processing.CookingPotBlock;
import com.pastorallife.item.ModItems;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.material.PushReaction;

import java.util.function.Function;

/**
 * 田园生活模组 —— 方块注册中心
 *
 * 第一批作物：白菜、番茄、玉米、生菜、萝卜、韭菜
 */
public class ModBlocks {

    // ========== 作物方块的通用属性 ==========
    private static BlockBehaviour.Properties cropProperties() {
        return BlockBehaviour.Properties.of()
                .noCollision()
                .randomTicks()
                .instabreak()
                .sound(SoundType.CROP)
                .pushReaction(PushReaction.DESTROY);
    }

    // ========== 第一批作物方块 ==========

    /** 白菜 - 基础作物，无特殊机制 */
    public static final Block CABBAGE_CROP = registerCrop(
            "cabbage_crop",
            props -> new PastoralCropBlock(props, () -> ModItems.CABBAGE_SEEDS)
    );

    /** 番茄 - 基础作物（后续版本添加支架机制） */
    public static final Block TOMATO_CROP = registerCrop(
            "tomato_crop",
            props -> new PastoralCropBlock(props, () -> ModItems.TOMATO_SEEDS)
    );

    /** 玉米 - 基础作物（后续版本改为双格高） */
    public static final Block CORN_CROP = registerCrop(
            "corn_crop",
            props -> new PastoralCropBlock(props, () -> ModItems.CORN_SEEDS)
    );

    /** 生菜 - 基础作物，生长极快 */
    public static final Block LETTUCE_CROP = registerCrop(
            "lettuce_crop",
            props -> new PastoralCropBlock(props, () -> ModItems.LETTUCE_SEEDS)
    );

    /** 萝卜 - 基础作物 */
    public static final Block DAIKON_CROP = registerCrop(
            "daikon_crop",
            props -> new PastoralCropBlock(props, () -> ModItems.DAIKON_SEEDS)
    );

    /** 韭菜 - 可再生作物，割了还会长 */
    public static final Block CHINESE_CHIVES_CROP = registerCrop(
            "chinese_chives_crop",
            props -> new RegrowableCropBlock(props, () -> ModItems.CHINESE_CHIVES_SEEDS, () -> ModItems.CHINESE_CHIVES)
    );

    // ========== 加工方块 ==========

    /** 砧板 - 右键放食材，用工具切割 */
    public static final Block CUTTING_BOARD = registerWithItem(
            "cutting_board",
            CuttingBoardBlock::new,
            BlockBehaviour.Properties.of()
                    .strength(1.5f)
                    .sound(SoundType.WOOD)
    );

    /** 烹饪锅 - 投入食材，放在火源上方烹饪 */
    public static final Block COOKING_POT = registerWithItem(
            "cooking_pot",
            CookingPotBlock::new,
            BlockBehaviour.Properties.of()
                    .strength(3.0f)
                    .sound(SoundType.METAL)
                    .requiresCorrectToolForDrops()
    );

    // ========== 注册辅助方法 ==========

    /**
     * 注册作物方块（不注册 BlockItem，种子物品会单独在 ModItems 中注册）
     */
    private static Block registerCrop(String name, Function<BlockBehaviour.Properties, Block> factory) {
        ResourceKey<Block> key = ResourceKey.create(
                Registries.BLOCK,
                Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, name)
        );
        Block block = factory.apply(cropProperties().setId(key));
        return Registry.register(BuiltInRegistries.BLOCK, key, block);
    }

    /**
     * 注册普通方块（带 BlockItem）
     */
    public static Block registerWithItem(String name, Function<BlockBehaviour.Properties, Block> factory,
                                          BlockBehaviour.Properties properties) {
        ResourceKey<Block> blockKey = ResourceKey.create(
                Registries.BLOCK,
                Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, name)
        );
        Block block = factory.apply(properties.setId(blockKey));

        // 注册对应的 BlockItem
        ResourceKey<Item> itemKey = ResourceKey.create(
                Registries.ITEM,
                Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, name)
        );
        BlockItem blockItem = new BlockItem(block, new Item.Properties().setId(itemKey).useBlockDescriptionPrefix());
        Registry.register(BuiltInRegistries.ITEM, itemKey, blockItem);

        return Registry.register(BuiltInRegistries.BLOCK, blockKey, block);
    }

    /**
     * 初始化方法 —— 触发类加载，完成所有静态字段的注册
     */
    public static void initialize() {
        PastoralLife.LOGGER.info("注册方块...");
    }
}
