'use client';

import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-green-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6 max-w-sm text-center">
            <p className="text-lg font-semibold text-green-800 mb-2">Something went wrong</p>
            <p className="text-sm text-gray-500 mb-4">Your data is safe. Try reloading the app.</p>
            <button
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
              className="px-6 py-3 bg-green-600 text-white rounded-xl font-medium active:bg-green-700"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
