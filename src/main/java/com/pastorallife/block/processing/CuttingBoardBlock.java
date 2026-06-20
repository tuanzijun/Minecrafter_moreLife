package com.pastorallife.block.processing;

import com.pastorallife.blockentity.CuttingBoardBlockEntity;
import com.pastorallife.recipe.CuttingRecipes;
import com.mojang.serialization.MapCodec;
import net.minecraft.core.BlockPos;
import net.minecraft.core.component.DataComponents;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.BaseEntityBlock;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.RenderShape;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.VoxelShape;

/**
 * 砧板方块
 *
 * 交互方式：
 * - 手持食材右键 → 放置在砧板上
 * - 手持工具（斧/剑等）右键 → 切割食材，掉落加工产物
 * - 空手右键 → 取回砧板上的食材
 */
public class CuttingBoardBlock extends BaseEntityBlock {

    public static final MapCodec<CuttingBoardBlock> CODEC = simpleCodec(CuttingBoardBlock::new);

    // 扁平的砧板形状：宽近满格，高仅 2 像素
    private static final VoxelShape SHAPE = Block.box(1, 0, 1, 15, 2, 15);

    public CuttingBoardBlock(Properties properties) {
        super(properties);
    }

    @Override
    protected MapCodec<? extends BaseEntityBlock> codec() {
        return CODEC;
    }

    @Override
    protected RenderShape getRenderShape(BlockState state) {
        return RenderShape.MODEL;
    }

    @Override
    protected VoxelShape getShape(BlockState state, BlockGetter level, BlockPos pos, CollisionContext ctx) {
        return SHAPE;
    }

    @Override
    public BlockEntity newBlockEntity(BlockPos pos, BlockState state) {
        return new CuttingBoardBlockEntity(pos, state);
    }

    // ========== 手持物品右键 ==========

    @Override
    protected InteractionResult useItemOn(ItemStack stack, BlockState state, Level level,
                                          BlockPos pos, Player player, InteractionHand hand,
                                          BlockHitResult hit) {
        BlockEntity be = level.getBlockEntity(pos);
        if (!(be instanceof CuttingBoardBlockEntity board)) {
            return InteractionResult.TRY_WITH_EMPTY_HAND;
        }

        if (!board.hasItem()) {
            // 砧板为空 → 放置食材
            if (!stack.isEmpty()) {
                if (!level.isClientSide()) {
                    board.setPlacedItem(stack.split(1));
                }
                return InteractionResult.SUCCESS;
            }
        } else {
            // 砧板上有食材 → 检查是否拿着切割工具
            boolean isTool = stack.has(DataComponents.TOOL);
            if (isTool) {
                if (!level.isClientSide()) {
                    ItemStack placedItem = board.getPlacedItem();
                    CuttingRecipes.CuttingResult result = CuttingRecipes.getResult(placedItem.getItem());
                    if (result != null) {
                        // 清空砧板
                        board.setPlacedItem(ItemStack.EMPTY);
                        // 掉落加工产物
                        ItemStack output = new ItemStack(result.output(), result.count());
                        ItemEntity entity = new ItemEntity(level,
                                pos.getX() + 0.5, pos.getY() + 0.5, pos.getZ() + 0.5, output);
                        entity.setDefaultPickUpDelay();
                        level.addFreshEntity(entity);
                        // 播放切割音效
                        level.playSound(null, pos, SoundEvents.AXE_STRIP, SoundSource.BLOCKS, 1.0f, 1.0f);
                    } else {
                        // 食材没有对应的切割配方 → 不做处理
                    }
                }
                return InteractionResult.SUCCESS;
            }
        }

        return InteractionResult.TRY_WITH_EMPTY_HAND;
    }

    // ========== 空手右键 ==========

    @Override
    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos,
                                               Player player, BlockHitResult hit) {
        BlockEntity be = level.getBlockEntity(pos);
        if (be instanceof CuttingBoardBlockEntity board && board.hasItem()) {
            if (!level.isClientSide()) {
                ItemStack item = board.getPlacedItem().copy();
                board.setPlacedItem(ItemStack.EMPTY);
                if (!player.getInventory().add(item)) {
                    player.drop(item, false);
                }
            }
            return InteractionResult.SUCCESS;
        }
        return InteractionResult.PASS;
    }
}
