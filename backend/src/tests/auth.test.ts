import request from 'supertest';
import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authenticateUser, canView, canEdit } from '../middleware/authenticateUser';

jest.mock('../services/auth_service', () => ({
  syncUserWithDatabase: jest.fn(),
}));
import { syncUserWithDatabase } from '../services/auth_service';

jest.mock('jsonwebtoken');

jest.mock('jwks-rsa', () => {
  return jest.fn().mockImplementation(() => ({
    getSigningKey: (kid: any, cb: any) => cb(null, { getPublicKey: () => 'fake-public-key' }),
  }));
});

const app = express();
app.use(express.json());

app.get('/test-auth', authenticateUser, (req: Request, res: Response) => {
  res.status(200).json({ user: req.user });
});

app.get('/test-view', (req: Request, res: Response, next: NextFunction) => {
  req.user = req.body.mockUser; 
  next();
}, canView, (req, res) => res.status(200).send('OK'));

app.get('/test-edit', (req: Request, res: Response, next: NextFunction) => {
  req.user = req.body.mockUser;
  next();
}, canEdit, (req, res) => res.status(200).send('OK'));


describe('Auth Middleware Coverage', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('authenticateUser', () => {
    
    it('should return 401 if Authorization header is missing', async () => {
      const res = await request(app).get('/test-auth');
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Missing or invalid token/);
    });

    it('should return 401 if Token format is invalid (no Bearer)', async () => {
      const res = await request(app)
        .get('/test-auth')
        .set('Authorization', 'Basic 123456');
      expect(res.status).toBe(401);
    });

    it('should return 401 if JWT verification fails', async () => {
      (jwt.verify as jest.Mock).mockImplementation((token, getKey, options, cb) => {
        cb(new Error('TokenExpiredError'), null);
      });

      const res = await request(app)
        .get('/test-auth')
        .set('Authorization', 'Bearer invalid-token');
      
      expect(res.status).toBe(401);
    });

    it('should return 503 if DB Sync fails', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      (jwt.verify as jest.Mock).mockImplementation((token, getKey, options, cb) => {
        cb(null, { sub: 'user-123' });
      });

      (syncUserWithDatabase as jest.Mock).mockRejectedValue(new Error('DB Connection Lost'));

      const res = await request(app)
        .get('/test-auth')
        .set('Authorization', 'Bearer valid-token');

      expect(res.status).toBe(503);

      consoleSpy.mockRestore();
    });

    it('should pass (200) and attach user if everything is OK', async () => {
      const mockUser = { id: 'user-123', role: ['VIEWER'] };

      (jwt.verify as jest.Mock).mockImplementation((token, getKey, options, cb) => {
        cb(null, { sub: 'user-123' });
      });

      (syncUserWithDatabase as jest.Mock).mockResolvedValue(mockUser);

      const res = await request(app)
        .get('/test-auth')
        .set('Authorization', 'Bearer valid-token');

      expect(res.status).toBe(200);
      expect(res.body.user).toEqual(mockUser);
    });
  });

  describe('canView Middleware', () => {
    it('should return 401 if req.user is missing', async () => {
      const res = await request(app).get('/test-view').send({});
      expect(res.status).toBe(401);
    });

    it('should return 403 if user does not have required role', async () => {
      const res = await request(app)
        .get('/test-view')
        .send({ mockUser: { id: '1', role: ['GUEST'] } });
      
      expect(res.status).toBe(403);
    });

    it('should allow access if user is VIEWER', async () => {
      const res = await request(app)
        .get('/test-view')
        .send({ mockUser: { id: '1', role: ['VIEWER'] } });
      
      expect(res.status).toBe(200);
    });
  });

  describe('canEdit Middleware', () => {
    it('should return 403 if user is just VIEWER (Insufficient)', async () => {
      const res = await request(app)
        .get('/test-edit')
        .send({ mockUser: { id: '1', role: ['VIEWER'] } });
      
      expect(res.status).toBe(403);
    });

    it('should allow access if user is ATTACKER', async () => {
      const res = await request(app)
        .get('/test-edit')
        .send({ mockUser: { id: '1', role: ['ATTACKER'] } });
      
      expect(res.status).toBe(200);
    });

    it('should allow access if user is ADMIN', async () => {
      const res = await request(app)
        .get('/test-edit')
        .send({ mockUser: { id: '1', role: ['ADMIN'] } });
      
      expect(res.status).toBe(200);
    });
  });

});