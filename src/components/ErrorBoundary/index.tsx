import React from "react";

type FallbackProps = { error: Error; reset: () => void };

type RawProps =
  | {
      fallback: React.ReactNode;
      onError?: (e: Error, info: React.ErrorInfo) => void;
      onReset?: () => void;
    }
  | {
      FallbackComponent: React.ComponentType<FallbackProps>;
      onError?: (e: Error, info: React.ErrorInfo) => void;
      onReset?: () => void;
    };

type State = { error: Error | null };

type Props = React.PropsWithChildren<RawProps>

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // 在这里做日志上报
    this.props.onError?.(error, info);
  }

  reset = ()=>{
    this.setState({error:null});
    this.props.onReset?.()
  }

  render() {
    if(this.state.error) {
        if('FallbackComponent' in this.props) {
            const F = this.props.FallbackComponent
            return <F error={this.state.error} reset={this.reset}></F>
        }
        return this.props.fallback
    }
    return this.props.children
  }
}
