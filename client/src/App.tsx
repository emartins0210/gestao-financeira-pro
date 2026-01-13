import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

const Financial = lazy(() => import("./pages/Financial"));
const Debts = lazy(() => import("./pages/Debts"));
const Vehicles = lazy(() => import("./pages/Vehicles"));
const Affiliates = lazy(() => import("./pages/Affiliates"));
const RegionalExpansion = lazy(() => import("./pages/RegionalExpansion"));
const LeadershipDashboard = lazy(() => import("./pages/LeadershipDashboard"));
const PMEDashboard = lazy(() => import("./pages/PMEDashboard"));
const Help = lazy(() => import("./pages/Help"));
const PlanSelection = lazy(() => import("./pages/PlanSelection"));
const Register = lazy(() => import("./pages/Register"));
const LearningCenter = lazy(() => import("./pages/LearningCenter"));

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="animate-spin w-8 h-8" />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path={"/login"} component={Login} />
      <Route path={"/register"}>
        <Suspense fallback={<LoadingFallback />}>
          <Register />
        </Suspense>
      </Route>
      <Route path={"\\"} component={Home} />
      <Route path={"/plans"}>
        <Suspense fallback={<LoadingFallback />}>
          <PlanSelection />
        </Suspense>
      </Route>
      <Route path={"/financial"}>
        <Suspense fallback={<LoadingFallback />}>
          <Financial />
        </Suspense>
      </Route>
      <Route path={"/debts"}>
        <Suspense fallback={<LoadingFallback />}>
          <Debts />
        </Suspense>
      </Route>
      <Route path={"/vehicles"}>
        <Suspense fallback={<LoadingFallback />}>
          <Vehicles />
        </Suspense>
      </Route>
      <Route path={"/affiliates"}>
        <Suspense fallback={<LoadingFallback />}>
          <Affiliates />
        </Suspense>
      </Route>
      <Route path={"/regional-expansion"}>
        <Suspense fallback={<LoadingFallback />}>
          <RegionalExpansion />
        </Suspense>
      </Route>
      <Route path={"/leadership"}>
        <Suspense fallback={<LoadingFallback />}>
          <LeadershipDashboard />
        </Suspense>
      </Route>
      <Route path={"/pme-dashboard"}>
        <Suspense fallback={<LoadingFallback />}>
          <PMEDashboard />
        </Suspense>
      </Route>
      <Route path={"/help"}>
        <Suspense fallback={<LoadingFallback />}>
          <Help />
        </Suspense>
      </Route>
      <Route path={"/learning-center"}>
        <Suspense fallback={<LoadingFallback />}>
          <LearningCenter />
        </Suspense>
      </Route>
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
