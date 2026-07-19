import React, { useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Star, ThumbsUp, ThumbsDown, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { formatDistanceToNow } from 'date-fns';

const ReviewCard = ({ review, currentUser, onEdit, onDelete, onVote }) => {
    const [voted, setVoted] = useState(null); // 'helpful' or 'not_helpful'
    
    // Safety checks
    if (!review) return null;

    const { 
        review_id, user_id, rating, text, created_at, 
        edited, helpful_count, not_helpful_count 
    } = review;

    const isAuthor = currentUser?.id === user_id;
    const isAdmin = currentUser?.groups?.includes('admin');
    
    // Check if within 24 hours for edit capability
    const createdDate = new Date(created_at);
    const isWithin24Hours = (new Date() - createdDate) < (24 * 60 * 60 * 1000);
    const canEdit = isAuthor && isWithin24Hours;
    const canDelete = isAuthor || isAdmin;

    const handleVote = (type) => {
        if (!currentUser) return; // Must be logged in to vote
        if (voted) return; // Only one vote per session for MVP simplicity
        
        setVoted(type);
        onVote(review_id, type === 'helpful');
    };

    // Render stars helper
    const renderStars = () => {
        return (
            <div className="flex items-center space-x-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-4 h-4 ${
                            star <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-transparent text-slate-200'
                        }`}
                    />
                ))}
            </div>
        );
    };

    // Format date string safely
    const dateString = created_at ? formatDistanceToNow(new Date(created_at), { addSuffix: true }) : 'Recently';

    return (
        <Card className="mb-4 overflow-hidden border-slate-200 shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                    {/* User Info & Rating */}
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border border-slate-100">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                                {user_id ? user_id.substring(0, 2).toUpperCase() : 'U'}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-slate-900 text-sm">Student</span>
                                <span className="text-xs text-slate-500">• {dateString} {edited && '(edited)'}</span>
                            </div>
                            <div className="mt-0.5">{renderStars()}</div>
                        </div>
                    </div>

                    {/* Actions Menu (Edit/Delete) */}
                    {(canEdit || canDelete) && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 -mr-2">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {canEdit && (
                                    <DropdownMenuItem onClick={() => onEdit(review)}>
                                        <Edit2 className="h-4 w-4 mr-2" /> Edit Review
                                    </DropdownMenuItem>
                                )}
                                {canDelete && (
                                    <DropdownMenuItem onClick={() => onDelete(review_id)} className="text-red-600 focus:text-red-600">
                                        <Trash2 className="h-4 w-4 mr-2" /> Delete Review
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>

                {/* Review Text */}
                {text && (
                    <p className="text-slate-700 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
                        {text}
                    </p>
                )}

                {/* Helpful Actions */}
                <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-slate-500 font-medium">Was this helpful?</span>
                    <div className="flex items-center gap-2">
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className={`h-7 px-2.5 text-xs gap-1.5 ${voted === 'helpful' ? 'bg-green-50 text-green-700 border-green-200' : 'text-slate-600'}`}
                            onClick={() => handleVote('helpful')}
                            disabled={voted !== null || !currentUser}
                        >
                            <ThumbsUp className="h-3 w-3" />
                            {helpful_count + (voted === 'helpful' ? 1 : 0)}
                        </Button>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className={`h-7 px-2.5 text-xs gap-1.5 ${voted === 'not_helpful' ? 'bg-red-50 text-red-700 border-red-200' : 'text-slate-600'}`}
                            onClick={() => handleVote('not_helpful')}
                            disabled={voted !== null || !currentUser}
                        >
                            <ThumbsDown className="h-3 w-3" />
                            {not_helpful_count + (voted === 'not_helpful' ? 1 : 0)}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default ReviewCard;