import { normalizeUsername, usernameToAuthEmail } from '~/features/auth/utils/authUsername'

interface LoginAlert {
  title: string
  description?: string
}

const USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/

function mapAuthError(error: { status?: number, code?: string, name?: string, message?: string }): LoginAlert {
  const code = error.code ?? ''
  const status = error.status ?? 0

  if (code === 'over_request_rate_limit' || status === 429) {
    return {
      title: 'محاولات كثيرة',
      description: 'تم تجاوز عدد المحاولات المسموح بها. انتظر دقيقة ثم حاول مرة أخرى.'
    }
  }
  if (code === 'email_not_confirmed') {
    return {
      title: 'الحساب غير مفعّل',
      description: 'لم يتم تأكيد هذا الحساب بعد. تواصل مع مسؤول النظام.'
    }
  }
  if (code === 'user_banned') {
    return {
      title: 'الحساب موقوف',
      description: 'تم إيقاف هذا الحساب. تواصل مع مسؤول النظام.'
    }
  }
  if (error.name === 'AuthRetryableFetchError' || status === 0 || status >= 500) {
    return {
      title: 'تعذّر الاتصال بالخادم',
      description: 'تحقق من اتصال الإنترنت ثم حاول مرة أخرى.'
    }
  }
  return {
    title: 'بيانات الدخول غير صحيحة',
    description: 'تحقق من اسم المستخدم وكلمة المرور ثم حاول مرة أخرى.'
  }
}

export function useAuthLogin() {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()

  const username = ref('')
  const password = ref('')
  const loading = ref(false)

  const usernameError = ref('')
  const passwordError = ref('')
  const alert = ref<LoginAlert | null>(null)

  const clearErrors = () => {
    usernameError.value = ''
    passwordError.value = ''
    alert.value = null
  }

  // Clear stale errors as soon as the user edits a field.
  watch(username, () => {
    usernameError.value = ''
    alert.value = null
  })
  watch(password, () => {
    passwordError.value = ''
    alert.value = null
  })

  watchEffect(() => {
    if (user.value) {
      navigateTo('/')
    }
  })

  const validate = (name: string): boolean => {
    let valid = true

    if (!name) {
      usernameError.value = 'أدخل اسم المستخدم.'
      valid = false
    } else if (!USERNAME_PATTERN.test(name)) {
      usernameError.value = 'اسم المستخدم غير صالح (3–32 حرف: a-z, 0-9, . _ -).'
      valid = false
    }

    if (!password.value) {
      passwordError.value = 'أدخل كلمة المرور.'
      valid = false
    }

    return valid
  }

  const login = async () => {
    if (loading.value) return

    clearErrors()
    const name = normalizeUsername(username.value)
    if (!validate(name)) return

    loading.value = true
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: usernameToAuthEmail(name),
        password: password.value
      })
      if (error) {
        alert.value = mapAuthError(error)
        return
      }
      await navigateTo('/')
    } catch {
      alert.value = {
        title: 'حدث خطأ غير متوقع',
        description: 'تعذّر تسجيل الدخول الآن. حاول مرة أخرى بعد قليل.'
      }
    } finally {
      loading.value = false
    }
  }

  return {
    username,
    password,
    loading,
    usernameError,
    passwordError,
    alert,
    login
  }
}
