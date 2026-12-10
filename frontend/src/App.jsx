import { Routes, Route, Navigate } from "react-router";
import { Toaster } from "react-hot-toast";
import HomePage from "./pages/HomePage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotificationPage from "./pages/NotificationPage.jsx";
import CallPage from "./pages/CallPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import OnBoardingPage from "./pages/OnBoardingPage.jsx";
import FriendsPage from "./pages/FriendsPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import PageLoader from "./components/PageLoader.jsx";
import Layout from "./components/Layout.jsx";
import useAuthUser from "./hooks/useAuthUser.js";

const App = () => {
  const { isLoading, authUser } = useAuthUser();

  if (isLoading) return <PageLoader />;

  const isAuthenticated = Boolean(authUser);
  const isOnBoarded = authUser?.isOnBoarded;
  const gate = <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />;

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated && isOnBoarded ? (
              <Layout showSidebar={true}>
                <HomePage />
              </Layout>
            ) : !isAuthenticated ? (
              <LandingPage />
            ) : (
              <Navigate to="/onboarding" />
            )
          }
        />
        <Route
          path="/signup"
          element={!isAuthenticated ? <SignUpPage /> : <Navigate to={isOnBoarded ? "/" : "/onboarding"} />}
        />
        <Route
          path="/login"
          element={!isAuthenticated ? <LoginPage /> : <Navigate to={isOnBoarded ? "/" : "/onboarding"} />}
        />
        <Route
          path="/notifications"
          element={
            isAuthenticated && isOnBoarded ? (
              <Layout showSidebar={true}>
                <NotificationPage />
              </Layout>
            ) : (
              gate
            )
          }
        />
        <Route path="/call/:id" element={isAuthenticated && isOnBoarded ? <CallPage /> : gate} />
        <Route
          path="/chat/:id"
          element={
            isAuthenticated && isOnBoarded ? (
              <Layout fullBleed>
                <ChatPage />
              </Layout>
            ) : (
              gate
            )
          }
        />
        <Route
          path="/onboarding"
          element={
            isAuthenticated ? !isOnBoarded ? <OnBoardingPage /> : <Navigate to="/" /> : <Navigate to="/login" />
          }
        />
        <Route
          path="/friends"
          element={
            isAuthenticated && isOnBoarded ? (
              <Layout showSidebar={true}>
                <FriendsPage />
              </Layout>
            ) : (
              gate
            )
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <Toaster
        position="bottom-right"
        gutter={8}
        toastOptions={{
          duration: 3500,
          className:
            "!bg-base-200 !text-base-content !text-sm !rounded-xl !border !border-base-content/10 !shadow-float !px-3.5 !py-2.5",
          success: { iconTheme: { primary: "oklch(var(--p))", secondary: "oklch(var(--pc))" } },
          error: { iconTheme: { primary: "oklch(var(--er))", secondary: "oklch(var(--b1))" } },
        }}
      />
    </>
  );
};

export default App;
