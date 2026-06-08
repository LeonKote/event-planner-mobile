export const getAvatarUrl = (avatarUrl?: string | null, firstName?: string | null, lastName?: string | null): string => {
  if (avatarUrl) {
    if (avatarUrl.startsWith('http')) return avatarUrl;
    return `https://cpbeventplanner.ru${avatarUrl}`;
  }
  const name = `${firstName || ''} ${lastName || ''}`.trim() || 'U';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1F2937&color=F3F4F6`;
};
