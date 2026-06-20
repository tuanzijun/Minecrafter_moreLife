package com.pastorallife.blockentity;

import com.pastorallife.PastoralLife;
import com.pastorallife.block.ModBlocks;
import net.fabricmc.fabric.api.object.builder.v1.block.entity.FabricBlockEntityTypeBuilder;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.level.block.entity.BlockEntityType;

/**
 * 田园生活模组 —— 方块实体类型注册
 */
public class ModBlockEntities {

    public static final BlockEntityType<CuttingBoardBlockEntity> CUTTING_BOARD =
            Registry.register(
                    BuiltInRegistries.BLOCK_ENTITY_TYPE,
                    ResourceKey.create(Registries.BLOCK_ENTITY_TYPE,
                            Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, "cutting_board")),
                    FabricBlockEntityTypeBuilder.create(CuttingBoardBlockEntity::new, ModBlocks.CUTTING_BOARD).build()
            );

    public static final BlockEntityType<CookingPotBlockEntity> COOKING_POT =
            Registry.register(
                    BuiltInRegistries.BLOCK_ENTITY_TYPE,
                    ResourceKey.create(Registries.BLOCK_ENTITY_TYPE,
                            Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, "cooking_pot")),
                    FabricBlockEntityTypeBuilder.create(CookingPotBlockEntity::new, ModBlocks.COOKING_POT).build()
            );

    public static void initialize() {
        PastoralLife.LOGGER.info("注册方块实体...");
    }
}
