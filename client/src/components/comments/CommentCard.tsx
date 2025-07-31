import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { he, enUS } from 'date-fns/locale';
import { Edit2, Trash2, Reply, MoreHorizontal, Flag, AlertTriangle, CheckCircle, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/useTranslation';
import type { IComment, CommentType } from '@/types/comments';

interface CommentCardProps {
  comment: IComment;
  onReply: () => void;
  onEdit: (content: string) => void;
  onDelete: () => void;
  isReply?: boolean;
}

const getCommentTypeIcon = (type: CommentType) => {
  switch (type) {
    case 'comment':
      return <MessageCircle className="w-4 h-4 text-blue-400" />;
    case 'decision':
      return <CheckCircle className="w-4 h-4 text-green-400" />;
    case 'issue':
      return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
    case 'risk':
      return <Flag className="w-4 h-4 text-red-400" />;
  }
};

const getCommentTypeColor = (type: CommentType) => {
  switch (type) {
    case 'comment':
      return 'border-blue-400/30 bg-blue-400/5';
    case 'decision':
      return 'border-green-400/30 bg-green-400/5';
    case 'issue':
      return 'border-yellow-400/30 bg-yellow-400/5';
    case 'risk':
      return 'border-red-400/30 bg-red-400/5';
  }
};

export default function CommentCard({ comment, onReply, onEdit, onDelete, isReply = false }: CommentCardProps) {
  const { t, isRTL } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [showActions, setShowActions] = useState(false);

  const handleSaveEdit = () => {
    if (editContent.trim() !== comment.content) {
      onEdit(editContent.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditContent(comment.content);
    setIsEditing(false);
  };

  const formatDate = (date: Date) => {
    return formatDistanceToNow(date, {
      addSuffix: true,
      locale: isRTL ? he : enUS
    });
  };

  const renderMentions = (content: string) => {
    // Simple mention parsing - in production, use a proper mention parser
    return content.replace(/@(\w+)/g, '<span class="text-blue-400 bg-blue-400/10 px-1 rounded">@$1</span>');
  };

  return (
    <div 
      className={`group p-4 rounded-lg border ${getCommentTypeColor(comment.type)} hover:bg-surface-100/10 transition-colors ${
        isReply ? 'bg-surface-50/5' : ''
      }`}
      style={{ direction: isRTL ? 'rtl' : 'ltr' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
            {comment.author.name.charAt(0).toUpperCase()}
          </div>
          
          {/* Author and metadata */}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-200 text-sm">
                {comment.author.name}
              </span>
              {getCommentTypeIcon(comment.type)}
              <span className="text-xs text-slate-400">
                {formatDate(comment.createdAt)}
              </span>
              {comment.updatedAt && comment.updatedAt > comment.createdAt && (
                <span className="text-xs text-slate-500">
                  {isRTL ? '(נערך)' : '(edited)'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowActions(!showActions)}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-slate-400 hover:text-slate-200"
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>

          {showActions && (
            <div className="absolute top-8 right-0 bg-surface-200 border border-surface-300 rounded-lg shadow-lg py-2 z-10 min-w-[120px]">
              <button
                onClick={() => {
                  onReply();
                  setShowActions(false);
                }}
                className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-surface-300 flex items-center gap-2"
              >
                <Reply className="w-4 h-4" />
                {isRTL ? 'השב' : 'Reply'}
              </button>
              <button
                onClick={() => {
                  setIsEditing(true);
                  setShowActions(false);
                }}
                className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-surface-300 flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                {isRTL ? 'ערוך' : 'Edit'}
              </button>
              <button
                onClick={() => {
                  onDelete();
                  setShowActions(false);
                }}
                className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {isRTL ? 'מחק' : 'Delete'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mb-3">
        {isEditing ? (
          <div className="space-y-3">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="bg-surface-200/50 border-surface-300/50 text-slate-200 resize-y min-h-[80px]"
              placeholder={isRTL ? 'ערוך את ההערה...' : 'Edit your comment...'}
            />
            <div className="flex items-center gap-2">
              <Button
                onClick={handleSaveEdit}
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isRTL ? 'שמור' : 'Save'}
              </Button>
              <Button
                onClick={handleCancelEdit}
                variant="outline"
                size="sm"
                className="border-slate-600 text-slate-300"
              >
                {isRTL ? 'ביטול' : 'Cancel'}
              </Button>
            </div>
          </div>
        ) : (
          <div 
            className="text-slate-300 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMentions(comment.content) }}
          />
        )}
      </div>

      {/* Mentions */}
      {comment.mentions && comment.mentions.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{isRTL ? 'מוזכרים:' : 'Mentions:'}</span>
            {comment.mentions.map(mention => (
              <span key={mention} className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                @{mention}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Attachments */}
      {comment.attachments && comment.attachments.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-slate-400 mb-2">
            {isRTL ? 'קבצים מצורפים:' : 'Attachments:'}
          </div>
          <div className="flex flex-wrap gap-2">
            {comment.attachments.map((attachment, index) => (
              <div key={index} className="bg-surface-200/50 border border-surface-300/50 rounded p-2 text-xs text-slate-300">
                📎 {attachment.split('/').pop()}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-surface-200/20">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReply}
            className="text-slate-400 hover:text-slate-200 p-1"
          >
            <Reply className="w-4 h-4 mr-1" />
            {isRTL ? 'השב' : 'Reply'}
          </Button>
        </div>

        {/* Reactions */}
        <div className="flex items-center gap-1">
          {comment.reactions && Object.entries(comment.reactions).map(([emoji, users]) => (
            <button
              key={emoji}
              className="flex items-center gap-1 px-2 py-1 rounded bg-surface-200/50 hover:bg-surface-200/80 text-xs"
            >
              <span>{emoji}</span>
              <span className="text-slate-400">{users.length}</span>
            </button>
          ))}
          
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-200 p-1 text-sm"
          >
            😀
          </Button>
        </div>
      </div>
    </div>
  );
}