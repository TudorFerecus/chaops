import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from 'react';
import keycloak from '../config/keycloak';
import toast from 'react-hot-toast';

interface AuthContextType {
  initialized: boolean;
  authenticated: boolean;
  token: string | undefined;
  login: () => void;
  logout: () => void;
  hasRole: (allowedRoles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  initialized: false,
  authenticated: false,
  token: undefined,
  login: () => {},
  logout: () => {},
  hasRole: () => false,
});

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const isRun = useRef(false);

  useEffect(() => {
    if (isRun.current) return;
    isRun.current = true;

    keycloak
      .init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri:
          window.location.origin + '/silent-check-sso.html',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      })
      .then((auth: boolean) => {
        setAuthenticated(auth);
        setInitialized(true);
      })
      .catch((err: unknown) => {
        console.error('Keycloak initialization failed', err);
        toast.error('Authentication service is unavailable.');
        setInitialized(true);
      });

    keycloak.onTokenExpired = () => {
      keycloak.updateToken(30).catch(() => {
        console.error('Failed to refresh token');
        keycloak.logout();
      });
    };
  }, []);

  const login = () => keycloak.login();

  const logout = () => keycloak.logout({ redirectUri: window.location.origin });

  const hasRole = (allowedRoles: string[]) => {
    console.log(keycloak.realmAccess?.roles);
    if (!keycloak.realmAccess?.roles) return false;
    return allowedRoles.some((r) => keycloak.realmAccess!.roles.includes(r));
  };

  return (
    <AuthContext.Provider
      value={{
        initialized,
        authenticated,
        token: keycloak.token,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
