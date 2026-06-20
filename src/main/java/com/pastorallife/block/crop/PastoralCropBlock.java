package com.pastorallife.block.crop;

import net.minecraft.world.item.Item;
import net.minecraft.world.level.ItemLike;
import net.minecraft.world.level.block.CropBlock;

import java.util.function.Supplier;

/**
 * 田园生活模组的基础作物方块。
 * 继承自原版 CropBlock（最大生长阶段 = 7），
 * 通过 Supplier 延迟引用种子物品，避免注册顺序问题。
 */
public class PastoralCropBlock extends CropBlock {

    private final Supplier<Item> seedSupplier;

    public PastoralCropBlock(Properties properties, Supplier<Item> seedSupplier) {
        super(properties);
        this.seedSupplier = seedSupplier;
    }

    @Override
    protected ItemLike getBaseSeedId() {
        return seedSupplier.get();
    }
}
