import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { AuthProvider } from "./context/AuthContext";

// Lazy page imports (direct imports for simplicity — small app)
import CommunitiesPage from "./pages/CommunitiesPage";
import CommunityPage from "./pages/CommunityPage";
import HomePage from "./pages/HomePage";
import PostDetailPage from "./pages/PostDetailPage";
import SettingsPage from "./pages/SettingsPage";
import SubmitPage from "./pages/SubmitPage";
import UserProfilePage from "./pages/UserProfilePage";

const rootRoute = createRootRoute({
  component: () => (
    <AuthProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-4 flex gap-6">
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
          <Sidebar />
        </div>
      </div>
      <Toaster position="top-right" />
    </AuthProvider>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const communitiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/communities",
  component: CommunitiesPage,
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : undefined,
  }),
});

const communityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/r/$communityName",
  component: CommunityPage,
});

const postDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/r/$communityName/post/$postId",
  component: PostDetailPage,
});

const submitRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/submit",
  component: SubmitPage,
});

const userProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/u/$username",
  component: UserProfilePage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: SettingsPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  communitiesRoute,
  communityRoute,
  postDetailRoute,
  submitRoute,
  userProfileRoute,
  settingsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
