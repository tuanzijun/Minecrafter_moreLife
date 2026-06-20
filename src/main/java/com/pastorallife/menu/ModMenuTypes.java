package com.pastorallife.menu;

import com.pastorallife.PastoralLife;
import net.fabricmc.fabric.api.screenhandler.v1.ExtendedScreenHandlerType;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.inventory.MenuType;

/**
 * 田园生活模组 —— 菜单类型注册
 */
public class ModMenuTypes {

    @SuppressWarnings("unchecked")
    public static final MenuType<CookingPotMenu> COOKING_POT = (MenuType<CookingPotMenu>) (MenuType<?>) Registry.register(
            BuiltInRegistries.MENU,
            ResourceKey.create(Registries.MENU,
                    Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, "cooking_pot")),
            new ExtendedScreenHandlerType<>(CookingPotMenu::new, BlockPos.STREAM_CODEC)
    );

    public static void initialize() {
        PastoralLife.LOGGER.info("注册菜单类型...");
    }
}
