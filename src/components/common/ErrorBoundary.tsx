import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Intentionally silent in client console
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center bg-[#F3F6FA] px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#DCE3EC] p-8 rounded-md text-center">
            <h1 className="text-2xl font-semibold text-[#0B192C] mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#3D4E63] mb-6 leading-relaxed">
              We encountered an unexpected display issue. Please reload the page or return to the Gulf Minerals homepage.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 text-sm font-medium bg-[#0B284D] text-white rounded hover:bg-[#061A33] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 text-sm font-medium border border-[#DCE3EC] text-[#0B284D] rounded hover:bg-[#F3F6FA] transition-colors"
              >
                Return Home
              </a>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
