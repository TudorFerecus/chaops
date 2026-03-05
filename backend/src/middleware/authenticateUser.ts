import prisma from '../db';
import { Request, Response, NextFunction } from 'express';
import jwt, { JwtHeader, SigningKeyCallback } from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { syncUserWithDatabase } from '../services/auth_service';

const client = jwksClient({
  jwksUri: `${process.env.KEYCLOAK_ISSUER}/protocol/openid-connect/certs`,
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 600000,
  rateLimit: true,
});

function getKey(header: JwtHeader, callback: SigningKeyCallback) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    const signingKey = key?.getPublicKey();
    callback(null, signingKey);
  });
}

declare global {
  namespace Express {
    interface Request {
      user?: any;
      jwt?: any;
    }
  }
}

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Unauthorized', 
      message: 'Missing or invalid token format (Bearer <token>)' 
    });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(
    token, 
    getKey, 
    { 
      algorithms: ['RS256'],
      issuer: process.env.KEYCLOAK_ISSUER
    }, 
    async (err, decoded: any) => {
      if (err) {
        const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token signature';
        return res.status(401).json({ error: 'Unauthorized', message });
      }

      try {
        const user = await syncUserWithDatabase(decoded);

        req.user = user;
        req.jwt = decoded;
        
        next();
      } catch (dbError) {
        console.error('[Auth Middleware] DB Sync Failed:', dbError);
        return res.status(503).json({ 
          error: 'Service Unavailable', 
          message: 'Could not synchronize user profile.' 
        });
      }
    }
  );
};

export const canView = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized', message: 'User not authenticated' });
  }

  const allowedRoles = ['VIEWER', 'ATTACKER', 'ADMIN'];
  const hasAccess = req.user.role.some((r: string) => allowedRoles.includes(r));

  if (!hasAccess) {
    return res.status(403).json({ error: 'Forbidden', message: 'Insufficient permissions to view this resource' });
  }
  
  next();
};

export const canEdit = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized', message: 'User not authenticated' });
  }

  const allowedRoles = ['ATTACKER', 'ADMIN'];
  const hasAccess = req.user.role.some((r: string) => allowedRoles.includes(r));

  if (!hasAccess) {
    return res.status(403).json({ error: 'Forbidden', message: 'Insufficient permissions to edit this resource' });
  }
  
  next();
}


export default {
  authenticateUser,
  canView,
  canEdit,
};