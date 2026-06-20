package com.pastorallife.menu;

import com.pastorallife.blockentity.CookingPotBlockEntity;
import net.minecraft.core.BlockPos;
import net.minecraft.world.Container;
import net.minecraft.world.SimpleContainer;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ContainerData;
import net.minecraft.world.inventory.SimpleContainerData;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;

/**
 * 料理锅菜单
 *
 * 布局：
 * - 3 个输入槽（上方一排）
 * - 1 个输出槽（右侧，大号视觉）
 * - 烹饪进度条
 * - 玩家背包 + 快捷栏
 */
public class CookingPotMenu extends AbstractContainerMenu {

    private final Container container;
    private final ContainerData data;

    // 槽位索引常量
    public static final int INPUT_SLOT_START = 0;
    public static final int INPUT_SLOT_COUNT = 3;
    public static final int OUTPUT_SLOT = 3;
    public static final int POT_SLOT_COUNT = 4;

    // ContainerData 索引
    public static final int DATA_COOK_PROGRESS = 0;
    public static final int DATA_COOK_TOTAL_TIME = 1;
    public static final int DATA_COUNT = 2;

    /**
     * 服务端构造 —— 由方块实体调用
     */
    public CookingPotMenu(int containerId, Inventory playerInv,
                          Container container, ContainerData data) {
        super(ModMenuTypes.COOKING_POT, containerId);
        checkContainerSize(container, POT_SLOT_COUNT);
        checkContainerDataCount(data, DATA_COUNT);

        this.container = container;
        this.data = data;

        // 3 个输入槽（GUI 顶部居中，间隔 18px）
        // 以 176 宽 GUI 为基准，3 槽居中 => 起始 x = (176 - 3*18) / 2 = 61
        addSlot(new Slot(container, 0, 33, 22));
        addSlot(new Slot(container, 1, 61, 22));
        addSlot(new Slot(container, 2, 89, 22));

        // 输出槽（右侧，26x26 大框居中 16x16 物品，不允许放入）
        // 大框纹理位于 (122,26)，物品区域 = (122+5, 26+5) = (127, 31)
        addSlot(new OutputSlot(container, OUTPUT_SLOT, 127, 31));

        // 玩家背包（3x9，起始 y = 66）
        addStandardInventorySlots(playerInv, 8, 66);

        // 同步 ContainerData
        addDataSlots(data);
    }

    /**
     * 客户端构造 —— 由 ExtendedScreenHandlerType 调用
     * 使用空的 SimpleContainer 和 SimpleContainerData 做占位
     */
    public CookingPotMenu(int containerId, Inventory playerInv, BlockPos pos) {
        this(containerId, playerInv,
                new SimpleContainer(POT_SLOT_COUNT),
                new SimpleContainerData(DATA_COUNT));
    }

    @Override
    public boolean stillValid(Player player) {
        return container.stillValid(player);
    }

    /**
     * Shift-Click 快速移动逻辑
     */
    @Override
    public ItemStack quickMoveStack(Player player, int slotIndex) {
        ItemStack quickMoved = ItemStack.EMPTY;
        Slot slot = this.slots.get(slotIndex);

        if (slot.hasItem()) {
            ItemStack rawStack = slot.getItem();
            quickMoved = rawStack.copy();

            // 从锅的槽位 → 玩家背包
            if (slotIndex < POT_SLOT_COUNT) {
                if (!this.moveItemStackTo(rawStack, POT_SLOT_COUNT, this.slots.size(), true)) {
                    return ItemStack.EMPTY;
                }
            }
            // 从玩家背包 → 输入槽（不能直接放到输出槽）
            else {
                if (!this.moveItemStackTo(rawStack, INPUT_SLOT_START, INPUT_SLOT_START + INPUT_SLOT_COUNT, false)) {
                    return ItemStack.EMPTY;
                }
            }

            if (rawStack.isEmpty()) {
                slot.setByPlayer(ItemStack.EMPTY);
            } else {
                slot.setChanged();
            }
        }

        return quickMoved;
    }

    // ========== 公开给 Screen 查询的进度方法 ==========

    /** 获取烹饪进度比例 (0.0 ~ 1.0) */
    public float getCookProgress() {
        int total = data.get(DATA_COOK_TOTAL_TIME);
        if (total <= 0) return 0f;
        return Math.min(1f, (float) data.get(DATA_COOK_PROGRESS) / total);
    }

    /** 是否正在烹饪中 */
    public boolean isCooking() {
        return data.get(DATA_COOK_PROGRESS) > 0 && data.get(DATA_COOK_TOTAL_TIME) > 0;
    }

    // ========== 输出槽 —— 不允许放入物品 ==========

    private static class OutputSlot extends Slot {
        public OutputSlot(Container container, int slot, int x, int y) {
            super(container, slot, x, y);
        }

        @Override
        public boolean mayPlace(ItemStack stack) {
            return false;
        }
    }
}
