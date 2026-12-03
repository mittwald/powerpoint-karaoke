import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { IntlProvider, RouterProvider } from "@mittwald/flow-react-components";
import { queryClient } from "./lib/queryClient";
import Home from "@/pages/Home";
import Presentation from "@/pages/Presentation";
import NotFound from "@/pages/NotFound";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/presentation/:id" component={Presentation} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [, navigate] = useLocation();

  return (
    <QueryClientProvider client={queryClient}>
      <IntlProvider locale="en-US">
        <RouterProvider navigate={navigate}>
          <Router />
        </RouterProvider>
      </IntlProvider>
    </QueryClientProvider>
  );
}

export default App;
