<script setup>
defineProps({
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, default: 'text' },
    error: { type: String, default: '' },
    required: Boolean,
    min: [String, Number],
});
const model = defineModel({ type: [String, Number], default: '' });
</script>

<template>
    <div>
        <label class="form-label" :for="id">{{ label }}</label>
        <input
            :id="id"
            v-model="model"
            :type="type"
            :min="min"
            :required="required"
            class="form-control"
            :class="{ 'is-invalid': error }"
        />
        <div v-if="error" class="invalid-feedback">{{ error }}</div>
    </div>
</template>
