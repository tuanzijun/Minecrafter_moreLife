package com.pastorallife.blockentity;

import com.pastorallife.block.processing.CookingPotBlock;
import com.pastorallife.menu.CookingPotMenu;
import com.pastorallife.recipe.CookingRecipes;
import net.fabricmc.fabric.api.screenhandler.v1.ExtendedScreenHandlerFactory;
import net.minecraft.core.BlockPos;
import net.minecraft.core.NonNullList;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.Container;
import net.minecraft.world.ContainerHelper;
import net.minecraft.world.Containers;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ContainerData;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.CampfireBlock;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;

import java.util.ArrayList;
import java.util.List;

/**
 * 烹饪锅方块实体
 *
 * 3 个输入槽 (slots 0-2) + 1 个输出槽 (slot 3)
 * 放在火源上方时自动烹饪匹配的配方。
 * 实现 ExtendedScreenHandlerFactory 以支持 GUI 打开并传递 BlockPos。
 */
public class CookingPotBlockEntity extends BlockEntity
        implements Container, ExtendedScreenHandlerFactory<BlockPos> {

    public static final int INPUT_SLOTS = 3;
    public static final int OUTPUT_SLOT = 3;
    public static final int TOTAL_SLOTS = 4;

    private NonNullList<ItemStack> items = NonNullList.withSize(TOTAL_SLOTS, ItemStack.EMPTY);
    private int cookProgress = 0;
    private int cookTotalTime = 0;

    /** 暴露给菜单的 ContainerData，用于同步 cookProgress / cookTotalTime */
    private final ContainerData dataAccess = new ContainerData() {
        @Override
        public int get(int index) {
            return switch (index) {
                case 0 -> cookProgress;
                case 1 -> cookTotalTime;
                default -> 0;
            };
        }

        @Override
        public void set(int index, int value) {
            switch (index) {
                case 0 -> cookProgress = value;
                case 1 -> cookTotalTime = value;
            }
        }

        @Override
        public int getCount() {
            return 2;
        }
    };

    public CookingPotBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.COOKING_POT, pos, state);
    }

    // ========== ExtendedScreenHandlerFactory ==========

    @Override
    public BlockPos getScreenOpeningData(ServerPlayer player) {
        return this.worldPosition;
    }

    @Override
    public Component getDisplayName() {
        return Component.translatable("block.pastorallife.cooking_pot");
    }

    @Override
    public AbstractContainerMenu createMenu(int containerId, Inventory playerInv, Player player) {
        return new CookingPotMenu(containerId, playerInv, this, this.dataAccess);
    }

    // ========== Container 接口 ==========

    @Override public int getContainerSize() { return TOTAL_SLOTS; }

    @Override
    public boolean isEmpty() {
        for (ItemStack s : items) if (!s.isEmpty()) return false;
        return true;
    }

    @Override public ItemStack getItem(int slot) { return items.get(slot); }

    @Override
    public ItemStack removeItem(int slot, int amount) {
        ItemStack result = ContainerHelper.removeItem(items, slot, amount);
        if (!result.isEmpty()) setChanged();
        return result;
    }

    @Override
    public ItemStack removeItemNoUpdate(int slot) {
        return ContainerHelper.takeItem(items, slot);
    }

    @Override
    public void setItem(int slot, ItemStack stack) {
        items.set(slot, stack);
        setChanged();
    }

    @Override
    public boolean stillValid(Player player) {
        if (this.level != null && this.level.getBlockEntity(this.worldPosition) != this) return false;
        return player.distanceToSqr(worldPosition.getX() + 0.5,
                worldPosition.getY() + 0.5, worldPosition.getZ() + 0.5) <= 64.0;
    }

    @Override
    public void clearContent() { items.clear(); }

    // ========== 自定义方法 ==========

    /** 尝试将一个物品添加到输入槽（自动找空槽位），成功返回 true */
    public boolean addIngredient(ItemStack stack) {
        for (int i = 0; i < INPUT_SLOTS; i++) {
            if (items.get(i).isEmpty()) {
                items.set(i, stack.split(1));
                setChanged();
                return true;
            }
        }
        return false;
    }

    /** 取走输出槽的产品 */
    public ItemStack takeResult() {
        ItemStack result = items.get(OUTPUT_SLOT).copy();
        items.set(OUTPUT_SLOT, ItemStack.EMPTY);
        setChanged();
        return result;
    }

    /** 是否有烹饪成品 */
    public boolean hasResult() {
        return !items.get(OUTPUT_SLOT).isEmpty();
    }

    /** 移除最后一个输入食材（倒序取出） */
    public ItemStack removeLastIngredient() {
        for (int i = INPUT_SLOTS - 1; i >= 0; i--) {
            if (!items.get(i).isEmpty()) {
                ItemStack removed = items.get(i).copy();
                items.set(i, ItemStack.EMPTY);
                cookProgress = 0;
                cookTotalTime = 0;
                setChanged();
                return removed;
            }
        }
        return ItemStack.EMPTY;
    }

    /** 获取所有输入槽内容 */
    public List<ItemStack> getInputStacks() {
        List<ItemStack> inputs = new ArrayList<>();
        for (int i = 0; i < INPUT_SLOTS; i++) {
            inputs.add(items.get(i));
        }
        return inputs;
    }

    /** 是否正在烹饪中 */
    public boolean isCooking() {
        return cookProgress > 0 && cookTotalTime > 0;
    }

    /** 检测下方是否有热源 */
    private boolean hasHeatSource() {
        if (level == null) return false;
        BlockPos below = worldPosition.below();
        BlockState belowState = level.getBlockState(below);

        // 直接火源
        if (belowState.is(Blocks.FIRE) || belowState.is(Blocks.SOUL_FIRE)
                || belowState.is(Blocks.LAVA) || belowState.is(Blocks.MAGMA_BLOCK)) {
            return true;
        }
        // 营火（需要点燃状态）
        if ((belowState.is(Blocks.CAMPFIRE) || belowState.is(Blocks.SOUL_CAMPFIRE))
                && belowState.getValue(CampfireBlock.LIT)) {
            return true;
        }
        return false;
    }

    /** 烹饪完成，消耗食材并产出成品 */
    private void finishCooking() {
        CookingRecipes.CookingRecipe recipe = CookingRecipes.findRecipe(getInputStacks());
        if (recipe != null && items.get(OUTPUT_SLOT).isEmpty()) {
            // 消耗配方所需的食材
            for (Item needed : recipe.ingredients()) {
                for (int i = 0; i < INPUT_SLOTS; i++) {
                    if (items.get(i).is(needed)) {
                        items.get(i).shrink(1);
                        break;
                    }
                }
            }
            // 产出成品
            items.set(OUTPUT_SLOT, new ItemStack(recipe.output(), recipe.count()));
        }
    }

    // ========== Tick 逻辑 ==========

    public static void tick(Level level, BlockPos pos, BlockState state, CookingPotBlockEntity entity) {
        if (level.isClientSide()) return;

        boolean hasHeat = entity.hasHeatSource();

        if (hasHeat) {
            // 有热源：尝试匹配配方并开始烹饪
            if (entity.cookTotalTime == 0) {
                CookingRecipes.CookingRecipe recipe = CookingRecipes.findRecipe(entity.getInputStacks());
                if (recipe != null && entity.items.get(OUTPUT_SLOT).isEmpty()) {
                    entity.cookTotalTime = recipe.cookTime();
                    entity.cookProgress = 0;
                }
            }

            if (entity.cookTotalTime > 0) {
                entity.cookProgress++;
                if (entity.cookProgress >= entity.cookTotalTime) {
                    entity.finishCooking();
                    entity.cookProgress = 0;
                    entity.cookTotalTime = 0;
                }
            }
        } else {
            // 无热源：缓慢失去进度
            if (entity.cookProgress > 0) {
                entity.cookProgress = Math.max(0, entity.cookProgress - 2);
                if (entity.cookProgress == 0) {
                    entity.cookTotalTime = 0;
                }
            }
        }

        // 更新方块状态（是否正在烹饪）
        boolean isCookingNow = entity.cookProgress > 0;
        if (state.getValue(CookingPotBlock.COOKING) != isCookingNow) {
            level.setBlock(pos, state.setValue(CookingPotBlock.COOKING, isCookingNow), 3);
        }

        entity.setChanged();
    }

    // ========== 序列化 ==========

    @Override
    protected void saveAdditional(ValueOutput output) {
        super.saveAdditional(output);
        ContainerHelper.saveAllItems(output, items);
        output.putInt("CookProgress", cookProgress);
        output.putInt("CookTotalTime", cookTotalTime);
    }

    @Override
    protected void loadAdditional(ValueInput input) {
        super.loadAdditional(input);
        items = NonNullList.withSize(TOTAL_SLOTS, ItemStack.EMPTY);
        ContainerHelper.loadAllItems(input, items);
        cookProgress = input.getIntOr("CookProgress", 0);
        cookTotalTime = input.getIntOr("CookTotalTime", 0);
    }

    // ========== 破坏时掉落物品 ==========

    @Override
    public void preRemoveSideEffects(BlockPos pos, BlockState state) {
        if (this.level != null) {
            Containers.dropContents(this.level, pos, this);
        }
        super.preRemoveSideEffects(pos, state);
    }
}
