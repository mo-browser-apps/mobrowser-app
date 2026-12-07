import { useEffect } from "react";

import { FeedbackApp } from "@/components/feedback/feedback-app";
import { HomeApp } from "@/components/home/home-app";
import { SettingsApp } from "@/components/settings/settings-app";
import { useRoute } from "@/components/ui/router";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isMac } from "@/lib/platform";

// The provider stack lives here, once: tooltips and the toast outlet for both windows.
// Mount the app's data providers (stores, databases) around <HomeApp /> only, so the Settings
// window doesn't open them a second time. See .agents/skills/shadcn/rules/structure.md before
// adding another provider.
//
// Three windows load this renderer: the main window at `#/`, the Settings window
// (src/main/settings.ts) at `#/settings/<section>`, and Send Feedback (src/main/feedback.ts) at
// `#/feedback`.
function App() {
  const { segments } = useRoute();

  return (
    <TooltipProvider>
      <AppContent>
        {segments[0] === "settings" ? (
          <SettingsApp section={segments[1]} />
        ) : segments[0] === "feedback" ? (
          <FeedbackApp />
        ) : (
          <HomeApp />
        )}
      </AppContent>
      <Toaster />
    </TooltipProvider>
  );
}

function AppContent({ children }: { children: React.ReactNode }) {
  // Gates the macOS-only titlebar insets and drag regions in index.css.
  useEffect(() => {
    if (isMac) {
      document.documentElement.dataset.platform = "mac";
    }
  }, []);

  return children;
}

export default App
