import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0908] text-[#F5EFE8] flex items-center justify-center px-6">
          <div className="max-w-md text-center rounded-2xl bg-[#140F0D] border border-[#D4B07A]/25 p-8">
            <h1 className="font-editorial text-3xl text-[#E8D2B0] mb-3">
              Algo inesperado aconteceu
            </h1>
            <p className="text-sm text-[#B5A89B] mb-6 leading-relaxed">
              Ocorreu uma instabilidade temporária ao carregar os dados. Recarregue a página para
              continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-full text-sm font-medium champagne-btn cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
