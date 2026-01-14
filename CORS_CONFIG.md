# CORS Configuration Guide

CORS (Cross-Origin Resource Sharing) is configured via environment variable in your `.env` file.

## Environment Variable

Add this variable to your `.env` file to configure CORS origins:

```env
# CORS Allowed Origins (comma-separated)
# Use '*' to allow all origins (NOT recommended for production)
# Example: http://localhost:5173,http://localhost:3000,https://yourdomain.com
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

## Default Values

If `CORS_ORIGIN` is not set, the following defaults are used:

- **Origins**: `http://localhost:5173`, `http://localhost:3000`
- **Credentials**: `true` (always enabled)

## Examples

### Development Setup
```env
CORS_ORIGIN=http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173
```

### Production Setup
```env
CORS_ORIGIN=https://admin.yourdomain.com,https://api.yourdomain.com
```

### Allow All Origins (Development Only - NOT for Production!)
```env
CORS_ORIGIN=*
```

⚠️ **Warning**: Using `*` allows any origin to access your API. Only use this in development!

## Installation

After adding the configuration, install the `cors` package:

```bash
npm install
```

The `cors` package has been added to `package.json` and will be installed automatically.

## How It Works

1. The CORS middleware is applied to the Express app after it's created
2. It reads the `CORS_ORIGIN` environment variable
3. If not set, defaults to `http://localhost:5173` and `http://localhost:3000`
4. The origin validation function checks each request against the allowed origins list
5. Requests with no origin (like mobile apps or curl) are allowed by default
6. Credentials are always enabled

## Testing CORS

You can test CORS configuration using curl:

```bash
# Test with specific origin
curl -H "Origin: http://localhost:5173" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type,Authorization" \
     -X OPTIONS \
     http://localhost:3047/api/admin/login \
     -v
```

## Troubleshooting

### CORS Error: "Not allowed by CORS"
- Check that your frontend URL is in the `CORS_ORIGIN` list
- Ensure there are no trailing slashes in the origin URLs
- Verify the origin matches exactly (including http vs https, port numbers)
- Make sure origins are comma-separated without spaces (or with spaces that will be trimmed)

### Credentials Not Working
- Credentials are always enabled by default
- Make sure your frontend sends `credentials: 'include'` in fetch requests
- Don't use `*` for origins when credentials are enabled (browser will block it)

### Socket.IO CORS Issues
- Socket.IO has its own CORS configuration
- Check Socket.IO documentation for additional CORS settings if needed

