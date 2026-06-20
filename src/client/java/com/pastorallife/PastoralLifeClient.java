package com.pastorallife;

import com.pastorallife.block.ModBlocks;
import com.pastorallife.blockentity.ModBlockEntities;
import com.pastorallife.client.CookingPotScreen;
import com.pastorallife.client.CuttingBoardRenderer;
import com.pastorallife.menu.ModMenuTypes;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.rendering.v1.BlockRenderLayerMap;
import net.minecraft.client.gui.screens.MenuScreens;
import net.minecraft.client.renderer.blockentity.BlockEntityRenderers;
import net.minecraft.client.renderer.chunk.ChunkSectionLayer;

public class PastoralLifeClient implements ClientModInitializer {
    @Override
    public void onInitializeClient() {
        // 作物方块需要设置为 CUTOUT 渲染层，否则纹理的透明部分会显示为黑色
        BlockRenderLayerMap.putBlocks(ChunkSectionLayer.CUTOUT,
                ModBlocks.CABBAGE_CROP,
                ModBlocks.TOMATO_CROP,
                ModBlocks.CORN_CROP,
                ModBlocks.LETTUCE_CROP,
                ModBlocks.DAIKON_CROP,
                ModBlocks.CHINESE_CHIVES_CROP
        );

        // 注册砧板渲染器 —— 在砧板上可视化显示放置的物品
        BlockEntityRenderers.register(ModBlockEntities.CUTTING_BOARD, CuttingBoardRenderer::new);

        // 注册料理锅 GUI 屏幕
        MenuScreens.register(ModMenuTypes.COOKING_POT, CookingPotScreen::new);
    }
}
