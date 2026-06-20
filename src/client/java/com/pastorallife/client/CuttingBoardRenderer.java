package com.pastorallife.client;

import com.pastorallife.blockentity.CuttingBoardBlockEntity;
import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.math.Axis;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.blockentity.BlockEntityRenderer;
import net.minecraft.client.renderer.blockentity.BlockEntityRendererProvider;
import net.minecraft.client.renderer.blockentity.state.BlockEntityRenderState;
import net.minecraft.client.renderer.feature.ModelFeatureRenderer;
import net.minecraft.client.renderer.item.ItemModelResolver;
import net.minecraft.client.renderer.item.ItemStackRenderState;
import net.minecraft.client.renderer.state.CameraRenderState;
import net.minecraft.world.item.ItemDisplayContext;
import net.minecraft.world.phys.Vec3;

/**
 * 砧板渲染器 —— 在砧板上渲染放置的物品
 */
public class CuttingBoardRenderer
        implements BlockEntityRenderer<CuttingBoardBlockEntity, CuttingBoardRenderer.RenderState> {

    private final ItemModelResolver itemModelResolver;

    public CuttingBoardRenderer(BlockEntityRendererProvider.Context context) {
        this.itemModelResolver = context.itemModelResolver();
    }

    @Override
    public RenderState createRenderState() {
        return new RenderState();
    }

    @Override
    public void extractRenderState(CuttingBoardBlockEntity entity, RenderState state,
                                   float partialTick, Vec3 cameraPos,
                                   ModelFeatureRenderer.CrumblingOverlay crumbling) {
        // 填充基础信息（blockPos, lightCoords 等）
        BlockEntityRenderState.extractBase(entity, state, crumbling);

        state.hasItem = entity.hasItem();
        state.itemRenderState.clear();
        if (state.hasItem) {
            itemModelResolver.updateForTopItem(
                    state.itemRenderState,
                    entity.getPlacedItem(),
                    ItemDisplayContext.FIXED,
                    entity.getLevel(),
                    null,
                    0
            );
        }
    }

    @Override
    public void submit(RenderState state, PoseStack poseStack,
                       SubmitNodeCollector collector, CameraRenderState camera) {
        if (!state.hasItem || state.itemRenderState.isEmpty()) return;

        poseStack.pushPose();

        // 放在砧板表面中心：向上偏移 2 像素（砧板高度）+ 一点间距
        poseStack.translate(0.5, 0.15, 0.5);
        // 平放在砧板上
        poseStack.mulPose(Axis.XP.rotationDegrees(90));
        // 缩小一点，适配砧板大小
        poseStack.scale(0.5f, 0.5f, 0.5f);

        state.itemRenderState.submit(poseStack, collector, state.lightCoords, 655360, 0);

        poseStack.popPose();
    }

    // ========== 自定义渲染状态 ==========

    public static class RenderState extends BlockEntityRenderState {
        boolean hasItem;
        final ItemStackRenderState itemRenderState = new ItemStackRenderState();
    }
}
