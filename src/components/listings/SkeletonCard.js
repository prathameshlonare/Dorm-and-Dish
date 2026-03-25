import React from 'react';
import { Skeleton } from '../ui/skeleton';

const SkeletonCard = () => {
    return (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <Skeleton className="w-full h-48 rounded-none" />
            <div className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </div>
    );
};

export default SkeletonCard;
