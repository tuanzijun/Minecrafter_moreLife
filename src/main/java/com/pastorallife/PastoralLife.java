package com.pastorallife;

import com.pastorallife.block.ModBlocks;
import com.pastorallife.blockentity.ModBlockEntities;
import com.pastorallife.item.ModItems;
import com.pastorallife.itemgroup.ModItemGroups;
import com.pastorallife.menu.ModMenuTypes;
import com.pastorallife.recipe.CookingRecipes;
import com.pastorallife.recipe.CuttingRecipes;
import net.fabricmc.api.ModInitializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class PastoralLife implements ModInitializer {
    public static final String MOD_ID = "pastorallife";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    @Override
    public void onInitialize() {
        // 注册顺序：方块 → 物品 → 方块实体 → 菜单 → 配方 → 物品组
        ModBlocks.initialize();
        ModItems.initialize();
        ModBlockEntities.initialize();
        ModMenuTypes.initialize();
        CuttingRecipes.initialize();
        CookingRecipes.initialize();
        ModItemGroups.initialize();

        LOGGER.info("田园生活模组已加载！Pastoral Life mod initialized!");
    }
}
