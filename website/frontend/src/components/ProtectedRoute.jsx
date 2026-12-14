import { API_URL } from '../config/api';
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'authorized' | 'unauthorized'

  useEffect(() => {
    const token = localStorage.getItem('tb_admin_token');

    if (!token) {
      setStatus('unauthorized');
      return;
    }

    axios
      .get(`${API_URL}/api/admin/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data?.valid && res.data?.email === 'taanabaana.dev@gmail.com') {
          setStatus('authorized');
        } else {
          localStorage.removeItem('tb_admin_token');
          setStatus('unauthorized');
        }
      })
      .catch(() => {
        localStorage.removeItem('tb_admin_token');
        setStatus('unauthorized');
      });
  }, []);

  if (status === 'checking') {
    return <div className="text-center py-20 text-stone-500">Verifying access...</div>;
  }

  if (status === 'unauthorized') {
    return <Navigate to="/login" replace />;
  }

  return children;
}