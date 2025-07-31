import { format, formatDistanceToNow, isToday, isTomorrow, addDays } from 'date-fns';
import { he } from 'date-fns/locale';

export const formatDate = (date: Date, formatStr: string = 'dd/MM/yyyy') => {
  return format(date, formatStr, { locale: he });
};

export const formatDateTime = (date: Date) => {
  return format(date, 'dd/MM/yyyy HH:mm', { locale: he });
};

export const formatRelativeTime = (date: Date) => {
  if (isToday(date)) {
    return `היום, ${format(date, 'HH:mm')}`;
  }
  
  if (isTomorrow(date)) {
    return `מחר, ${format(date, 'HH:mm')}`;
  }
  
  return formatDistanceToNow(date, { 
    addSuffix: true, 
    locale: he 
  });
};

export const getHebrewDayName = (date: Date) => {
  const days = [
    'ראשון',
    'שני', 
    'שלישי',
    'רביעי',
    'חמישי',
    'שישי',
    'שבת'
  ];
  
  return `יום ${days[date.getDay()]}`;
};

export const isOverdue = (date: Date) => {
  return date < new Date();
};

export const isDueSoon = (date: Date, days: number = 2) => {
  const soon = addDays(new Date(), days);
  return date <= soon && date >= new Date();
};
