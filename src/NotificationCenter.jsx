
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './NotificationCenter.css'

function NotificationCenter({ userId }) {
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    const loadNotifications = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading notifications:', error)
      } else {
        setNotifications(data || [])
      }

      setLoading(false)
    }

    loadNotifications()

    const channel = supabase
      .channel(`notification-center-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          setNotifications((current) => [
            payload.new,
            ...current
          ])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length

  const markAsRead = async (id) => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)

    if (error) {
      console.error('Could not mark notification as read:', error)
      return
    }

    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, is_read: true }
          : notification
      )
    )
  }

  return (
    <div className="notification-center">
      <button
        className="notification-bell"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notification-panel">
          <div className="notification-panel-header">
            <h3>Notifications</h3>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              ×
            </button>
          </div>

          {loading ? (
            <p className="notification-empty">Loading...</p>
          ) : notifications.length === 0 ? (
            <p className="notification-empty">
              No notifications yet.
            </p>
          ) : (
            <div className="notification-list">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    !notification.is_read ? 'unread' : ''
                  }`}
                >
                  <strong>{notification.title}</strong>

                  <p>{notification.message}</p>

                  <p>
                    <strong>Item:</strong> {notification.item_name}
                  </p>

                  {notification.claim_status === 'approved' &&
                    notification.collection_location && (
                      <p>
                        <strong>Collection Location:</strong>{' '}
                        {notification.collection_location}
                      </p>
                    )}

                  <small>
                    {new Date(
                      notification.created_at
                    ).toLocaleString()}
                  </small>

                  {!notification.is_read && (
                    <button
                      className="mark-read-button"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NotificationCenter
