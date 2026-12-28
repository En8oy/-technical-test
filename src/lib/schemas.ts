/**
 * ZOD SCHEMAS: one place for all validation rules.
 * Messages are TRANSLATION KEYS (validation.*), translated where they're displayed
 * (FormTextInput / FormCheckbox), so they follow the current language.
 * Form types are inferred: `z.infer<typeof loginSchema>`.
 */
import { z } from 'zod';

import { ITEM_CATEGORIES, ITEM_CONDITIONS, ITEM_TAGS } from '@/data/items';
import type { TranslationKey } from '@/i18n';

const msg = (key: TranslationKey) => key;

export const emailField = z
  .string()
  .trim()
  .min(1, msg('validation.emailRequired'))
  .pipe(z.email(msg('validation.emailInvalid')));

export const passwordField = z
  .string()
  .min(8, msg('validation.passwordMin'))
  .regex(/[A-Z]/, msg('validation.passwordUppercase'))
  .regex(/[0-9]/, msg('validation.passwordNumber'));

export const nameField = z.string().trim().min(2, msg('validation.nameRequired')).max(60, msg('validation.nameMax'));

export const phoneField = z
  .string()
  .trim()
  .refine((v) => v === '' || /^\d{10}$/.test(v), msg('validation.phoneDigits'));

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, msg('validation.passwordRequired')),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, msg('validation.confirmRequired')),
    acceptTerms: z.boolean().refine((v) => v, msg('validation.termsRequired')),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    error: msg('validation.passwordsMismatch'),
  });
export type RegisterForm = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email: emailField });
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export const profileSchema = z.object({ name: nameField, phone: phoneField });
export type ProfileForm = z.infer<typeof profileSchema>;

/** Item create/edit form (see src/data/items.ts and <ItemForm>). Exercises every form-kit field. */
export const itemFormSchema = z.object({
  title: z.string().trim().min(2, msg('validation.titleRequired')).max(80, msg('validation.titleMax')),
  category: z.enum(ITEM_CATEGORIES, { error: msg('validation.selectRequired') }),
  condition: z.enum(ITEM_CONDITIONS, { error: msg('validation.selectRequired') }),
  tags: z.array(z.enum(ITEM_TAGS)).max(2, msg('validation.tagsMax')),
  price: z.number({ error: msg('validation.numberRequired') }).positive(msg('validation.pricePositive')),
  stock: z
    .number({ error: msg('validation.numberRequired') })
    .int()
    .min(0, msg('validation.stockMin')),
  releaseDate: z.string().min(1, msg('validation.dateRequired')),
  active: z.boolean(),
  image: z.string(),
  description: z.string().trim().max(500, msg('validation.descriptionMax')),
});
export type ItemForm = z.infer<typeof itemFormSchema>;
