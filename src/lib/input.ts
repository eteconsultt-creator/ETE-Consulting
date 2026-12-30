import { z } from 'zod';
export const emailInput = z.email().max(254).trim().toLowerCase();
export const passwordInput = z.string().min(14).max(128);
export const loginInput = z.object({ email: emailInput, password: z.string().min(1).max(128) });
export const employmentTypes = ['full-time', 'part-time', 'temporary', 'flexible'] as const;
const person = z.string().trim().min(2).max(120);
const common = {
  name: person,
  email: emailInput,
  phone: z.string().trim().regex(/^\+?[0-9 .()\-]{7,30}$/).refine(value => { const length = value.replace(/\D/g, '').length; return length >= 7 && length <= 15; }),
  details: z.string().trim().max(4000),
  noticeAcknowledged: z.literal('on'),
};
export const employerInput = z.object({
  ...common, company: person,
  employees: z.string().regex(/^[1-9]\d{0,3}$/).transform(Number),
});
export const candidateInput = z.object({ ...common, employment: z.enum(employmentTypes) });
