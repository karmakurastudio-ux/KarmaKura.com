import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class SanctuaryErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Sanctuary boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F4EE] dark:bg-[#121110] text-stone-900 dark:text-stone-100">
          <div className="max-w-md w-full p-6 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-4">
            <h1 className="font-display text-2xl font-semibold">Karmakura</h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              A temporary synchronization issue occurred. Reload to restore your sanctuary cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110] min-h-[42px]"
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
