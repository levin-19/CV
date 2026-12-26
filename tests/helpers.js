/**
 * Starts the real app against a throwaway database.
 * Set TEST_MONGO_URI to use your own MongoDB; otherwise a temporary one is downloaded and started.
 */
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

let memoryServer;
let server;
let base;

const start = async () => {
    let uri = process.env.TEST_MONGO_URI;
    if (!uri) {
        const { MongoMemoryServer } = require('mongodb-memory-server-core');
        memoryServer = await MongoMemoryServer.create();
        uri = memoryServer.getUri('coursevault_test');
    }
    const url = new URL(uri);
    if (!/test/i.test(url.pathname)) throw new Error('The test database name must contain "test": it gets erased');
    process.env.MONGO_URI = uri;

    const app = require('../server/app');
    await require('../server/src/config/db')();
    await mongoose.connection.dropDatabase();
    await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes().catch(() => {})));
    await new Promise((resolve) => { server = app.listen(0, resolve); });
    base = `http://127.0.0.1:${server.address().port}`;
};

const stop = async () => {
    server?.closeAllConnections();
    await new Promise((resolve) => (server ? server.close(resolve) : resolve()));
    await mongoose.disconnect();
    await memoryServer?.stop();
};

const request = async (method, path, { token, body, headers = {} } = {}) => {
    const isForm = body instanceof FormData;
    const response = await fetch(base + path, {
        method,
        headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
            ...(body && !isForm && { 'Content-Type': 'application/json' }),
            ...headers
        },
        body: isForm ? body : body && JSON.stringify(body)
    });
    const text = await response.text();
    let json = {};
    try { json = JSON.parse(text); } catch { /* a file, not JSON */ }
    return { status: response.status, json, data: json.data, text, headers: response.headers };
};

const createUser = async (name, role, extra = {}) => {
    const User = require('../server/src/models/User');
    const { hashPassword } = require('../server/src/utils/passwordHelper');
    const { generateToken } = require('../server/src/utils/jwtHelper');
    const user = await User.create({
        name, role, email: `${name}@university.edu`, password: await hashPassword('Password1'), ...extra
    });
    return { id: String(user._id), email: user.email, token: generateToken(user._id) };
};

const fileForm = (content, name, field = 'file') => {
    const form = new FormData();
    form.append(field, new Blob([content]), name);
    return form;
};

module.exports = { start, stop, request, createUser, fileForm };
