import React from "react";
import { cn } from '../../lib/utils';

const StepProgress = ({ steps, currentStep }) => {
    return (
        <div className="flex justify-between items-center w-full max-w-2xl relative">
            {/* Lines between steps */}
            <div className="absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2 flex justify-between w-full px-1">
                {[...Array(steps - 1)].map((_, i) => (
                    <div
                        key={i}
                        className={cn(
                            "h-1 w-full rounded-full",
                            i < currentStep ? "bg-green-600" : "bg-gray-300"
                        )}
                    />
                ))}
            </div>

            {/* Step circles */}
            {[...Array(steps)].map((_, i) => {
                const isCompleted = i < currentStep;
                const isActive = i === currentStep;
                return (
                    <div
                        key={i}
                        className="relative z-10 flex flex-col items-center"
                    >
                        <div
                            className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center border-2 text-sm font-medium transition-colors",
                                isCompleted
                                    ? "bg-green-600 text-white border-green-600"
                                    : isActive
                                        ? "bg-white text-green-600 border-green-600"
                                        : "bg-white text-gray-400 border-gray-300"
                            )}
                        >
                            {isCompleted ? "✓" : i + 1}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export { StepProgress };