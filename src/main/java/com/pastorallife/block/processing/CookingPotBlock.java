package com.pastorallife.block.processing;

import com.pastorallife.blockentity.CookingPotBlockEntity;
import com.pastorallife.blockentity.ModBlockEntities;
import com.mojang.serialization.MapCodec;
import net.minecraft.core.BlockPos;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.RandomSource;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.BaseEntityBlock;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.RenderShape;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.entity.BlockEntityTicker;
import net.minecraft.world.level.block.entity.BlockEntityType;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.StateDefinition;
import net.minecraft.world.level.block.state.properties.BooleanProperty;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.VoxelShape;

/**
 * 烹饪锅方块
 *
 * 交互方式：
 * - 右键 → 打开料理锅 GUI（3 输入 + 1 输出）
 * - 放在火源（篝火/岩浆/火焰等）上方自动开始烹饪
 * - 烹饪中显示气泡粒子效果
 */
public class CookingPotBlock extends BaseEntityBlock {

    public static final MapCodec<CookingPotBlock> CODEC = simpleCodec(CookingPotBlock::new);
    public static final BooleanProperty COOKING = BooleanProperty.create("cooking");

    // 锅的形状：比满格小一圈，高度 10 像素
    private static final VoxelShape SHAPE = Block.box(2, 0, 2, 14, 10, 14);

    public CookingPotBlock(Properties properties) {
        super(properties);
        this.registerDefaultState(this.stateDefinition.any().setValue(COOKING, false));
    }

    @Override
    protected MapCodec<? extends BaseEntityBlock> codec() {
        return CODEC;
    }

    @Override
    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {
        builder.add(COOKING);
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
        return new CookingPotBlockEntity(pos, state);
    }

    @Override
    public <T extends BlockEntity> BlockEntityTicker<T> getTicker(Level level, BlockState state,
                                                                   BlockEntityType<T> type) {
        return level.isClientSide() ? null
                : createTickerHelper(type, ModBlockEntities.COOKING_POT, CookingPotBlockEntity::tick);
    }

    // ========== 右键交互 → 打开 GUI ==========

    @Override
    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos,
                                               Player player, BlockHitResult hit) {
        if (!level.isClientSide()) {
            BlockEntity be = level.getBlockEntity(pos);
            if (be instanceof CookingPotBlockEntity pot) {
                player.openMenu(pot);
            }
        }
        return InteractionResult.SUCCESS;
    }

    // ========== 烹饪粒子效果 ==========

    @Override
    public void animateTick(BlockState state, Level level, BlockPos pos, RandomSource random) {
        if (state.getValue(COOKING)) {
            double x = pos.getX() + 0.5;
            double y = pos.getY() + 0.65;
            double z = pos.getZ() + 0.5;

            // 气泡
            if (random.nextInt(3) == 0) {
                level.addParticle(ParticleTypes.BUBBLE_POP,
                        x + random.nextDouble() * 0.4 - 0.2, y,
                        z + random.nextDouble() * 0.4 - 0.2,
                        0, 0.05, 0);
            }
            // 蒸汽
            if (random.nextInt(5) == 0) {
                level.addParticle(ParticleTypes.CAMPFIRE_COSY_SMOKE,
                        x + random.nextDouble() * 0.4 - 0.2, y + 0.2,
                        z + random.nextDouble() * 0.4 - 0.2,
                        0, 0.03, 0);
            }
        }
    }
}
