<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api, { fieldErrors, errorMessage } from '../api';
import Field from '../components/Field.vue';

const router = useRouter();
const form = ref({ email: '', name: '', password: '', password_confirmation: '', consent: false });
const errors = ref({});
const message = ref('');

// Регистрация: серверная валидация, при успехе — переход на страницу входа.
const submit = async () => {
    errors.value = {};
    message.value = '';
    if (form.value.password !== form.value.password_confirmation) {
        errors.value = { password: 'Пароли не совпадают' };
        return;
    }
    if (!form.value.consent) {
        errors.value = { consent: 'Подтвердите согласие на обработку персональных данных' };
        return;
    }
    try {
        await api.post('/register', form.value);
        router.push('/login');
    } catch (e) {
        errors.value = fieldErrors(e);
        message.value = errorMessage(e, 'Не удалось зарегистрироваться');
    }
};
</script>

<template>
    <div class="row justify-content-center">
        <div class="col-md-7 col-lg-6">
            <h1 class="h3 mb-3">Регистрация</h1>
            <div v-if="message" class="alert alert-danger" role="alert">{{ message }}</div>
            <form class="card card-body" novalidate @submit.prevent="submit">
                <Field id="reg-email" label="E-mail" type="email" v-model="form.email" :error="errors.email" required />
                <Field class="mt-3" id="reg-name" label="Имя" v-model="form.name" :error="errors.name" required />
                <Field
                    class="mt-3"
                    id="reg-password"
                    label="Пароль"
                    type="password"
                    v-model="form.password"
                    :error="errors.password"
                    required
                />
                <Field
                    class="mt-3"
                    id="reg-password2"
                    label="Повтор пароля"
                    type="password"
                    v-model="form.password_confirmation"
                    :error="errors.password_confirmation"
                    required
                />

                <div class="form-check mt-3">
                    <input
                        id="reg-consent"
                        v-model="form.consent"
                        type="checkbox"
                        required
                        class="form-check-input"
                        :class="{ 'is-invalid': errors.consent }"
                    />
                    <label class="form-check-label" for="reg-consent">Согласен на обработку персональных данных</label>
                    <div v-if="errors.consent" class="invalid-feedback">{{ errors.consent }}</div>
                </div>

                <button type="submit" class="btn btn-primary mt-3">Зарегистрироваться</button>
                <p class="mt-2 mb-0">Уже есть аккаунт? <router-link to="/login">Войти</router-link></p>
            </form>
        </div>
    </div>
</template>
