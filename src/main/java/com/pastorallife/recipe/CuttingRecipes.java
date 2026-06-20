package com.pastorallife.recipe;

import com.pastorallife.item.ModItems;
import net.minecraft.world.item.Item;

import java.util.HashMap;
import java.util.Map;

/**
 * 砧板配方注册表
 *
 * 放在砧板上，用工具右键切割，产出加工后的食材。
 */
public class CuttingRecipes {

    private static final Map<Item, CuttingResult> RECIPES = new HashMap<>();

    public record CuttingResult(Item output, int count) {}

    public static void initialize() {
        RECIPES.put(ModItems.CABBAGE,         new CuttingResult(ModItems.SHREDDED_CABBAGE, 2));
        RECIPES.put(ModItems.TOMATO,          new CuttingResult(ModItems.DICED_TOMATO, 2));
        RECIPES.put(ModItems.CORN,            new CuttingResult(ModItems.CORN_KERNELS, 3));
        RECIPES.put(ModItems.LETTUCE,         new CuttingResult(ModItems.SHREDDED_LETTUCE, 2));
        RECIPES.put(ModItems.DAIKON,          new CuttingResult(ModItems.DAIKON_STRIPS, 2));
        RECIPES.put(ModItems.CHINESE_CHIVES,  new CuttingResult(ModItems.CHOPPED_CHIVES, 2));
    }

    public static CuttingResult getResult(Item input) {
        return RECIPES.get(input);
    }
}
