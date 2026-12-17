const express = require('express');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');

module.exports = function start(prefix) {
    const app = express();
    app.use(express.json());
    app.use(prefix, userRoutes);
    const port = process.env.PORT || 3000;
    return connectDB().then(() => app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    })).catch(() => {
        console.error('MongoDB unavailable. Check MONGODB_URI.');
        process.exitCode = 1;
    });
};

if (require.main === module) module.exports('/api/users');
