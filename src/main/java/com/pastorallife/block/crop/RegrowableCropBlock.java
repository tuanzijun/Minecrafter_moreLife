package com.pastorallife.block.crop;

import net.minecraft.core.BlockPos;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.ItemLike;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.CropBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.StateDefinition;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.level.block.state.properties.IntegerProperty;
import net.minecraft.world.phys.BlockHitResult;

import java.util.function.Supplier;

/**
 * 可再生作物方块（如韭菜）。
 * 最大生长阶段 = 3，成熟后右键收割会掉落作物并重置为阶段 0，
 * 不需要重新种植。
 */
public class RegrowableCropBlock extends CropBlock {

    public static final int MAX_AGE = 3;
    public static final IntegerProperty AGE = BlockStateProperties.AGE_3;

    private final Supplier<Item> seedSupplier;
    private final Supplier<Item> cropSupplier;

    public RegrowableCropBlock(Properties properties, Supplier<Item> seedSupplier, Supplier<Item> cropSupplier) {
        super(properties);
        this.seedSupplier = seedSupplier;
        this.cropSupplier = cropSupplier;
    }

    @Override
    protected IntegerProperty getAgeProperty() {
        return AGE;
    }

    @Override
    public int getMaxAge() {
        return MAX_AGE;
    }

    @Override
    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {
        builder.add(AGE);
    }

    @Override
    protected ItemLike getBaseSeedId() {
        return seedSupplier.get();
    }

    /**
     * 右键收割机制：成熟时右键掉落 1-3 个作物，并重置生长阶段为 0。
     */
    @Override
    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos,
                                                Player player, BlockHitResult hitResult) {
        int age = state.getValue(AGE);
        if (age >= MAX_AGE) {
            if (!level.isClientSide()) {
                // 掉落 1~3 个作物
                int dropCount = 1 + level.random.nextInt(2);
                for (int i = 0; i < dropCount; i++) {
                    Block.popResource(level, pos, new ItemStack(cropSupplier.get()));
                }
                // 重置为阶段 0（割了再长）
                level.setBlock(pos, state.setValue(AGE, 0), Block.UPDATE_CLIENTS);
                level.playSound(null, pos, SoundEvents.CROP_BREAK, SoundSource.BLOCKS,
                        1.0F, 1.0F);
            }
            return InteractionResult.SUCCESS;
        }
        return InteractionResult.PASS;
    }
}
