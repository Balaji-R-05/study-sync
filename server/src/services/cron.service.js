import cron from 'node-cron';
import User from '../models/User.js';

export const startCronJobs = () => {
  // Reset streaks at midnight for users who didn't study yesterday
  cron.schedule('0 0 * * *', async () => {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Find users who haven't been active since before yesterday
      await User.updateMany(
        {
          lastActiveDate: { $lt: yesterday },
          streak: { $gt: 0 }
        },
        { streak: 0 }
      );

      console.log('✅ Streak reset cron job completed');
    } catch (error) {
      console.error('❌ Streak reset cron job failed:', error.message);
    }
  });

  console.log('⏰ Cron jobs started');
};
