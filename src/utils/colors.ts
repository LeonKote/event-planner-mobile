export const getEventTypeColor = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes('хакатон')) return '#7A0CA8'; // Purple
  if (t.includes('лекци')) return '#1976D2'; // Blue
  if (t.includes('пп')) return '#388E3C'; // Green
  if (t.includes('спецкурс')) return '#E64A19'; // Deep Orange
  if (t.includes('практика')) return '#F57C00'; // Orange
  if (t.includes('карьерное')) return '#C2298A'; // Pink
  return '#1976D2'; // Default
};

export const getEventTypeBg = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes('хакатон')) return '#F9F5FF';
  if (t.includes('лекци')) return '#F0F7FF';
  if (t.includes('пп')) return '#F0FDF4';
  if (t.includes('спецкурс')) return '#FFF7F5';
  if (t.includes('практика')) return '#FFF9F0';
  if (t.includes('карьерное')) return '#FFF5F9';
  return '#F0F7FF'; // Default
};
