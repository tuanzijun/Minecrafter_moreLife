package com.pastorallife.recipe;

import com.pastorallife.item.ModItems;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.ItemStack;

import java.util.*;

/**
 * 烹饪锅配方注册表
 *
 * 将切好的食材放入烹饪锅，放在火源上方自动烹饪。
 * 配方匹配不依赖顺序，只检查食材种类和数量是否满足。
 */
public class CookingRecipes {

    private static final List<CookingRecipe> RECIPES = new ArrayList<>();

    public record CookingRecipe(List<Item> ingredients, Item output, int count, int cookTime) {}

    public static void initialize() {
        // 蔬菜沙拉: 切丝白菜 + 番茄丁 + 碎生菜 → 蔬菜沙拉
        RECIPES.add(new CookingRecipe(
                List.of(ModItems.SHREDDED_CABBAGE, ModItems.DICED_TOMATO, ModItems.SHREDDED_LETTUCE),
                ModItems.VEGETABLE_SALAD, 1, 200));

        // 凉拌萝卜: 萝卜丝 → 凉拌萝卜
        RECIPES.add(new CookingRecipe(
                List.of(ModItems.DAIKON_STRIPS),
                ModItems.PICKLED_DAIKON, 1, 100));

        // 韭菜炒蛋: 韭菜碎 + 鸡蛋 → 韭菜炒蛋
        RECIPES.add(new CookingRecipe(
                List.of(ModItems.CHOPPED_CHIVES, Items.EGG),
                ModItems.CHIVE_EGGS, 1, 200));

        // 爆米花: 玉米粒 → 爆米花 ×2
        RECIPES.add(new CookingRecipe(
                List.of(ModItems.CORN_KERNELS),
                ModItems.POPCORN, 2, 100));
    }

    /**
     * 从输入的物品栈列表中匹配配方（忽略顺序）
     */
    public static CookingRecipe findRecipe(List<ItemStack> inputs) {
        // 统计可用食材
        Map<Item, Integer> available = new HashMap<>();
        for (ItemStack stack : inputs) {
            if (!stack.isEmpty()) {
                available.merge(stack.getItem(), stack.getCount(), Integer::sum);
            }
        }

        for (CookingRecipe recipe : RECIPES) {
            // 统计配方所需食材
            Map<Item, Integer> required = new HashMap<>();
            for (Item item : recipe.ingredients()) {
                required.merge(item, 1, Integer::sum);
            }

            boolean match = true;
            for (Map.Entry<Item, Integer> entry : required.entrySet()) {
                if (available.getOrDefault(entry.getKey(), 0) < entry.getValue()) {
                    match = false;
                    break;
                }
            }
            if (match) return recipe;
        }
        return null;
    }
}
