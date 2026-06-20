package com.pastorallife.itemgroup;

import com.pastorallife.PastoralLife;
import com.pastorallife.block.ModBlocks;
import com.pastorallife.item.ModItems;
import net.fabricmc.fabric.api.itemgroup.v1.FabricItemGroup;
import net.fabricmc.fabric.api.itemgroup.v1.ItemGroupEvents;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.ItemStack;

/**
 * 田园生活模组 —— 创造模式物品栏
 *
 * 包含两个分组：
 * - 田园种子与作物
 * - 田园料理与饮品
 */
public class ModItemGroups {

    // 分组1：种子与作物
    public static final ResourceKey<CreativeModeTab> CROPS_GROUP = ResourceKey.create(
            Registries.CREATIVE_MODE_TAB,
            Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, "crops")
    );

    // 分组2：料理与饮品
    public static final ResourceKey<CreativeModeTab> FOOD_GROUP = ResourceKey.create(
            Registries.CREATIVE_MODE_TAB,
            Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, "food")
    );

    public static void initialize() {
        // 注册"种子与作物"分组
        Registry.register(BuiltInRegistries.CREATIVE_MODE_TAB, CROPS_GROUP,
                FabricItemGroup.builder()
                        .icon(() -> new ItemStack(ModItems.CABBAGE_SEEDS))
                        .title(Component.translatable("itemGroup.pastorallife.crops"))
                        .build()
        );

        // 注册"料理与饮品"分组
        Registry.register(BuiltInRegistries.CREATIVE_MODE_TAB, FOOD_GROUP,
                FabricItemGroup.builder()
                        .icon(() -> new ItemStack(ModItems.VEGETABLE_SALAD))
                        .title(Component.translatable("itemGroup.pastorallife.food"))
                        .build()
        );

        // 向分组中添加物品
        ItemGroupEvents.modifyEntriesEvent(CROPS_GROUP).register(content -> {
            // 种子
            content.accept(ModItems.CABBAGE_SEEDS);
            content.accept(ModItems.TOMATO_SEEDS);
            content.accept(ModItems.CORN_SEEDS);
            content.accept(ModItems.LETTUCE_SEEDS);
            content.accept(ModItems.DAIKON_SEEDS);
            content.accept(ModItems.CHINESE_CHIVES_SEEDS);
            // 收获物
            content.accept(ModItems.CABBAGE);
            content.accept(ModItems.TOMATO);
            content.accept(ModItems.CORN);
            content.accept(ModItems.LETTUCE);
            content.accept(ModItems.DAIKON);
            content.accept(ModItems.CHINESE_CHIVES);
            // 加工食材
            content.accept(ModItems.SHREDDED_CABBAGE);
            content.accept(ModItems.DICED_TOMATO);
            content.accept(ModItems.CORN_KERNELS);
            content.accept(ModItems.SHREDDED_LETTUCE);
            content.accept(ModItems.DAIKON_STRIPS);
            content.accept(ModItems.CHOPPED_CHIVES);
            // 加工方块
            content.accept(ModBlocks.CUTTING_BOARD);
            content.accept(ModBlocks.COOKING_POT);
            // 工具
            content.accept(ModItems.KITCHEN_KNIFE);
        });

        ItemGroupEvents.modifyEntriesEvent(FOOD_GROUP).register(content -> {
            content.accept(ModItems.GRILLED_CORN);
            content.accept(ModItems.VEGETABLE_SALAD);
            content.accept(ModItems.PICKLED_DAIKON);
            content.accept(ModItems.CHIVE_EGGS);
            content.accept(ModItems.POPCORN);
        });

        PastoralLife.LOGGER.info("注册物品组...");
    }
}
