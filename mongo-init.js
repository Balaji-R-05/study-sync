db = db.getSiblingDB('studysync');

db.createUser({
  user: 'studysync_user',
  pwd: 'studysync_user_pass',
  roles: [{ role: 'readWrite', db: 'studysync' }]
});

db.users.createIndex({ email: 1 }, { unique: true });
db.exams.createIndex({ userId: 1, examDate: 1 });
db.scheduletasks.createIndex({ userId: 1, dueDate: 1 });
db.resources.createIndex({ userId: 1, subject: 1 });
db.checkins.createIndex({ userId: 1, createdAt: -1 });

print('✅ MongoDB studysync database initialized');