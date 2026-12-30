import {AvatarOption} from '../types';

export const AVATAR_OPTIONS: AvatarOption[] = [
  {id: 'kancil', label: 'Kancil', icon: '🦌', bg: '#FEF3C7', border: '#F59E0B'},
  {id: 'kelinci', label: 'Kelinci', icon: '🐰', bg: '#FCE7F3', border: '#EC4899'},
  {id: 'kucing', label: 'Kucing', icon: '🐱', bg: '#E0F2FE', border: '#0EA5E9'},
  {id: 'panda', label: 'Panda', icon: '🐼', bg: '#DCFCE7', border: '#10B981'},
  {id: 'singa', label: 'Singa', icon: '🦁', bg: '#FFEDD5', border: '#F97316'},
  {id: 'gajah', label: 'Gajah', icon: '🐘', bg: '#EDE9FE', border: '#8B5CF6'},
  {id: 'burung', label: 'Burung', icon: '🐥', bg: '#FEF9C3', border: '#EAB308'},
  {id: 'koala', label: 'Koala', icon: '🐨', bg: '#E2E8F0', border: '#64748B'},
];

export const PROFILE_ACCENT_COLORS = [
  {id: 'sky', value: '#0EA5E9', label: 'Biru Langit'},
  {id: 'emerald', value: '#10B981', label: 'Hijau Daun'},
  {id: 'amber', value: '#F59E0B', label: 'Kuning Matahari'},
  {id: 'coral', value: '#F43F5E', label: 'Merah Stroberi'},
  {id: 'plum', value: '#8B5CF6', label: 'Ungu Anggur'},
];

export function getAvatarById(id: string): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === id) ?? AVATAR_OPTIONS[0];
}
