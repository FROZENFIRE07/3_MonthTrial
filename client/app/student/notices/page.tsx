'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Bell, Calendar } from 'lucide-react';
import { Card } from '@/components/ui';
import { LoadingSpinner } from '@/components/shared';
import { formatDate } from '@/lib/utils';

export default function StudentNotices() {
  // For now, we'll show a placeholder since we haven't built the announcements API for students
  // In a real implementation, you would fetch announcements targeted at the student's batch

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Notices
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Important announcements from your coaching
        </p>
      </div>

      {/* Sample Notices */}
      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/20 h-fit">
                <Bell className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Exam Schedule Released
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
                  The mid-term examination schedule has been released. Please check the notice board for detailed timings.
                </p>
                <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDate(new Date(), 'relative')}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-900/20 h-fit">
                <Bell className="w-5 h-5 text-amber-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Holiday Notice
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
                  The coaching center will remain closed on account of the upcoming festival. Classes will resume from the following Monday.
                </p>
                <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  2 days ago
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/20 h-fit">
                <Bell className="w-5 h-5 text-green-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Extra Doubt Session
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
                  An extra doubt clearing session will be held this Saturday. All students are encouraged to attend.
                </p>
                <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  1 week ago
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
