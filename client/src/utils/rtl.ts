export const rtlClasses = {
  container: 'rtl-container',
  flexReverse: 'rtl-flex-reverse',
  spaceReverse: 'rtl-space-reverse',
  textRight: 'rtl-text-right',
  borderRight: 'rtl-border-right',
  paddingRight: 'rtl-padding-right',
  marginRight: 'rtl-margin-right',
  iconFlip: 'rtl-icon-flip',
  form: 'rtl-form',
  nav: 'rtl-nav',
};

export const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'planning': 'בתכנון',
    'development': 'בפיתוח',
    'testing': 'בבדיקות',
    'completed': 'הושלם',
    'pending': 'ממתין',
    'in-progress': 'בעבודה',
    'low': 'נמוך',
    'medium': 'בינוני',
    'high': 'גבוה',
    'urgent': 'דחוף',
  };
  
  return statusMap[status] || status;
};

export const getPriorityColor = (priority: string) => {
  const colorMap: Record<string, string> = {
    'low': 'bg-green-500',
    'medium': 'bg-yellow-500',
    'high': 'bg-orange-500',
    'urgent': 'bg-red-500',
  };
  
  return colorMap[priority] || 'bg-gray-500';
};

export const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'planning': 'bg-blue-500',
    'development': 'bg-purple-500',
    'testing': 'bg-orange-500',
    'completed': 'bg-green-500',
    'pending': 'bg-yellow-500',
    'in-progress': 'bg-blue-500',
  };
  
  return colorMap[status] || 'bg-gray-500';
};
