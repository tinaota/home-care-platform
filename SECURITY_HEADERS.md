# Security Headers Configuration

This file documents the security headers that should be configured for HIPAA compliance.

## Required Headers

### For Production Deployment

Add these headers to your deployment platform (Vercel, Netlify, etc.):

```
# Strict-Transport-Security (HSTS)
# Forces HTTPS for all connections
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Content-Security-Policy (CSP)
# Prevents XSS attacks by controlling resource loading
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.supabase.co https://api.ipify.org;

# X-Frame-Options
# Prevents clickjacking attacks
X-Frame-Options: DENY

# X-Content-Type-Options
# Prevents MIME type sniffing
X-Content-Type-Options: nosniff

# Referrer-Policy
# Controls referrer information
Referrer-Policy: strict-origin-when-cross-origin

# Permissions-Policy
# Controls browser features
Permissions-Policy: geolocation=(), microphone=(), camera=()

# X-XSS-Protection
# Legacy XSS protection (for older browsers)
X-XSS-Protection: 1; mode=block
```

## Platform-Specific Configuration

### Vercel

Create `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains; preload"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "geolocation=(), microphone=(), camera=()"
        }
      ]
    }
  ]
}
```

### Netlify

Create `_headers` file in `public/` directory:

```
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()
```

## HIPAA Compliance Notes

These headers are required for HIPAA §164.312(a)(1) - Access Control:
- Implement technical policies and procedures for electronic systems
- Protect against unauthorized access to ePHI

## Testing

Verify headers are set correctly:
1. Deploy to production
2. Use https://securityheaders.com to test
3. Check browser DevTools Network tab
4. Verify all headers are present and correct

## Additional Security

For maximum security, also:
1. Enable HTTPS only (no HTTP)
2. Use HTTPS redirect
3. Enable HSTS preloading
4. Regular security audits
5. Monitor for vulnerabilities
