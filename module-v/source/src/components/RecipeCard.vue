<script setup>
defineProps({ recipe: { type: Object, required: true } });
</script>

<template>
    <article class="card h-100">
        <router-link :to="`/recipes/${recipe.id}`">
            <img
                v-if="recipe.default_image || recipe.image"
                :src="recipe.default_image || recipe.image"
                class="card-img-top"
                :alt="recipe.title"
            />
        </router-link>
        <div class="card-body d-flex flex-column">
            <h5 class="card-title">{{ recipe.title }}</h5>
            <p class="card-text text-muted small">{{ recipe.description }}</p>
            <p class="small mb-2">
                🔥 {{ recipe.calories }} ккал · ⏱ {{ recipe.formatted_time || recipe.cooking_time + ' мин' }}
            </p>
            <slot>
                <router-link :to="`/recipes/${recipe.id}`" class="btn btn-outline-primary btn-sm mt-auto"
                    >Подробнее</router-link
                >
            </slot>
        </div>
    </article>
</template>
