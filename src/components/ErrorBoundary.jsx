import React from 'react';
import { AlertTriangle, RotateCcw, Home } from './Icons';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    if (this.props.resetKey !== prevProps.resetKey && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { label, isGlobal, onBackHome } = this.props;
    return (
      <div className={`${isGlobal ? 'min-h-screen bg-[#F4F6F9] flex items-center justify-center p-4' : 'py-8 px-4'}`}>
        <div className="max-w-lg mx-auto bg-white border-2 border-red-200 rounded-3xl p-6 shadow-md text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-black text-[#1B263B]">
              Đã xảy ra lỗi khi hiển thị {label || 'trò chơi'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Hệ thống đã tự động cô lập sự cố để không làm mất điểm số của bạn. Vui lòng bấm nút bên dưới để tải lại.
            </p>
          </div>
          {this.state.error?.message && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-mono text-red-700 break-words text-left">
              {this.state.error.message}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <RotateCcw className="w-4 h-4" /> Thử lại / Tải lại game
            </button>
            {onBackHome && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  onBackHome();
                }}
                className="bg-slate-100 hover:bg-slate-200 text-[#1B263B] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Home className="w-4 h-4" /> Về Trang chủ
              </button>
            )}
            {isGlobal && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-[#1B263B] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Tải lại trang
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
