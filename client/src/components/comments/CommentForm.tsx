import { useState } from 'react';
import { Send, X, AtSign, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTranslation } from '@/hooks/useTranslation';
import type { CommentType } from '@/types/comments';

interface CommentFormProps {
  onSubmit: (content: string, type: CommentType, mentions: string[]) => void;
  onCancel: () => void;
  isReply?: boolean;
  placeholder?: string;
  initialType?: CommentType;
}

const commentTypes: { value: CommentType; label: { hebrew: string; english: string }; icon: string }[] = [
  { value: 'comment', label: { hebrew: 'הערה', english: 'Comment' }, icon: '💬' },
  { value: 'decision', label: { hebrew: 'החלטה', english: 'Decision' }, icon: '✅' },
  { value: 'issue', label: { hebrew: 'בעיה', english: 'Issue' }, icon: '⚠️' },
  { value: 'risk', label: { hebrew: 'סיכון', english: 'Risk' }, icon: '🚨' },
];

// Mock team members - in real app, fetch from API
const teamMembers = [
  { name: 'דני כהן', email: 'danny@example.com' },
  { name: 'שרה לוי', email: 'sarah@example.com' },
  { name: 'מיכל אברהם', email: 'michal@example.com' },
  { name: 'יוסי דוד', email: 'yossi@example.com' },
];

export default function CommentForm({ 
  onSubmit, 
  onCancel, 
  isReply = false, 
  placeholder,
  initialType = 'comment' 
}: CommentFormProps) {
  const { t, isRTL } = useTranslation();
  const [content, setContent] = useState('');
  const [type, setType] = useState<CommentType>(initialType);
  const [showMentions, setShowMentions] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);

  const handleSubmit = () => {
    if (!content.trim()) return;

    // Extract mentions from content
    const mentionMatches = content.match(/@(\w+)/g) || [];
    const mentions = mentionMatches.map(match => match.substring(1));

    onSubmit(content.trim(), type, mentions);
    setContent('');
    setType('comment');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      onCancel();
    }
    if (e.key === '@') {
      setShowMentions(true);
      setCursorPosition((e.target as HTMLTextAreaElement).selectionStart);
    }
  };

  const insertMention = (member: { name: string; email: string }) => {
    const beforeCursor = content.substring(0, cursorPosition);
    const afterCursor = content.substring(cursorPosition);
    const newContent = beforeCursor + `@${member.name} ` + afterCursor;
    setContent(newContent);
    setShowMentions(false);
  };

  const selectedTypeConfig = commentTypes.find(t => t.value === type);

  return (
    <div className="space-y-4" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      {/* Type selector (hidden for replies) */}
      {!isReply && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-300 font-medium">
            {isRTL ? 'סוג:' : 'Type:'}
          </span>
          <Select value={type} onValueChange={(value: CommentType) => setType(value)}>
            <SelectTrigger className="w-40 bg-surface-200/50 border-surface-300/50 text-slate-200">
              <div className="flex items-center gap-2">
                <span>{selectedTypeConfig?.icon}</span>
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-surface-200 border-surface-300">
              {commentTypes.map(commentType => (
                <SelectItem key={commentType.value} value={commentType.value} className="text-slate-200">
                  <div className="flex items-center gap-2">
                    <span>{commentType.icon}</span>
                    <span>{isRTL ? commentType.label.hebrew : commentType.label.english}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Content input */}
      <div className="relative">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || (isRTL ? 'כתוב הערה...' : 'Write a comment...')}
          className="bg-surface-200/50 border-surface-300/50 text-slate-200 resize-y min-h-[100px] pr-12"
          rows={4}
        />

        {/* Mention suggestions */}
        {showMentions && (
          <div className="absolute top-full left-0 right-0 bg-surface-200 border border-surface-300 rounded-lg shadow-lg mt-1 max-h-40 overflow-y-auto z-10">
            <div className="p-2 text-xs text-slate-400 border-b border-surface-300">
              {isRTL ? 'בחר איש צוות למינציה:' : 'Select team member to mention:'}
            </div>
            {teamMembers.map(member => (
              <button
                key={member.email}
                onClick={() => insertMention(member)}
                className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-surface-300 flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                  {member.name.charAt(0)}
                </div>
                <div>
                  <div className="font-medium">{member.name}</div>
                  <div className="text-xs text-slate-400">{member.email}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Mention trigger button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowMentions(!showMentions)}
          className="absolute top-2 right-2 p-1 text-slate-400 hover:text-slate-200"
          title={isRTL ? 'הוסף מינציה' : 'Add mention'}
        >
          <AtSign className="w-4 h-4" />
        </Button>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-200 p-2"
            title={isRTL ? 'צרף קובץ' : 'Attach file'}
          >
            <Paperclip className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            {isRTL ? 'ביטול' : 'Cancel'}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {isReply ? (isRTL ? 'השב' : 'Reply') : (isRTL ? 'פרסם' : 'Post')}
          </Button>
        </div>
      </div>

      {/* Helper text */}
      <div className="text-xs text-slate-400">
        {isRTL ? 
          'Ctrl+Enter לשליחה, @ למינציה, Esc לביטול' :
          'Ctrl+Enter to submit, @ to mention, Esc to cancel'
        }
      </div>
    </div>
  );
}