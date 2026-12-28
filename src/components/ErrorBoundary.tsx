import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isArabic =
        typeof document !== 'undefined' && document.documentElement.lang === 'ar';
      return (
        <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#111111] border border-white/15 p-8 space-y-5 text-center">
            <p className="text-xs font-mono text-[#F5B700]">VIP GYM UMM SALAL ALI</p>
            <h1 className="font-display text-3xl font-extrabold text-white">
              {isArabic ? 'حدث خطأ غير متوقع' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-[#D8D8D8] leading-relaxed">
              {isArabic
                ? 'نعتذر عن هذا الخلل المؤقت. يرجى تحديث الصفحة والمحاولة مرة أخرى.'
                : 'A temporary display error occurred. Please reload the page and try again.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center px-6 py-3 text-sm font-bold bg-[#E11D2E] text-white hover:bg-[#f02e3f] transition-colors"
            >
              {isArabic ? 'إعادة تحميل الصفحة' : 'Reload Page'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
