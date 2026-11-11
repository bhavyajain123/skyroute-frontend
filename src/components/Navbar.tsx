
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Plane,
  LogOut,
  UserRound,
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  type Notification,
} from '../services/notificationService';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState('');

  async function loadNotificationData() {
    if (!user) return;

    try {
      const [listResult, count] = await Promise.all([
        getNotifications(1, 10),
        getUnreadNotificationCount(),
      ]);

      setNotifications(listResult.notifications);
      setUnreadCount(count);
      setNotificationError('');
    } catch (error) {
      setNotificationError(
        error instanceof Error
          ? error.message
          : 'Unable to load notifications.'
      );
    }
  }

  useEffect(() => {
    if (user) {
      loadNotificationData();
    } else {
      setNotifications([]);
      setUnreadCount(0);
      setNotificationOpen(false);
    }
  }, [user]);

  async function toggleNotifications() {
    const nextState = !notificationOpen;
    setNotificationOpen(nextState);

    if (nextState) {
      setNotificationLoading(true);
      await loadNotificationData();
      setNotificationLoading(false);
    }
  }

  async function handleMarkRead(id: string) {
    try {
      await markNotificationAsRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, isRead: true, readAt: new Date().toISOString() }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      setNotificationError(
        error instanceof Error ? error.message : 'Unable to update notification.'
      );
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
          readAt: new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      setNotificationError(
        error instanceof Error ? error.message : 'Unable to update notifications.'
      );
    }
  }

  async function handleDeleteNotification(id: string) {
    const notification = notifications.find((item) => item._id === id);

    try {
      await deleteNotification(id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (notification && !notification.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (error) {
      setNotificationError(
        error instanceof Error ? error.message : 'Unable to delete notification.'
      );
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return (
    <header className="header">
      <div className="nav">
        <Link to="/" className="logo">
          <i>
            <Plane size={19} />
          </i>
          skyroute<span>.ai</span>
        </Link>

        <nav>
          <NavLink to="/search">Flights</NavLink>
          <NavLink to="/airlines">Airlines</NavLink>
          <NavLink to="/routes">Routes</NavLink>
          <NavLink to="/assistant">AI assistant</NavLink>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/my-bookings">My bookings</Link>

              <div className="notification-wrapper">
                <button
                  type="button"
                  className="notification-trigger"
                  onClick={toggleNotifications}
                  aria-label="Notifications"
                  aria-expanded={notificationOpen}
                >
                  <Bell size={19} />

                  {unreadCount > 0 && (
                    <span className="notification-badge">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div className="notification-dropdown">
                    <div className="notification-header">
                      <div>
                        <h3>Notifications</h3>
                        <small>{unreadCount} unread</small>
                      </div>

                      <div className="notification-header-actions">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            title="Mark all as read"
                          >
                            <CheckCheck size={17} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setNotificationOpen(false)}
                          title="Close"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </div>

                    {notificationError && (
                      <p className="notification-error">
                        {notificationError}
                      </p>
                    )}

                    {notificationLoading ? (
                      <p className="notification-empty">
                        Loading notifications...
                      </p>
                    ) : notifications.length === 0 ? (
                      <div className="notification-empty">
                        <Bell size={28} />
                        <p>No notifications yet</p>
                        <small>You're all caught up!</small>
                      </div>
                    ) : (
                      <div className="notification-list">
                        {notifications.map((item) => (
                          <div
                            className={`notification-item ${
                              !item.isRead ? 'unread' : ''
                            }`}
                            key={item._id}
                          >
                            <div className="notification-content">
                              <div className="notification-item-heading">
                                <strong>{item.title}</strong>

                                {!item.isRead && (
                                  <span className="notification-dot" />
                                )}
                              </div>

                              <p>{item.message}</p>

                              <small>{formatDate(item.createdAt)}</small>
                            </div>

                            <div className="notification-item-actions">
                              {!item.isRead && (
                                <button
                                  type="button"
                                  title="Mark as read"
                                  onClick={() => handleMarkRead(item._id)}
                                >
                                  <Check size={16} />
                                </button>
                              )}

                              <button
                                type="button"
                                title="Delete notification"
                                onClick={() =>
                                  handleDeleteNotification(item._id)
                                }
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link to="/profile">
                <UserRound size={18} />
              </Link>

              <button onClick={logout} aria-label="Logout">
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link className="button small" to="/register">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
