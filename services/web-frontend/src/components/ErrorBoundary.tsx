import { Component, type ContextType, type ErrorInfo, type ReactNode } from "react";
import { I18nContext } from "../i18n/context";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  static contextType = I18nContext;
  declare context: ContextType<typeof I18nContext>;
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary]", error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="page" style={{ padding: "2rem", maxWidth: "600px" }}>
          <h1>{this.context.t("state.crashTitle")}</h1>
          <p style={{ color: "#e74c3c", marginBottom: "1rem" }}>
            {this.state.error.message}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
          >
            {this.context.t("state.retry")}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
