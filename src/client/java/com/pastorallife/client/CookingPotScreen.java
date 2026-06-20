package com.pastorallife.client;

import com.pastorallife.PastoralLife;
import com.pastorallife.menu.CookingPotMenu;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.inventory.AbstractContainerScreen;
import net.minecraft.client.renderer.RenderPipelines;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.player.Inventory;

/**
 * 料理锅 GUI 屏幕
 *
 * 显示 3 个输入槽、1 个输出槽、烹饪进度条
 */
public class CookingPotScreen extends AbstractContainerScreen<CookingPotMenu> {

    private static final Identifier TEXTURE =
            Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, "textures/gui/cooking_pot.png");

    // 纹理总尺寸
    private static final int TEX_W = 256;
    private static final int TEX_H = 256;

    public CookingPotScreen(CookingPotMenu menu, Inventory playerInv, Component title) {
        super(menu, playerInv, title);
        // GUI 尺寸 176 x 148
        this.imageWidth = 176;
        this.imageHeight = 148;
        // 调整标签位置
        this.titleLabelY = 4;
        this.inventoryLabelY = this.imageHeight - 94;
    }

    @Override
    protected void renderBg(GuiGraphics graphics, float partialTick, int mouseX, int mouseY) {
        // 绘制 GUI 背景纹理
        // blit(RenderPipeline, Identifier, x, y, u0, v0, width, height, texWidth, texHeight)
        graphics.blit(RenderPipelines.GUI_TEXTURED, TEXTURE,
                this.leftPos, this.topPos,
                0f, 0f,
                this.imageWidth, this.imageHeight,
                TEX_W, TEX_H);

        // 绘制烹饪进度箭头（从左到右填充）
        if (menu.isCooking()) {
            float progress = menu.getCookProgress();
            int arrowWidth = (int) (24 * progress);
            if (arrowWidth > 0) {
                // 箭头填充纹理在 (176, 0)，24x17
                graphics.blit(RenderPipelines.GUI_TEXTURED, TEXTURE,
                        this.leftPos + 99, this.topPos + 23,
                        176f, 0f,
                        arrowWidth, 17,
                        TEX_W, TEX_H);
            }
        }

        // 绘制火焰图标（如果正在烹饪）
        if (menu.isCooking()) {
            // 火焰纹理在 (176, 17)，14x14
            graphics.blit(RenderPipelines.GUI_TEXTURED, TEXTURE,
                    this.leftPos + 61, this.topPos + 40,
                    176f, 17f,
                    14, 14,
                    TEX_W, TEX_H);
        }
    }

    @Override
    public void render(GuiGraphics graphics, int mouseX, int mouseY, float partialTick) {
        super.render(graphics, mouseX, mouseY, partialTick);
        this.renderTooltip(graphics, mouseX, mouseY);
    }
}
