import React from 'react';
import { Skeleton } from '../ui/skeleton';

const SkeletonCard = () => {
    return (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div className="flex items-center space-x-4 p-4">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            </div>
            <div className="p-4">
                <Skeleton className="h-8 w-full" />
            </div>
        </div>
    );
};

export default SkeletonCard;
