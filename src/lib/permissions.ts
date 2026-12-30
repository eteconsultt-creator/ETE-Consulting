export const roles = ['ADMIN', 'EDITOR', 'RECRUITER', 'B2B_MANAGER'] as const;
export type StaffRole = typeof roles[number];
export type InquiryKind = 'employers' | 'job-seekers';
export const isInquiryKind = (kind: string): kind is InquiryKind => kind === 'employers' || kind === 'job-seekers';
export const canEdit = (role: StaffRole) => role === 'ADMIN' || role === 'EDITOR';
export const canReadInquiry = (role: StaffRole, kind: InquiryKind) =>
  role === 'ADMIN' || role === (kind === 'employers' ? 'B2B_MANAGER' : 'RECRUITER');
