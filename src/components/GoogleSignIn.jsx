import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { queloNotify } from '../services/queloNotify';
import { useAuth, getDefaultRouteForRole } from '../contexts/AuthContext';
import api from '../services/api';

const GoogleSignIn = ({ disabled = false }) => {
  const { setSession } = useAuth();
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse) => {
    if (disabled) return;
    try {
      const response = await api.post('/auth/google-login', {
        idToken: credentialResponse.credential,
      });
      const { token, role, user } = response.data || {};
      if (!token) {
        throw new Error('No token returned');
      }
      const merged = setSession(token, role, user);
      queloNotify.success({
        title: 'Signed in with Google',
        description: 'Welcome to your Quelo workspace.',
      });
      navigate(getDefaultRouteForRole(merged?.role || role), { replace: true });
    } catch (error) {
      console.error('Google login failed:', error);
      queloNotify.error({
        title: 'Google sign-in failed',
        description: error?.response?.data?.message || 'Please try again or use your email and password.',
      });
    }
  };

  const handleError = () => {
    queloNotify.warning({
      title: 'Google sign-in cancelled',
      description: 'Sign-in was cancelled or unavailable.',
    });
  };

  return (
    <div className={`flex justify-center ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        shape="pill"
        theme="outline"
        size="large"
        width="100%"
      />
    </div>
  );
};

export default GoogleSignIn;
