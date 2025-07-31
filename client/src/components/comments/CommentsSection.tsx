import { useState, useMemo } from 'react';
import { MessageSquare, Plus, Filter, Search, Bell, Send, Reply, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import { useComments } from '@/hooks/useComments';
import CommentCard from './CommentCard';
import CommentForm from './CommentForm';
import { LoadingSpinner } from '@/components/common/LoadingStates';
import type { IProject } from '@/types';
import type { CommentType, CommentFilters } from '@/types/comments';

interface CommentsSectionProps {
  project: IProject;
  isOpen: boolean;
  onClose: () => void;
}

const commentTypes: { value: CommentType; label: { hebrew: string; english: string }; color: string }[] = [
  { value: 'comment', label: { hebrew: 'הערה', english: 'Comment' }, color: 'text-blue-400' },
  { value: 'decision', label: { hebrew: 'החלטה', english: 'Decision' }, color: 'text-green-400' },
  { value: 'issue', label: { hebrew: 'בעיה', english: 'Issue' }, color: 'text-yellow-400' },
  { value: 'risk', label: { hebrew: 'סיכון', english: 'Risk' }, color: 'text-red-400' },
];

export default function CommentsSection({ project, isOpen, onClose }: CommentsSectionProps) {
  const { t, isRTL } = useTranslation();
  const { 
    comments, 
    isLoading, 
    addComment, 
    updateComment, 
    deleteComment,
    getCommentsByProject,
    getUnreadCount 
  } = useComments();

  const [showForm, setShowForm] = useState(false);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [filters, setFilters] = useState<CommentFilters>({});
  const [searchQuery, setSearchQuery] = useState('');

  const projectComments = useMemo(() => {
    let filtered = getCommentsByProject(project.id);

    // Apply filters
    if (filters.type) {
      filtered = filtered.filter(c => c.type === filters.type);
    }
    if (filters.author) {
      filtered = filtered.filter(c => c.author.name.toLowerCase().includes(filters.author!.toLowerCase()));
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c => 
        c.content.toLowerCase().includes(query) ||
        c.author.name.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [comments, project.id, filters, searchQuery, getCommentsByProject]);

  // Separate top-level comments and replies
  const topLevelComments = projectComments.filter(c => !c.parentId);
  const replies = projectComments.filter(c => c.parentId);

  const getRepliesForComment = (commentId: string) => {
    return replies.filter(r => r.parentId === commentId);
  };

  const unreadCount = getUnreadCount(project.id);

  const handleAddComment = (content: string, type: CommentType, mentions: string[]) => {
    addComment({
      projectId: project.id,
      parentId: replyToId || undefined,
      content,
      type,
      mentions,
      author: {
        name: 'Current User', // In real app, get from auth
        email: 'user@example.com'
      }
    });
    setShowForm(false);
    setReplyToId(null);
  };

  const handleReply = (commentId: string) => {
    setReplyToId(commentId);
    setShowForm(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Comments Panel */}
      <div 
        className={`relative w-full max-w-2xl bg-gradient-to-br from-surface-100/95 to-surface-200/95 backdrop-blur-xl border-l border-surface-200/50 shadow-2xl overflow-hidden comments-panel ${
          isRTL ? 'mr-auto' : 'ml-auto'
        }`}
        onClick={(e) => e.stopPropagation()}
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-surface-200/50 bg-surface-200/30">
          <div className="flex items-center gap-3">
            <div className="relative">
              <MessageSquare className="w-6 h-6 text-blue-400" />
              {unreadCount > 0 && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-bold">{unreadCount}</span>
                </div>
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100 font-rubik">
                {isRTL ? 'הערות והחלטות' : 'Comments & Decisions'}
              </h2>
              <p className="text-sm text-slate-400">
                {isRTL ? project.title.hebrew : project.title.english}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              {isRTL ? 'הוסף' : 'Add'}
            </Button>
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200"
              size="sm"
            >
              ✕
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-surface-200/50 bg-surface-100/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder={isRTL ? 'חיפוש בהערות...' : 'Search comments...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-surface-200/50 border-surface-300/50 text-slate-200"
              />
            </div>

            {/* Type Filter */}
            <Select 
              value={filters.type || 'all'} 
              onValueChange={(value) => setFilters(prev => ({ 
                ...prev, 
                type: value === 'all' ? null : value as CommentType 
              }))}
            >
              <SelectTrigger className="bg-surface-200/50 border-surface-300/50 text-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-200 border-surface-300">
                <SelectItem value="all" className="text-slate-200">
                  {isRTL ? 'כל הסוגים' : 'All Types'}
                </SelectItem>
                {commentTypes.map(type => (
                  <SelectItem key={type.value} value={type.value} className="text-slate-200">
                    <span className={type.color}>
                      {isRTL ? type.label.hebrew : type.label.english}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Author Filter */}
            <Input
              placeholder={isRTL ? 'מחבר...' : 'Author...'}
              value={filters.author || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                author: e.target.value || null 
              }))}
              className="bg-surface-200/50 border-surface-300/50 text-slate-200"
            />
          </div>
        </div>

        {/* Comment Form */}
        {showForm && (
          <div className="p-4 border-b border-surface-200/50 bg-blue-500/5">
            <CommentForm
              onSubmit={handleAddComment}
              onCancel={() => {
                setShowForm(false);
                setReplyToId(null);
              }}
              isReply={!!replyToId}
              placeholder={
                replyToId 
                  ? (isRTL ? 'כתוב תגובה...' : 'Write a reply...')
                  : (isRTL ? 'הוסף הערה או החלטה...' : 'Add a comment or decision...')
              }
            />
          </div>
        )}

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {isLoading && (
            <div className="flex justify-center py-8">
              <LoadingSpinner />
            </div>
          )}

          {!isLoading && topLevelComments.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-slate-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-300 mb-2">
                {isRTL ? 'אין הערות עדיין' : 'No comments yet'}
              </h3>
              <p className="text-slate-400">
                {isRTL ? 
                  'התחל דיון על ידי הוספת הערה ראשונה' : 
                  'Start the discussion by adding the first comment'
                }
              </p>
            </div>
          )}

          {topLevelComments.map(comment => (
            <div key={comment.id} className="space-y-3">
              <CommentCard
                comment={comment}
                onReply={() => handleReply(comment.id)}
                onEdit={(content) => updateComment(comment.id, { content })}
                onDelete={() => deleteComment(comment.id)}
              />
              
              {/* Replies */}
              {getRepliesForComment(comment.id).map(reply => (
                <div key={reply.id} className={`${isRTL ? 'mr-8' : 'ml-8'} border-l-2 border-blue-500/30 pl-4`}>
                  <CommentCard
                    comment={reply}
                    onReply={() => handleReply(comment.id)}
                    onEdit={(content) => updateComment(reply.id, { content })}
                    onDelete={() => deleteComment(reply.id)}
                    isReply
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Footer Stats */}
        <div className="p-4 border-t border-surface-200/50 bg-surface-200/30">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <div>
              {isRTL ? 
                `${projectComments.length} הערות סה״כ` :
                `${projectComments.length} total comments`
              }
            </div>
            <div className="flex items-center gap-4">
              {commentTypes.map(type => {
                const count = projectComments.filter(c => c.type === type.value).length;
                return count > 0 ? (
                  <div key={type.value} className="flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full bg-current ${type.color}`} />
                    <span>{count}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}