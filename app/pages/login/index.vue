<script setup lang="ts">
import * as z from 'zod'
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui'
import { authClient, clearAuthSession } from '~/lib/auth-client'
import { newPasswordSchema, PASSWORD_MIN_LENGTH } from '#shared/utils/password'

definePageMeta({ layout: 'auth' })

const route = useRoute()
const toast = useToast()

const isSignUp = ref(false)

const redirect = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' &&
    target.startsWith('/') &&
    !target.startsWith('//')
    ? target
    : '/'
})

function showError(message?: string) {
  toast.add({
    title: isSignUp.value ? 'Sign up failed' : 'Sign in failed',
    description: message ?? 'Please try again',
    color: 'error'
  })
}

async function signInWithGoogle() {
  const { error } = await authClient.signIn.social({
    provider: 'google',
    callbackURL: redirect.value
  })

  if (error) showError(error.message)
}

const emailField: AuthFormField = {
  name: 'email',
  type: 'email',
  label: 'Email',
  placeholder: 'Enter your email',
  required: true
}

const passwordField: AuthFormField = {
  name: 'password',
  type: 'password',
  label: 'Password',
  placeholder: 'Enter your password',
  required: true
}

const newPasswordField: AuthFormField = {
  ...passwordField,
  placeholder: 'Choose a password',
  help: `At least ${PASSWORD_MIN_LENGTH} characters. Tip: a few random words make a strong, memorable password.`
}

const displayNameField: AuthFormField = {
  name: 'name',
  type: 'text',
  label: 'Display name',
  placeholder: 'The name others see on your list',
  required: true
}

const fields = computed(() =>
  isSignUp.value
    ? [displayNameField, emailField, newPasswordField]
    : [emailField, passwordField]
)

const providers = [
  {
    label: 'Google',
    icon: 'i-simple-icons-google',
    onClick: signInWithGoogle
  }
]

const signInSchema = z.object({
  email: z.email('Invalid email'),
  password: z.string('Password is required').min(1, 'Password is required')
})

const signUpSchema = signInSchema.extend({
  name: z
    .string('Display name is required')
    .trim()
    .min(1, 'Display name is required'),
  password: newPasswordSchema
})

const schema = computed(() => (isSignUp.value ? signUpSchema : signInSchema))

type Schema = z.output<typeof signInSchema> & { name?: string }

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
  const { error } = isSignUp.value
    ? await authClient.signUp.email({
        name: data.name ?? '',
        email: data.email,
        password: data.password
      })
    : await authClient.signIn.email({
        email: data.email,
        password: data.password
      })

  if (error) return showError(error.message)

  clearAuthSession()
  await navigateTo(redirect.value)
}
</script>

<template>
  <UMain>
    <UContainer class="flex justify-center py-10">
      <UPageCard v-snow-surface="'login-box'" class="w-full max-w-md">
        <UAuthForm
          :key="isSignUp ? 'sign-up' : 'sign-in'"
          :schema="schema"
          :title="isSignUp ? 'Create account' : 'Sign in'"
          :description="
            isSignUp
              ? 'Pick the name your list is headed by.'
              : 'Sign in to see everyone\'s lists.'
          "
          icon="i-lucide-gift"
          :fields="fields"
          :providers="providers"
          :submit="{ label: isSignUp ? 'Sign up' : 'Sign in' }"
          @submit="onSubmit"
        >
          <template #footer>
            {{ isSignUp ? 'Already have an account?' : 'No account yet?' }}
            <ULink
              class="text-primary font-medium"
              @click="isSignUp = !isSignUp"
            >
              {{ isSignUp ? 'Sign in' : 'Sign up' }}
            </ULink>
          </template>
        </UAuthForm>
      </UPageCard>
    </UContainer>
  </UMain>
</template>
