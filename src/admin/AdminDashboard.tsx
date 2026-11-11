
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  BarChart,
  Bar,
  XAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import {
  Users,
  Ticket,
  IndianRupee,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './Admin.css';

interface WeeklyActivity {
  date: string;
  day: string;
  bookings: number;
}

interface DashboardData {
  user: {
    total: number;
  };
  bookings: {
    total: number;
    confirmed: number;
    cancelled: number;
    confirmationRate: number;
    weeklyActivity: WeeklyActivity[];
  };
  payments: {
    grossBookingValue: number;
    totalRevenue: number;
    totalRefunds: number;
    netRevenue: number;
    current: string;
  };
}

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const managementLinks = [
  ['Manage users', '/admin/users'],
  ['Manage bookings', '/admin/bookings'],
  ['Manage airlines', '/admin/airlines'],
  ['Manage routes', '/admin/routes'],
  ['Manage reviews', '/admin/reviews'],
  ['Analytics', '/admin/analytics'],
] as const;

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency || 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const token = localStorage.getItem('skyroute-token');

      if (!token) {
        throw new Error('Please login to access admin dashboard.');
      }

      const response = await fetch(`${API_URL}/admin/dashboard`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to fetch dashboard statistics.'
        );
      }

      setDashboard(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading dashboard.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = dashboard
    ? [
        {
          Icon: IndianRupee,
          label: 'Gross booking value',
          value: formatCurrency(
            dashboard.payments.grossBookingValue,
            dashboard.payments.current
          ),
          description: 'Captured payment value',
        },
        {
          Icon: Ticket,
          label: 'Total bookings',
          value: dashboard.bookings.total.toLocaleString('en-IN'),
          description: `${dashboard.bookings.confirmed} confirmed · ${dashboard.bookings.cancelled} cancelled`,
        },
        {
          Icon: Users,
          label: 'Registered users',
          value: dashboard.user.total.toLocaleString('en-IN'),
          description: 'Active registered users',
        },
        {
          Icon: TrendingUp,
          label: 'Confirmation rate',
          value: `${dashboard.bookings.confirmationRate}%`,
          description: 'Confirmed bookings / total bookings',
        },
      ]
    : [];

  return (
    <>
      <Navbar />

      <main className="page">
        <div className="eyebrow">CONTROL CENTRE</div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px',
          }}
        >
          <div>
            <h1>
              Admin <span>overview.</span>
            </h1>

            <p className="subheading">
              Monitor platform activity and manage your travel ecosystem.
            </p>
          </div>

          <button
            className="button small"
            onClick={() => fetchDashboard(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={15}
              style={{
                marginRight: '6px',
                verticalAlign: 'middle',
              }}
            />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {loading && <p>Loading dashboard statistics...</p>}

        {error && (
          <div
            style={{
              background: '#fff0ef',
              color: '#c0392b',
              padding: '15px',
              borderRadius: '9px',
              marginTop: '20px',
            }}
          >
            {error}
            <button
              className="button small"
              style={{ marginLeft: '15px' }}
              onClick={() => fetchDashboard()}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && dashboard && (
          <>
            <div className="stats">
              {stats.map(({ Icon, label, value, description }) => (
                <div key={label}>
                  <Icon />
                  <small>{label}</small>
                  <b>{value}</b>
                  <em>{description}</em>
                </div>
              ))}
            </div>

            <div className="admin-grid">
              <section className="panel">
                <h3>Booking activity · Last 7 days</h3>

                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={dashboard.bookings.weeklyActivity}>
                    <XAxis dataKey="day" />
                    <Tooltip
                      formatter={(value) => [
                        `${value ?? 0} bookings`,
                        'Bookings',
                      ]}
                    />
                    <Bar
                      dataKey="bookings"
                      fill="#1689d9"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="panel">
                <h3>Management</h3>

                {managementLinks.map(([label, path]) => (
                  <Link
                    key={path}
                    className="admin-link"
                    to={path}
                  >
                    {label} →
                  </Link>
                ))}
              </section>
            </div>

            <section
              className="panel"
              style={{ marginTop: '18px' }}
            >
              <h3>Payment summary</h3>

              <div className="stats">
                <div>
                  <small>Total captured payments</small>
                  <b>
                    {formatCurrency(
                      dashboard.payments.totalRevenue,
                      dashboard.payments.current
                    )}
                  </b>
                </div>

                <div>
                  <small>Total refunds</small>
                  <b>
                    {formatCurrency(
                      dashboard.payments.totalRefunds,
                      dashboard.payments.current
                    )}
                  </b>
                </div>

                <div>
                  <small>Net revenue (provisional)</small>
                  <b>
                    {formatCurrency(
                      dashboard.payments.netRevenue,
                      dashboard.payments.current
                    )}
                  </b>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
