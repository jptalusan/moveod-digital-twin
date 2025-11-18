import { useState, useEffect } from "react";
import { Bell, X } from "lucide-react";
import { Button } from "./ui/button";

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  type: 'info' | 'success' | 'error' | 'processing';
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface NotificationDropdownProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
  onMarkAsRead: (id: string) => void;
  autoShowOnNew?: boolean;
}

export function NotificationDropdown({ 
  notifications, 
  onDismiss, 
  onMarkAsRead,
  autoShowOnNew = true
}: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [lastNotificationCount, setLastNotificationCount] = useState(0);
  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  console.log('NotificationDropdown props:', { notifications, unreadCount });

  // Auto-show dropdown when new notifications are added
  useEffect(() => {
    if (autoShowOnNew && notifications.length > lastNotificationCount && notifications.length > 0) {
      setIsOpen(true);
      // Auto-hide after 3 seconds
      const timer = setTimeout(() => {
        setIsOpen(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
    setLastNotificationCount(notifications.length);
  }, [notifications.length, lastNotificationCount, autoShowOnNew]);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
  };

  const formatTime = (timestamp: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes}m ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days}d ago`;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-green-600 dark:text-green-400';
      case 'error':
        return 'text-red-600 dark:text-red-400';
      case 'processing':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <div className="relative">
      <Button 
        variant="ghost" 
        size="icon" 
        className="relative"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell className={`h-5 w-5 ${unreadCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse font-bold shadow-lg border-2 border-background ring-1 ring-red-600">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Button>
      
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0" 
            style={{ zIndex: 9998 }}
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown Content */}
          <div 
            className="absolute top-full mt-2 w-96 max-h-96 bg-white dark:bg-gray-800 border rounded-md shadow-xl overflow-hidden" 
            style={{ right: '16px', zIndex: 9999, opacity: 1 }}
          >
            {/* Header */}
            <div className="p-3 border-b border-border">
              <h3 className="font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-sm text-muted-foreground">
                  {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
                </p>
              )}
            </div>
            
            {/* Notifications List */}
            <div className="p-2 text-xs text-gray-500 border-b">
              Debug: {notifications.length} notifications found
              {notifications.length > 0 && (
                <div>Titles: {notifications.map(n => n.title).join(', ')}</div>
              )}
            </div>
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                No notifications
              </div>
            ) : (
              <div className="overflow-y-auto bg-yellow-50 dark:bg-yellow-950/10 border border-yellow-300">
                <div className="p-2 text-xs bg-green-100">Rendering {notifications.length} notifications</div>
                {notifications.map((notification, index) => (
                  <div
                    key={notification.id}
                    className="p-4 border-b-2 border-red-300 hover:bg-gray-100 cursor-pointer relative group min-h-[100px] bg-white dark:bg-gray-800 mb-2"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="text-xs text-red-600 mb-2 font-bold bg-red-100 p-1">Notification #{index + 1} - ID: {notification.id}</div>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-lg text-black dark:text-white bg-blue-100 p-2 rounded break-words">
                            TITLE: {notification.title}
                          </h4>
                          {!notification.isRead && (
                            <div className="w-4 h-4 bg-red-500 rounded-full flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-base text-black dark:text-white mt-2 bg-green-100 p-2 rounded break-words">
                          MESSAGE: {notification.message}
                        </p>
                        {notification.action && (
                          <button
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              notification.action!.onClick();
                            }}
                            className="text-white bg-red-500 hover:bg-red-600 text-lg mt-3 font-bold px-4 py-3 rounded border-2 border-red-700"
                          >
                            ACTION: {notification.action.label}
                          </button>
                        )}
                        <p className="text-sm text-purple-800 mt-3 bg-purple-100 p-2 rounded font-bold">
                          TIME: {formatTime(notification.timestamp)} • {notification.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                      <button
                        className="text-gray-400 hover:text-red-500 p-1"
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation();
                          onDismiss(notification.id);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
        
            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-2 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    notifications.forEach(n => {
                      onDismiss(n.id);
                    });
                    setIsOpen(false);
                  }}
                >
                  Dismiss all notifications
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}