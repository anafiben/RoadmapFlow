import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CalendarIcon, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useTranslation } from '@/hooks/useTranslation';
import { getStatusConfig } from '@/utils/statusConfig';
import type { IProject, Status } from '@/types';
import { useState } from 'react';

const ALL_STATUSES: Status[] = ['active', 'pending', 'planning', 'completed', 'hold', 'delayed'];
const ALL_PRIORITIES = ['high', 'medium', 'low'] as const;

const projectSchema = z.object({
  reqNumber: z.string()
    .min(1, 'REQ number is required')
    .regex(/^REQ\d{4}$/, 'REQ number must be in format REQ0000'),
  titleHebrew: z.string().min(1, 'Hebrew title is required'),
  titleEnglish: z.string().min(1, 'English title is required'),
  descriptionHebrew: z.string().min(1, 'Hebrew description is required'),
  descriptionEnglish: z.string().min(1, 'English description is required'),
  status: z.enum(['active', 'pending', 'planning', 'completed', 'hold', 'delayed']),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  tags: z.string().optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return data.startDate <= data.endDate;
  }
  return true;
}, {
  message: "End date must be after start date",
  path: ["endDate"],
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectFormProps {
  initialData?: Partial<IProject>;
  onSubmit: (data: ProjectFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function ProjectForm({ initialData, onSubmit, onCancel, isLoading }: ProjectFormProps) {
  const { t, isRTL } = useTranslation();
  const [tagInput, setTagInput] = useState('');

  const form = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      reqNumber: initialData?.reqNumber || '',
      titleHebrew: initialData?.title?.hebrew || '',
      titleEnglish: initialData?.title?.english || '',
      descriptionHebrew: initialData?.description?.hebrew || '',
      descriptionEnglish: initialData?.description?.english || '',
      status: initialData?.status || 'planning',
      priority: initialData?.priority || undefined,
      startDate: initialData?.startDate ? new Date(initialData.startDate) : undefined,
      endDate: initialData?.endDate ? new Date(initialData.endDate) : undefined,
      tags: initialData?.tags?.join(', ') || '',
    },
  });

  const handleSubmit = (data: ProjectFormData) => {
    onSubmit(data);
  };

  return (
    <div className={`space-y-6 ${isRTL ? 'text-right' : 'text-left'}`}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* REQ Number */}
          <FormField
            control={form.control}
            name="reqNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-200 font-medium">
                  {isRTL ? 'מספר REQ' : 'REQ Number'}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="REQ0001"
                    {...field}
                    className="bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400"
                  />
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          {/* Titles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="titleHebrew"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-200 font-medium">
                    {isRTL ? 'כותרת בעברית' : 'Hebrew Title'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={isRTL ? 'הכנס כותרת בעברית' : 'Enter Hebrew title'}
                      {...field}
                      className="bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400"
                      dir="rtl"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="titleEnglish"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-200 font-medium">
                    {isRTL ? 'כותרת באנגלית' : 'English Title'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={isRTL ? 'הכנס כותרת באנגלית' : 'Enter English title'}
                      {...field}
                      className="bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400"
                      dir="ltr"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
          </div>

          {/* Descriptions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="descriptionHebrew"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-200 font-medium">
                    {isRTL ? 'תיאור בעברית' : 'Hebrew Description'}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={isRTL ? 'הכנס תיאור מפורט בעברית' : 'Enter detailed Hebrew description'}
                      rows={4}
                      {...field}
                      className="bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400 resize-none"
                      dir="rtl"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="descriptionEnglish"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-200 font-medium">
                    {isRTL ? 'תיאור באנגלית' : 'English Description'}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={isRTL ? 'הכנס תיאור מפורט באנגלית' : 'Enter detailed English description'}
                      rows={4}
                      {...field}
                      className="bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400 resize-none"
                      dir="ltr"
                    />
                  </FormControl>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
          </div>

          {/* Status and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-200 font-medium">
                    {t('status')}
                  </FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                        <SelectValue placeholder={t('status')} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-surface-200 border-surface-300">
                      {ALL_STATUSES.map((status) => {
                        const config = getStatusConfig(status);
                        return (
                          <SelectItem key={status} value={status} className="text-slate-200">
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: config.color }}
                              />
                              {isRTL ? config.label.hebrew : config.label.english}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-200 font-medium">
                    {isRTL ? 'עדיפות' : 'Priority'}
                  </FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                        <SelectValue placeholder={isRTL ? 'בחר עדיפות' : 'Select priority'} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-surface-200 border-surface-300">
                      {ALL_PRIORITIES.map((priority) => (
                        <SelectItem key={priority} value={priority} className="text-slate-200">
                          <span className={`px-2 py-1 rounded text-xs ${
                            priority === 'high' ? 'bg-red-500/20 text-red-300' :
                            priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                            'bg-green-500/20 text-green-300'
                          }`}>
                            {t(priority)}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-slate-200 font-medium">
                    {t('startDate')}
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={`bg-surface-200/50 border-surface-300/50 text-slate-200 hover:bg-surface-200/70 ${
                            !field.value && "text-slate-400"
                          }`}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>{isRTL ? 'בחר תاריך התחלה' : 'Pick start date'}</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-surface-200 border-surface-300" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="text-slate-200 font-medium">
                    {t('endDate')}
                  </FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={`bg-surface-200/50 border-surface-300/50 text-slate-200 hover:bg-surface-200/70 ${
                            !field.value && "text-slate-400"
                          }`}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>{isRTL ? 'בחר תאריך סיום' : 'Pick end date'}</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-surface-200 border-surface-300" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage className="text-red-400" />
                </FormItem>
              )}
            />
          </div>

          {/* Tags */}
          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-200 font-medium">
                  {t('tags')}
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={isRTL ? 'תגיות מופרדות בפסיק' : 'Tags separated by commas'}
                    {...field}
                    className="bg-surface-200/50 border-surface-300/50 text-slate-200 placeholder:text-slate-400"
                  />
                </FormControl>
                <FormMessage className="text-red-400" />
              </FormItem>
            )}
          />

          {/* Form Actions */}
          <div className="flex items-center gap-3 pt-4">
            <Button 
              type="submit" 
              disabled={isLoading}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {isLoading ? (isRTL ? 'שומר...' : 'Saving...') : 
               initialData ? (isRTL ? 'עדכן פרויקט' : 'Update Project') : 
               (isRTL ? 'צור פרויקט' : 'Create Project')}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              {isRTL ? 'ביטול' : 'Cancel'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}