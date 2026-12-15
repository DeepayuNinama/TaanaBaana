import { API_URL } from '../../config/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('tb_admin_token');
    if (!token) return;

    axios
      .get(`${API_URL}/api/admin/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data?.valid) navigate('/dashboard', { replace: true });
      })
      .catch(() => localStorage.removeItem('tb_admin_token'));
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await axios.post(`${API_URL}/api/admin/login`, {
        email,
        password,
      });
      localStorage.setItem('tb_admin_token', res.data.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unauthorized access');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-tb-white py-12 px-4">
      <div className="max-w-md mx-auto space-y-6">
        <div className="space-y-1 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-tb-orange">Admin access</p>
          <h2>Taana Baana</h2>
        </div>

        {error && (
          <div className="p-3 border border-tb-orange/40 bg-tb-light text-tb-orange text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Admin Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 bg-tb-light/50 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
          />
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 bg-tb-light/50 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-tb-dark hover:bg-tb-orange text-tb-white py-3.5 text-xs uppercase tracking-[0.18em] font-medium transition-colors duration-300 disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}