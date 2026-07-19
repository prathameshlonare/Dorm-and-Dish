import React from 'react';
import { Skeleton } from '../ui/skeleton';
import { Avatar } from '../ui/avatar';

const MessDetailSkeleton = () => {
    return (
        <div className="space-y-6">
            {/* Image Skeleton */}
            <div className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>

            {/* Content Skeleton */}
            <div className="space-y-4">
                {/* Title and Rating */}
                <div className="flex items-start gap-4">
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-3 w-3" />
                            <Skeleton className="h-3 w-10" />
                        </div>
                    </div>
                    <div className="shrink-0">
                        <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                </div>

                {/* Cuisine Type and Timings */}
                <div className="flex items-start gap-4">
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/2" />
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-3 w-3" />
                            <Skeleton className="h-3 w-10" />
                        </div>
                    </div>
                    <div className="shrink-0 space-y-2">
                        <Skeleton className="h-3 w-6" />
                        <Skeleton className="h-3 w-6" />
                    </div>
                </div>

                {/* Facilities */}
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-1/5" />
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <Skeleton className="h-4" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                </div>

                {/* Map */}
                <div className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>

                {/* Owner Info */}
                <div className="space-y-2">
                    <div className="flex items-start gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <div className="space-y-1">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-1/3" />
                            <Skeleton className="h-4 w-1/4" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessDetailSkeleton;