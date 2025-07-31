// Date utilities for roadmap calculations

export const getMonthIndex = (date: Date): number => {
  return date.getMonth(); // 0-11 for Jan-Dec
};

export const getTaskMonthPosition = (task: { startDate?: Date; endDate?: Date }): {
  startMonth: number;
  endMonth: number;
  span: number;
} => {
  const currentYear = new Date().getFullYear();
  
  // Default to current month if no dates provided
  const defaultMonth = new Date().getMonth();
  
  const startDate = task.startDate || new Date(currentYear, defaultMonth);
  const endDate = task.endDate || startDate;
  
  const startMonth = getMonthIndex(startDate);
  const endMonth = getMonthIndex(endDate);
  
  // Calculate span (number of months the task covers)
  let span = 1;
  if (startDate && endDate) {
    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();
    
    if (startYear === endYear) {
      span = Math.max(1, endMonth - startMonth + 1);
    } else {
      // Handle cross-year tasks (simplified for current year view)
      span = Math.max(1, endMonth - startMonth + 1);
    }
  }
  
  return {
    startMonth,
    endMonth,
    span: Math.min(span, 12 - startMonth) // Don't exceed grid bounds
  };
};

export const shouldShowTaskInMonth = (task: { startDate?: Date; endDate?: Date }, monthIndex: number): boolean => {
  const { startMonth, endMonth } = getTaskMonthPosition(task);
  return monthIndex >= startMonth && monthIndex <= endMonth;
};

export const getTasksForMonth = (tasks: Array<{ startDate?: Date; endDate?: Date }>, monthIndex: number) => {
  return tasks.filter(task => shouldShowTaskInMonth(task, monthIndex));
};