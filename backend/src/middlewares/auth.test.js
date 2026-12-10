import {
    afterAll,
    beforeEach,
    describe,
    expect,
    jest,
    test
} from '@jest/globals';
import jwt from 'jsonwebtoken';
import requiredAuth from './auth.js';

const testSecret = 'auth-middleware-test-secret';
const originalJwtSecret = process.env.JWT_SECRET;

const createResponse = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis()
});

beforeEach(() => {
    process.env.JWT_SECRET = testSecret;
});

afterAll(() => {
    if (originalJwtSecret === undefined) {
        delete process.env.JWT_SECRET;
    } else {
        process.env.JWT_SECRET = originalJwtSecret;
    }
});

describe('requiredAuth middleware', () => {
    test('calls next and attaches user for a valid token', () => {
        const user = { userId: 'user-123', role: 'member' };
        const token = jwt.sign(user, testSecret);
        const req = { headers: { authorization: `Bearer ${token}` } };
        const res = createResponse();
        const next = jest.fn();

        requiredAuth(req, res, next);

        expect(req.user).toMatchObject(user);
        expect(next).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled();
    });

    test('returns 401 when the authorization header is missing', () => {
        const req = { headers: {} };
        const res = createResponse();
        const next = jest.fn();

        requiredAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Login required' });
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 401 when the authorization header is not in Bearer format', () => {
        const req = { headers: { authorization: 'Basic token-value' } };
        const res = createResponse();
        const next = jest.fn();

        requiredAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Login required' });
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 401 when the token is invalid or expired', () => {
        const req = { headers: { authorization: 'Bearer invalid-token' } };
        const res = createResponse();
        const next = jest.fn();

        requiredAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid or expired token' });
        expect(next).not.toHaveBeenCalled();
    });

    test('returns 500 when JWT_SECRET is not configured', () => {
        delete process.env.JWT_SECRET;
        const req = { headers: { authorization: 'Bearer token' } };
        const res = createResponse();
        const next = jest.fn();

        requiredAuth(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'JWT_SECRET not configured' });
        expect(next).not.toHaveBeenCalled();
    });
});
