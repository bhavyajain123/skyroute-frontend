
import { useCallback, useEffect, useState } from 'react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

import { RefreshCw } from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';

interface AnalyticsData {
  monthlyTrend: {
    month: string;
    bookings: number;
    revenue: number;
  }[];

  statusDistribution: {
    status: string;
    bookings: number;
  }[];

  routeDistribution: {
    type: string;
    bookings: number;
  }[];

  currency: string;
}

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const COLORS = ['#1689d9', '#8bc9ef', '#f0a44b', '#32a879', '#dc6868'];

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError('');

      const token = localStorage.getItem('skyroute-token');

      if (!token) {
        throw new Error('Please login to access analytics.');
      }

      const response = await fetch(`${API_URL}/admin/analytics`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load analytics.');
      }

      setAnalytics(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load analytics.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const totalStatusBookings =
  analytics?.statusDistribution.reduce(
    (total, item) => total + item.bookings,
    0
  ) ?? 0;

  return (
    <>
      <Navbar />

      <main className="page">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div className="eyebrow">PERFORMANCE INSIGHTS</div>
            <h1>
              Platform <span>analytics.</span>
            </h1>
            <p className="subheading">
              Real-time booking and revenue insights from your platform.
            </p>
          </div>

          <button
            className="button small"
            onClick={() => fetchAnalytics(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw size={15} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {loading && <p>Loading analytics...</p>}

        {error && (
          <p style={{ color: '#c0392b', marginTop: 20 }}>
            {error}
            <button
              className="button small"
              onClick={() => fetchAnalytics()}
            >
              Retry
            </button>
          </p>
        )}

        {!loading && analytics && (
          <>
            <div className="admin-grid">
              <section className="panel">
                <h3>Monthly booking trend</h3>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={analytics.monthlyTrend}>
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="bookings"
                      name="Bookings"
                      fill="#1689d9"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="panel">
                <h3>Booking distribution</h3>

                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={[
  {
    type: 'Domestic',
    bookings:
      analytics.routeDistribution.find(
        (item) => item.type === 'Domestic'
      )?.bookings ?? 0,
  },
  {
    type: 'International',
    bookings:
      analytics.routeDistribution.find(
        (item) => item.type === 'International'
      )?.bookings ?? 0,
  },
]}
                      dataKey="bookings"
                      nameKey="type"
                      outerRadius={90}
                      label
                    >
                      {analytics.routeDistribution.map((item, index) => (
                        <Cell
                          key={item.type}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </section>

              <section className="panel">
                <h3>Monthly revenue trend</h3>

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={analytics.monthlyTrend}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) =>
                        formatCurrency(Number(value ?? 0), analytics.currency)
                      }
                    />
                    <Bar
                      dataKey="revenue"
                      name="Revenue"
                      fill="#32a879"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="panel">
                <h3>Booking status distribution</h3>

                <ResponsiveContainer width="100%" height={280}>
<PieChart>
  <Pie
    data={analytics.statusDistribution}
    dataKey="bookings"
    nameKey="status"
    outerRadius={90}
label={({ percent }) =>
  `${(Number(percent) * 100).toFixed(1)}%`
}
  >
                      {analytics.statusDistribution.map((item, index) => (
                        <Cell
                          key={item.status}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </section>
            </div>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
