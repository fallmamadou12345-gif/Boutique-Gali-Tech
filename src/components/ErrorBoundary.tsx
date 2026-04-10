import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Une erreur inattendue s'est produite.";
      let errorDetails = "";
      
      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error) {
            errorMessage = "Erreur de permission ou d'accès aux données.";
            errorDetails = parsed.error;
          }
        }
      } catch (e) {
        // Not a JSON error message
        errorDetails = this.state.error?.message || "";
      }

      return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-red-100 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
              ⚠️
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Oups !</h2>
            <p className="text-gray-600 mb-4">{errorMessage}</p>
            {errorDetails && (
              <div className="bg-gray-100 p-3 rounded text-sm text-gray-700 text-left overflow-auto max-h-32 mb-4">
                <code>{errorDetails}</code>
              </div>
            )}
            <button
              onClick={() => window.location.reload()}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Recharger la page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
