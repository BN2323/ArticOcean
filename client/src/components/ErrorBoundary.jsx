import { Component } from "react";
import StateMessage from "@/components/StateMessage";
import { Button } from "@/components/ui/button";

// Without this, any error while drawing a page leaves a blank white screen.
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="flex min-h-screen items-center justify-center">
        <StateMessage
          title="This page stopped working"
          action={
            <div className="flex gap-3">
              <Button onClick={() => window.location.reload()}>Reload</Button>
              <Button asChild variant="outline"><a href="/">Go to Home</a></Button>
            </div>
          }
        >
          Reload to try again. Drafts you were writing are kept.
        </StateMessage>
      </main>
    );
  }
}

export default ErrorBoundary;
