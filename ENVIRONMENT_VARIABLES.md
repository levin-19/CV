# CourseVault - Environment Variables Guide

## Overview
Environment variables store sensitive configuration data that shouldn't be committed to Git. CourseVault uses the `dotenv` package to load variables from a `.env` file.

---

## 🔐 Why Environment Variables?

| Reason | Explanation |
|--------|-------------|
| **Security** | Secrets not in source code |
| **Flexibility** | Different configs for dev/prod |
| **Team Collaboration** | Each developer has their own values |
| **Best Practice** | Industry standard approach |

---

## 📋 Required Environment Variables

### **1. NODE_ENV**
**Purpose**: Specify the environment mode  
**Values**: `development`, `production`, `test`

```env
NODE_ENV=development
```

**Why it matters**:
- **Development**: Enables detailed error messages, logging
- **Production**: Optimizes performance, hides stack traces

**Usage in code**:
```javascript
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));  // Enable request logging
}
```

---

### **2. PORT**
**Purpose**: Port number for the Express server  
**Default**: 5000

```env
PORT=5000
```

**Why it matters**:
- Server needs a port to listen on
- Can change for different environments (dev: 5000, prod: 80/443)

**Usage in code**:
```javascript
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
```

---

### **3. MONGO_URI**
**Purpose**: MongoDB connection string  
**Format**: `mongodb://host:port/database_name`

```env
# Local MongoDB
MONGO_URI=mongodb://localhost:27017/coursevault

# MongoDB Atlas (Cloud)
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/coursevault?retryWrites=true&w=majority
```

**Connection String Parts**:
```
mongodb://username:password@host:port/database_name?options
│         │        │        │    │    │            │
│         │        │        │    │    │            └─ Query options
│         │        │        │    │    └─ Database name
│         │        │        │    └─ Port (default: 27017)
│         │        │        └─ Host (localhost, IP, or cluster URL)
│         │        └─ Password (if authentication enabled)
│         └─ Username (if authentication enabled)
└─ Protocol (mongodb:// or mongodb+srv://)
```

**Why it matters**:
- Connects application to database
- Different databases for dev/prod
- Credentials not exposed in code

**Usage in code**:
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
};
```

---

### **4. JWT_SECRET**
**Purpose**: Secret key for JWT token generation and verification  
**Format**: Long random string (minimum 32 characters)

```env
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

**How to generate a strong secret**:
1. Online tool: https://randomkeygen.com/
2. Command line (Linux/Mac):
   ```bash
   openssl rand -base64 32
   ```
3. Node.js:
   ```javascript
   require('crypto').randomBytes(32).toString('hex')
   ```

**Example strong secret**:
```env
JWT_SECRET=a7f9d3e8b2c1f5a4d6e8b9c7a5f3d2e1b8c6a4f2d9e7b5c3a1f8d6e4b2c9a7f5
```

**Why it matters**:
- Used to sign JWT tokens
- If compromised, attackers can create fake tokens
- MUST be kept secret and never committed to Git

**Usage in code**:
```javascript
const jwt = require('jsonwebtoken');

// Generate token
const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
});

// Verify token
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

---

### **5. JWT_EXPIRE**
**Purpose**: JWT token expiration time  
**Format**: Time string (1d, 7d, 24h, 30m)

```env
JWT_EXPIRE=30d
```

**Valid Formats**:
```
s   seconds    (e.g., 60s = 60 seconds)
m   minutes    (e.g., 30m = 30 minutes)
h   hours      (e.g., 24h = 24 hours)
d   days       (e.g., 7d = 7 days)
```

**Examples**:
```env
JWT_EXPIRE=1h     # 1 hour (short-lived, more secure)
JWT_EXPIRE=1d     # 1 day (good for most apps)
JWT_EXPIRE=7d     # 7 days (good for mobile apps)
JWT_EXPIRE=30d    # 30 days (convenient but less secure)
```

**Trade-offs**:
- **Shorter expiration**: More secure, but users re-login frequently
- **Longer expiration**: More convenient, but higher security risk

**Why it matters**:
- Limits how long a stolen token is valid
- Balance between security and user experience

---

### **6. CLIENT_URL**
**Purpose**: Frontend application URL (for CORS)  
**Format**: Full URL with protocol

```env
# Development
CLIENT_URL=http://localhost:3000

# Production
CLIENT_URL=https://coursevault.com
```

**Why it matters**:
- Configures CORS (Cross-Origin Resource Sharing)
- Allows only specified frontend to access API
- Prevents unauthorized websites from using your API

**Usage in code**:
```javascript
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));
```

---

## 🛠️ Setup Instructions

### **Step 1: Create .env file**
In the `server/` directory, create a file named `.env`:
```bash
cd server
touch .env  # Linux/Mac
# OR
type nul > .env  # Windows
```

### **Step 2: Copy from .env.example**
```bash
cp .env.example .env  # Linux/Mac
# OR
copy .env.example .env  # Windows
```

### **Step 3: Update values**
Open `.env` and change the values:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/coursevault
JWT_SECRET=a7f9d3e8b2c1f5a4d6e8b9c7a5f3d2e1b8c6a4f2d9e7b5c3a1f8d6e4b2c9a7f5
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

### **Step 4: Add .env to .gitignore**
Make sure `.env` is in `.gitignore`:
```
# .gitignore
.env
node_modules/
uploads/
```

**Important**: NEVER commit `.env` to Git!

---

## 🚀 Loading Environment Variables

### **In server.js (First line)**
```javascript
// MUST be the first line
require('dotenv').config();

// Now you can use process.env
console.log(process.env.PORT);  // 5000
console.log(process.env.JWT_SECRET);  // your_secret_key
```

### **Accessing Variables**
```javascript
// Anywhere in your code
const port = process.env.PORT;
const dbUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;
```

### **With Default Values**
```javascript
const port = process.env.PORT || 5000;  // Use 5000 if PORT not set
const env = process.env.NODE_ENV || 'development';
```

---

## 🌍 Environment-Specific Configs

### **Development (.env.development)**
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/coursevault_dev
JWT_SECRET=dev_secret_key_for_testing_only
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

### **Production (.env.production)**
```env
NODE_ENV=production
PORT=80
MONGO_URI=mongodb+srv://prod_user:password@cluster.mongodb.net/coursevault?retryWrites=true&w=majority
JWT_SECRET=super_strong_production_secret_key_64_characters_long_abc123xyz
JWT_EXPIRE=30d
CLIENT_URL=https://coursevault.com
```

**Switching environments**:
```bash
# Development
cp .env.development .env

# Production
cp .env.production .env
```

---

## 🔒 Security Best Practices

### **1. Never Commit .env**
```bash
# .gitignore
.env
.env.local
.env.*.local
```

### **2. Use Strong Secrets**
❌ Bad: `JWT_SECRET=mysecret`  
✅ Good: `JWT_SECRET=a7f9d3e8b2c1f5a4d6e8b9c7a5f3d2e1b8c6a4f2d9e7b5c3a1f8d6e4b2c9a7f5`

### **3. Different Secrets Per Environment**
- Development secret: Can be simple for testing
- Production secret: MUST be complex and unique

### **4. Rotate Secrets Regularly**
Change `JWT_SECRET` periodically (invalidates all tokens)

### **5. Use Environment Variables in Production**
Don't use `.env` files in production. Use:
- **Heroku**: Config Vars (Settings → Config Vars)
- **AWS**: Parameter Store or Secrets Manager
- **Vercel/Netlify**: Environment Variables in dashboard
- **Docker**: docker-compose environment section

---

## 🧪 Verifying Environment Variables

### **Check if loaded**
```javascript
// server.js
require('dotenv').config();

console.log('Environment Variables:');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);
console.log('MONGO_URI:', process.env.MONGO_URI ? '✓ Set' : '✗ Not Set');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✓ Set' : '✗ Not Set');
console.log('JWT_EXPIRE:', process.env.JWT_EXPIRE);
console.log('CLIENT_URL:', process.env.CLIENT_URL);
```

### **Missing variable check**
```javascript
const requiredEnvVars = [
    'MONGO_URI',
    'JWT_SECRET',
    'PORT'
];

requiredEnvVars.forEach(varName => {
    if (!process.env[varName]) {
        console.error(`Error: ${varName} is not defined in .env`);
        process.exit(1);
    }
});
```

---

## 📦 .env.example File

**Purpose**: Show what variables are needed without revealing actual values

```env
# .env.example
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/database_name
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

**Safe to commit**: No sensitive data, just template

---

## ❌ Common Mistakes

### **1. Forgetting to load dotenv**
```javascript
// ❌ Wrong
const port = process.env.PORT;  // undefined

// ✅ Correct
require('dotenv').config();
const port = process.env.PORT;  // 5000
```

### **2. Loading dotenv too late**
```javascript
// ❌ Wrong
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI);  // undefined
require('dotenv').config();

// ✅ Correct
require('dotenv').config();  // FIRST!
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI);  // Works
```

### **3. Committing .env to Git**
```bash
# Check if .env is tracked
git status

# If accidentally committed:
git rm --cached .env
echo ".env" >> .gitignore
git commit -m "Remove .env from Git"
```

### **4. Hardcoding values**
```javascript
// ❌ Bad
const secret = 'my_secret_key';

// ✅ Good
const secret = process.env.JWT_SECRET;
```

---

## 📊 Summary

| Variable | Purpose | Example Value |
|----------|---------|---------------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 5000 |
| `MONGO_URI` | Database connection | mongodb://localhost:27017/coursevault |
| `JWT_SECRET` | Token signing key | a7f9d3e8b2c1f5a4d6e8b9c7a5f3d2e1 |
| `JWT_EXPIRE` | Token expiration | 30d |
| `CLIENT_URL` | Frontend URL | http://localhost:3000 |

**Security Checklist**:
- ✅ .env in .gitignore
- ✅ Strong JWT secret
- ✅ .env.example committed
- ✅ Different secrets per environment
- ✅ dotenv loaded first in server.js

This environment setup is **production-ready** and follows **security best practices**!
