import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./authContext";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCurrentUser() {
      try {
        const response = await fetch("/api/v1/profile", {
          credentials: "include",
          signal: controller.signal,
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else if (response.status !== 401) {
          console.error("Unable to restore the current user session.");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Unable to restore the current user session:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchCurrentUser();
    return () => controller.abort();
  }, []);

  const login = useCallback((userData) => {
    if (!userData || typeof userData !== "object") {
      setUser(null);
      return;
    }

    setUser({
      _id: userData._id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    fetch("/api/v1/logout", {
      credentials: "include",
    }).catch((error) => {
      console.error("Unable to end the server session:", error);
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
