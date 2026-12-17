const test = require('node:test');
const assert = require('node:assert/strict');
const User = require('./models/User');
const { register, login } = require('./controllers/userController');

function response() {
    return { code: 200, status(n) { this.code = n; return this; }, send(body) { this.body = body; } };
}

test('registration and login expose only the public fields', async t => {
    const body = { username: 'fixture', email: 'fixture@example.invalid', password: 'test-only' };
    let saved;
    t.mock.method(User.prototype, 'save', async function () {
        await this.validate();
        await User.schema.s.hooks.execPre('save', this, []);
        saved = this;
    });
    t.mock.method(User, 'findOne', async () => saved);
    for (const fn of [register, login]) {
        const res = response();
        await fn({ body }, res);
        assert.equal(res.code, fn === register ? 201 : 200);
        assert.deepEqual(Object.keys(res.body.user).sort(), ['_id', 'email', 'username']);
    }
    assert.notEqual(saved.password, body.password);
    const res = response();
    await login({ body: { ...body, password: 'wrong' } }, res);
    assert.equal(res.code, 400);
});

test('rejects query objects before touching the database and hides internal errors', async t => {
    const find = t.mock.method(User, 'findOne', async () => { throw Error('sensitive'); });
    for (const fn of [register, login]) {
        const res = response();
        await fn({ body: { email: { $ne: null }, password: 'x', username: 'y' } }, res);
        assert.equal(res.code, 400);
    }
    assert.equal(find.mock.callCount(), 0);
    const res = response();
    await login({ body: { email: 'fixture@example.invalid', password: 'x' } }, res);
    assert.equal(res.code, 500);
    assert.equal(res.body, 'Login failed');
});
