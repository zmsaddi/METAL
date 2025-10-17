/**
 * LoginPage Component
 * Wrapper for Login component that integrates with auth store and routing
 */

import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@state/hooks/useStores';
import { authenticateUser } from '@services/database/users';
import Login from './Login';

const LoginPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);

  const handleLogin = async (username, password) => {
    try {
      // Authenticate with database
      const result = await authenticateUser(username, password);

      if (!result.success) {
        throw new Error(result.error);
      }

      // Store in auth store - pass the user object
      login(result.user);

      // Redirect to dashboard
      navigate('/dashboard', { replace: true });
    } catch (error) {
      throw error;
    }
  };

  return <Login onLogin={handleLogin} />;
};

export default LoginPage;
