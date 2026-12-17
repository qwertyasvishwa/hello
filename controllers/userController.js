const bcrypt = require('bcryptjs');
const User = require('../models/User');

function publicUser({ _id, username, email }) {
    return { _id, username, email };
}

exports.register = async (req, res) => {
    const { username, email, password } = req.body || {};
    if (![username, email, password].every(v => typeof v === 'string' && v.length > 0)
        || Buffer.byteLength(password) > 72) {
        return res.status(400).send('Invalid registration details');
    }
    try {
        const user = new User({ username, email, password });
        await user.save();
        res.status(201).send({ user: publicUser(user) });
    } catch {
        res.status(400).send('Registration failed');
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !email || typeof password !== 'string' || !password) {
        return res.status(400).send('Invalid login credentials');
    }
    try {
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).send('Invalid login credentials');
        }
        res.send({ user: publicUser(user) });
    } catch {
        res.status(500).send('Login failed');
    }
};
