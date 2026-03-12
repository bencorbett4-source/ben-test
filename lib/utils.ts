import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatKickoff(date: string | Date): string {
  return new Date(date).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getEliminationModeLabel(mode: string): string {
  switch (mode) {
    case 'split_pot': return 'Split pot between remaining players'
    case 'replay': return 'Replay round with remaining players'
    case 'rollover': return 'Rollover — players pay in again, pot doubles'
    case 'admin_decides': return 'Admin decides'
    default: return mode
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'active': return 'text-green-400'
    case 'eliminated': return 'text-red-400'
    case 'winner': return 'text-yellow-400'
    default: return 'text-slate-400'
  }
}

export function getResultColor(result: string): string {
  switch (result) {
    case 'survived': return 'text-green-400'
    case 'eliminated': return 'text-red-400'
    case 'pending': return 'text-yellow-400'
    case 'no_pick': return 'text-red-400'
    default: return 'text-slate-400'
  }
}
