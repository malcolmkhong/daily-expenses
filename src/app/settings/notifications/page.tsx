'use client';

import { useEffect } from 'react';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, BellOff, Check, X } from 'lucide-react';

export default function NotificationsPage() {
  const {
    permission,
    subscription,
    loading,
    error,
    checkPermission,
    checkSubscription,
    subscribe,
    unsubscribe,
    isSupported,
  } = usePushNotifications();

  useEffect(() => {
    checkPermission();
    checkSubscription();
  }, [checkPermission, checkSubscription]);

  if (!isSupported) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="py-8 text-center">
            <BellOff className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Push notifications are not supported in your browser</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-lg">
      <h1 className="text-2xl font-bold mb-6">Notifications</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Push Notifications
          </CardTitle>
          <CardDescription>
            Receive notifications about your expenses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium">Weekly Summary</p>
              <p className="text-sm text-gray-500">
                Get a weekly summary of your spending
              </p>
            </div>
            <StatusBadge status={permission === 'granted'} />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium">Price Alerts</p>
              <p className="text-sm text-gray-500">
                Be notified when prices change
              </p>
            </div>
            <StatusBadge status={false} />
          </div>

          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg">
              {error}
            </div>
          )}

          <div className="pt-4">
            {permission === 'granted' && subscription ? (
              <Button
                variant="outline"
                onClick={unsubscribe}
                disabled={loading}
                className="w-full"
              >
                <BellOff className="w-4 h-4 mr-2" />
                Disable Notifications
              </Button>
            ) : permission === 'denied' ? (
              <div className="p-4 bg-yellow-50 text-yellow-700 rounded-lg text-sm">
                <p className="font-medium">Notifications Blocked</p>
                <p className="mt-1">
                  Please enable notifications in your browser settings
                </p>
              </div>
            ) : (
              <Button
                onClick={subscribe}
                disabled={loading}
                className="w-full"
              >
                <Bell className="w-4 h-4 mr-2" />
                {loading ? 'Enabling...' : 'Enable Notifications'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Permission</span>
              <span className="capitalize">{permission}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Subscription</span>
              <span>{subscription ? 'Active' : 'None'}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: boolean }) {
  return (
    <span
      className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
        status
          ? 'bg-green-100 text-green-700'
          : 'bg-gray-100 text-gray-500'
      }`}
    >
      {status ? (
        <>
          <Check className="w-3 h-3" />
          Enabled
        </>
      ) : (
        <>
          <X className="w-3 h-3" />
          Coming soon
        </>
      )}
    </span>
  );
}
