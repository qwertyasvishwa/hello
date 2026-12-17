require('./config/db')()
    .then(() => console.log('Connected to MongoDB'))
    .catch(() => {
        console.error('MongoDB unavailable. Check MONGODB_URI.');
        process.exitCode = 1;
    });
