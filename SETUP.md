# Setup Guide - Environment Configuration

This guide explains how to configure the environment variables needed to run the NubeFact electronic invoicing application.

## Required Environment Variables

The application requires the following environment variables to connect to the NubeFact API:

```bash
# NubeFact API Credentials
NUBEFACT_TOKEN=your_token_here          # Required: Your NubeFact API token
NUBEFACT_RUC=12345678901                # Required: Your company's RUC (11 digits)

# Environment Configuration
NUBEFACT_PRODUCCION=false               # Optional: false for testing, true for production
                                        # Default: false (sandbox mode)
```

## Quick Setup

### 1. Copy the Example File

```bash
cp .env.example .env
```

### 2. Edit the `.env` File

Open the `.env` file and replace the placeholder values with your actual credentials:

```bash
# Example configuration
NUBEFACT_TOKEN=abc123xyz456token789     # Your actual token from NubeFact
NUBEFACT_RUC=20123456789                # Your company's 11-digit RUC
NUBEFACT_PRODUCCION=false               # Keep false while testing
```

### 3. Verify Your Configuration

Make sure:
- ✅ `NUBEFACT_TOKEN` is your valid API token from NubeFact
- ✅ `NUBEFACT_RUC` is exactly 11 digits (your company's RUC)
- ✅ `NUBEFACT_PRODUCCION` is `false` for testing, `true` for production

## Getting NubeFact Credentials

### Step 1: Create a NubeFact Account

1. Visit [https://nubefact.com/](https://nubefact.com/)
2. Sign up for an account (they offer free trials)
3. Complete your company registration

### Step 2: Get Your API Token

1. Log in to your NubeFact account
2. Go to **Settings** or **API Configuration**
3. Find your **API Token** (usually in the integrations section)
4. Copy the token

### Step 3: Use Your Company RUC

- Use your company's registered RUC number (11 digits)
- This must match the RUC registered in your NubeFact account
- Format: `20XXXXXXXXX` (starts with 20 for companies)

## API Endpoints

The application automatically selects the correct endpoint based on your configuration:

| Environment | Endpoint | Purpose |
|------------|----------|---------|
| **Sandbox** (testing) | `https://api.nubefact.com/api/v1` | Test without affecting real data |
| **Production** | `https://api.nubefact.com/api/v1` | Issue real documents to SUNAT |

> **Note**: Both use the same base URL, but the behavior depends on your account type and the `NUBEFACT_PRODUCCION` setting.

## Environment Modes

### Testing Mode (Sandbox)

```bash
NUBEFACT_PRODUCCION=false
```

- Safe for development and testing
- Documents are NOT sent to SUNAT
- Use test credentials
- No legal validity
- Free to experiment

### Production Mode

```bash
NUBEFACT_PRODUCCION=true
```

- **⚠️ IMPORTANT**: Documents are sent to SUNAT
- Legal validity
- Uses real credentials
- Counts toward your NubeFact plan limits
- Only use when ready for production

## Testing Without Real Credentials

If you don't have NubeFact credentials yet, you can still:

### ✅ What Works Without Credentials

- Run validation functions (offline)
- Test utility functions (RUC validation, DNI validation, etc.)
- Review code structure
- Calculate IGV and totals
- Validate document schemas

### ❌ What Requires Credentials

- Emit facturas (invoices)
- Emit boletas (receipts)
- Emit credit/debit notes
- Query existing documents
- Send documents via email
- Cancel documents

## Security Best Practices

### 1. Never Commit `.env` File

The `.env` file is already in `.gitignore`. Never commit it to version control:

```bash
# .gitignore already contains:
.env
```

### 2. Use Different Credentials per Environment

```bash
# Development
NUBEFACT_TOKEN=dev_token_here
NUBEFACT_PRODUCCION=false

# Production (use different token)
NUBEFACT_TOKEN=prod_token_here
NUBEFACT_PRODUCCION=true
```

### 3. Restrict Access

- Keep your `.env` file permissions restricted: `chmod 600 .env`
- Don't share tokens in chat, email, or public forums
- Rotate tokens periodically

### 4. Use Environment-Specific Files

For multiple environments, you can create:
- `.env.development` - For local development
- `.env.staging` - For staging environment
- `.env.production` - For production (never commit this!)

## Troubleshooting

### Invalid Token Error

```
Error: Invalid API token
```

**Solution**:
- Verify your token is correct (no extra spaces)
- Check your NubeFact account is active
- Ensure the token hasn't expired

### Invalid RUC Error

```
Error: RUC debe tener exactamente 11 dígitos
```

**Solution**:
- RUC must be exactly 11 digits
- No dashes, spaces, or special characters
- Must be a valid Peruvian RUC

### Connection Error

```
Error: Failed to connect to NubeFact API
```

**Solution**:
- Check your internet connection
- Verify NubeFact API is operational
- Check if your IP is whitelisted (if required)

### Missing Environment Variables

```
Error: Missing required environment variables
```

**Solution**:
- Ensure `.env` file exists in the project root
- Check all required variables are set
- Restart your application after changing `.env`

## Example Configuration Files

### Development Setup

```bash
# .env.development
NUBEFACT_TOKEN=test_token_12345
NUBEFACT_RUC=20123456789
NUBEFACT_PRODUCCION=false
```

### Production Setup

```bash
# .env.production
NUBEFACT_TOKEN=prod_token_abcdef
NUBEFACT_RUC=20987654321
NUBEFACT_PRODUCCION=true
```

## Running the Application

Once your `.env` is configured:

```bash
# Install dependencies
pnpm install

# Build the project
pnpm build

# Run examples (make sure .env is configured)
pnpm ejemplos

# Or run specific example
node dist/ejemplos.js
```

## Need Help?

- **NubeFact Documentation**: [https://nubefact.com/documentacion](https://nubefact.com/documentacion)
- **NubeFact Support**: Contact their support team
- **Project Issues**: Check the main README.md for additional help

---

**Next Steps**: Once your environment is configured, check out [QUICKSTART.md](./QUICKSTART.md) to start emitting your first documents!
