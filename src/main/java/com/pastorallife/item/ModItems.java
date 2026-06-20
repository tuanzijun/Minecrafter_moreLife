package com.pastorallife.item;

import com.pastorallife.PastoralLife;
import com.pastorallife.block.ModBlocks;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.food.FoodProperties;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ToolMaterial;

import java.util.function.Function;

/**
 * 田园生活模组 —— 物品注册中心
 *
 * 包含种子、作物收获物、加工食材、料理等所有物品的注册。
 */
public class ModItems {

    // ========== 种子（BlockItem，种下时放置对应作物方块） ==========

    public static final Item CABBAGE_SEEDS = register("cabbage_seeds",
            props -> new BlockItem(ModBlocks.CABBAGE_CROP, props),
            new Item.Properties());

    public static final Item TOMATO_SEEDS = register("tomato_seeds",
            props -> new BlockItem(ModBlocks.TOMATO_CROP, props),
            new Item.Properties());

    public static final Item CORN_SEEDS = register("corn_seeds",
            props -> new BlockItem(ModBlocks.CORN_CROP, props),
            new Item.Properties());

    public static final Item LETTUCE_SEEDS = register("lettuce_seeds",
            props -> new BlockItem(ModBlocks.LETTUCE_CROP, props),
            new Item.Properties());

    public static final Item DAIKON_SEEDS = register("daikon_seeds",
            props -> new BlockItem(ModBlocks.DAIKON_CROP, props),
            new Item.Properties());

    public static final Item CHINESE_CHIVES_SEEDS = register("chinese_chives_seeds",
            props -> new BlockItem(ModBlocks.CHINESE_CHIVES_CROP, props),
            new Item.Properties());

    // ========== 作物收获物（可食用） ==========

    /** 白菜 - 饱食度3，饱和度0.3 */
    public static final Item CABBAGE = register("cabbage", Item::new,
            new Item.Properties().food(new FoodProperties(3, 0.3f, false)));

    /** 番茄 - 饱食度2，饱和度0.2（可直接吃） */
    public static final Item TOMATO = register("tomato", Item::new,
            new Item.Properties().food(new FoodProperties(2, 0.2f, false)));

    /** 玉米（生） - 饱食度2，饱和度0.1 */
    public static final Item CORN = register("corn", Item::new,
            new Item.Properties().food(new FoodProperties(2, 0.1f, false)));

    /** 生菜 - 饱食度1，饱和度0.1 */
    public static final Item LETTUCE = register("lettuce", Item::new,
            new Item.Properties().food(new FoodProperties(1, 0.1f, false)));

    /** 萝卜 - 饱食度2，饱和度0.2 */
    public static final Item DAIKON = register("daikon", Item::new,
            new Item.Properties().food(new FoodProperties(2, 0.2f, false)));

    /** 韭菜 - 饱食度1，饱和度0.1 */
    public static final Item CHINESE_CHIVES = register("chinese_chives", Item::new,
            new Item.Properties().food(new FoodProperties(1, 0.1f, false)));

    // ========== 加工食物（第一批简单料理） ==========

    /** 烤玉米 - 饱食度5，饱和度0.6 */
    public static final Item GRILLED_CORN = register("grilled_corn", Item::new,
            new Item.Properties().food(new FoodProperties(5, 0.6f, false)));

    /** 蔬菜沙拉 - 饱食度6，饱和度0.5 */
    public static final Item VEGETABLE_SALAD = register("vegetable_salad", Item::new,
            new Item.Properties().food(new FoodProperties(6, 0.5f, false)));

    /** 凉拌萝卜 - 饱食度4，饱和度0.4 */
    public static final Item PICKLED_DAIKON = register("pickled_daikon", Item::new,
            new Item.Properties().food(new FoodProperties(4, 0.4f, false)));

    /** 韭菜炒蛋 - 饱食度6，饱和度0.5 */
    public static final Item CHIVE_EGGS = register("chive_eggs", Item::new,
            new Item.Properties().food(new FoodProperties(6, 0.5f, false)));

    // ========== 加工中间食材（砧板产出） ==========

    /** 切丝白菜 */
    public static final Item SHREDDED_CABBAGE = register("shredded_cabbage", Item::new,
            new Item.Properties());

    /** 番茄丁 */
    public static final Item DICED_TOMATO = register("diced_tomato", Item::new,
            new Item.Properties());

    /** 玉米粒 */
    public static final Item CORN_KERNELS = register("corn_kernels", Item::new,
            new Item.Properties());

    /** 碎生菜 */
    public static final Item SHREDDED_LETTUCE = register("shredded_lettuce", Item::new,
            new Item.Properties());

    /** 萝卜丝 */
    public static final Item DAIKON_STRIPS = register("daikon_strips", Item::new,
            new Item.Properties());

    /** 韭菜碎 */
    public static final Item CHOPPED_CHIVES = register("chopped_chives", Item::new,
            new Item.Properties());

    // ========== 烹饪锅产出的新食物 ==========

    /** 爆米花 - 饱食度4，饱和度0.3 */
    public static final Item POPCORN = register("popcorn", Item::new,
            new Item.Properties().food(new FoodProperties(4, 0.3f, false)));

    // ========== 工具 ==========

    /** 菜刀 - 铁级，切菜 + 打怪双用途（攻击力略低于石剑） */
    public static final Item KITCHEN_KNIFE = register("kitchen_knife", Item::new,
            new Item.Properties().sword(ToolMaterial.IRON, 1.0f, -1.8f));

    // ========== 注册辅助方法 ==========

    public static <T extends Item> T register(String name, Function<Item.Properties, T> factory,
                                               Item.Properties properties) {
        ResourceKey<Item> key = ResourceKey.create(
                Registries.ITEM,
                Identifier.fromNamespaceAndPath(PastoralLife.MOD_ID, name)
        );
        T item = factory.apply(properties.setId(key));
        Registry.register(BuiltInRegistries.ITEM, key, item);
        return item;
    }

    /**
     * 初始化方法 —— 触发类加载，完成所有静态字段的注册
     */
    public static void initialize() {
        PastoralLife.LOGGER.info("注册物品...");
    }
}
