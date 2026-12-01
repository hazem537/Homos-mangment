<script setup lang="ts">
const {
  username,
  password,
  loading,
  usernameError,
  passwordError,
  alert,
  login
} = useAuthLogin()

const showPassword = ref(false)
</script>

<template>
  <UCard class="w-full max-w-md">
    <template #header>
      <div class="space-y-1 text-center">
        <h1 class="text-xl font-semibold">
          تسجيل الدخول
        </h1>
        <p class="text-sm text-muted">
          نظام إدارة حمص الخام
        </p>
      </div>
    </template>

    <form
      class="space-y-4"
      novalidate
      @submit.prevent="login"
    >
      <UAlert
        v-if="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        role="alert"
        :title="alert.title"
        :description="alert.description"
      />

      <UFormField
        label="اسم المستخدم"
        name="username"
        required
        :error="usernameError || undefined"
      >
        <UInput
          v-model="username"
          type="text"
          autocomplete="username"
          placeholder="admin"
          class="w-full"
          dir="ltr"
          :color="usernameError || alert ? 'error' : undefined"
          :disabled="loading"
          :aria-invalid="!!usernameError"
        />
      </UFormField>

      <UFormField
        label="كلمة المرور"
        name="password"
        required
        :error="passwordError || undefined"
      >
        <UInput
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          class="w-full"
          dir="ltr"
          :color="passwordError || alert ? 'error' : undefined"
          :disabled="loading"
          :aria-invalid="!!passwordError"
          :ui="{ trailing: 'pe-1' }"
        >
          <template #trailing>
            <UButton
              type="button"
              color="neutral"
              variant="link"
              size="sm"
              :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            />
          </template>
        </UInput>
      </UFormField>

      <UButton
        type="submit"
        block
        :loading="loading"
      >
        دخول
      </UButton>
    </form>

    <template #footer>
      <p class="text-xs text-muted text-center">
        أنشئ المستخدم في Supabase Auth بالإيميل
        <span
          dir="ltr"
          class="font-mono"
        >username@homos.local</span>
        ثم سجّل الدخول باسم المستخدم فقط.
      </p>
    </template>
  </UCard>
</template>
