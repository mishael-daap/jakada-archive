import { useState, useEffect } from "react";
import { isAuthenticated } from "./utils/storage";
import AuthScreen from "./screens/AuthScreen";
import HomeScreen from "./screens/HomeScreen";
import MissionScreen from "./screens/MissionScreen";
import SplashScreen from "./components/splash-screen";

type AppScreen = "splash" | "auth" | "home" | "mission";

function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>("splash");
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    // Check auth status after splash (only once)
    if (currentScreen !== "splash" && !hasCheckedAuth) {
      setHasCheckedAuth(true);
      const authenticated = isAuthenticated();

      // If authenticated, go to home screen
      if (authenticated) {
        setCurrentScreen("home");
      } else {
        setCurrentScreen("auth");
      }
    }
  }, [currentScreen, hasCheckedAuth]);

  const handleSplashComplete = () => {
    setCurrentScreen("auth");
  };

  const handleAuthSuccess = () => {
    setCurrentScreen("home");
  };

  const handleLogout = () => {
    setCurrentScreen("auth");
  };

  const navigateToMission = () => {
    setCurrentScreen("mission");
  };

  const navigateToHome = () => {
    setCurrentScreen("home");
  };

  // Show splash screen on initial load
  if (currentScreen === "splash") {
    return (
      <main>
        <SplashScreen onComplete={handleSplashComplete} />
      </main>
    );
  }

  // Show auth screen
  if (currentScreen === "auth") {
    return (
      <main>
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </main>
    );
  }

  // Show mission screen
  if (currentScreen === "mission") {
    return (
      <main>
        <MissionScreen onComplete={navigateToHome} />
      </main>
    );
  }

  // Show home screen with mission navigation
  return (
    <main>
      <HomeScreen
        onLogout={handleLogout}
        onNavigateToMission={navigateToMission}
      />
    </main>
  );
}

export default App;
