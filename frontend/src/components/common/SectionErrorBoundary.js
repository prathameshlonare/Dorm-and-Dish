import React, { Component } from 'react';
import { Button } from '../ui/button';

export class SectionErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Section error:", error, errorInfo);
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-6 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-center">
                        <h3 className="text-lg font-semibold text-red-800 mb-2">
                            {this.props.fallbackTitle || 'Something went wrong'}
                        </h3>
                        <p className="text-sm text-red-600 mb-4">
                            {this.props.fallbackMessage || 'This section failed to load. Please try again.'}
                        </p>
                        {this.props.onError && this.props.onError(this.state.error)}
                        <Button 
                            onClick={this.handleRetry}
                            variant="outline"
                            className="border-red-300 text-red-700 hover:bg-red-100"
                        >
                            Try Again
                        </Button>
                    </div>
                    {process.env.NODE_ENV === 'development' && this.state.error && (
                        <pre className="mt-4 text-xs text-red-600 bg-red-100 p-2 rounded overflow-auto max-h-32">
                            {this.state.error.toString()}
                        </pre>
                    )}
                </div>
            );
        }

        return this.props.children;
    }
}

export default SectionErrorBoundary;