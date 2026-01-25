#!/usr/bin/env node
/**
 * Validation Script for Admin Dashboard Refactoring
 * Verifies that the refactored code follows the expected structure
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m'
};

function log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

function checkFileExists(filePath, description) {
    const fullPath = path.join(__dirname, '..', '..', '..', filePath);
    if (fs.existsSync(fullPath)) {
        log(`✓ ${description}`, colors.green);
        return true;
    } else {
        log(`✗ ${description} - File not found: ${filePath}`, colors.red);
        return false;
    }
}

function checkFileContains(filePath, patterns, description) {
    const fullPath = path.join(__dirname, '..', '..', '..', filePath);
    if (!fs.existsSync(fullPath)) {
        log(`✗ ${description} - File not found: ${filePath}`, colors.red);
        return false;
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    const missingPatterns = [];
    
    for (const pattern of patterns) {
        if (!content.includes(pattern)) {
            missingPatterns.push(pattern);
        }
    }

    if (missingPatterns.length === 0) {
        log(`✓ ${description}`, colors.green);
        return true;
    } else {
        log(`✗ ${description}`, colors.red);
        return false;
    }
}

function checkFileDoesNotContain(filePath, patterns, description) {
    const fullPath = path.join(__dirname, '..', '..', '..', filePath);
    if (!fs.existsSync(fullPath)) {
        log(`✗ ${description} - File not found: ${filePath}`, colors.red);
        return false;
    }

    const content = fs.readFileSync(fullPath, 'utf8');
    const foundPatterns = [];
    
    for (const pattern of patterns) {
        if (content.includes(pattern)) {
            foundPatterns.push(pattern);
        }
    }

    if (foundPatterns.length === 0) {
        log(`✓ ${description}`, colors.green);
        return true;
    } else {
        log(`✗ ${description}`, colors.yellow);
        return false;
    }
}

function main() {
    log('\n=== Admin Dashboard Refactoring Validation ===\n', colors.blue);
    
    let passed = 0;
    let failed = 0;

    // Check utils.js exists and has required functions
    log('1. Checking Shared Utilities (utils.js):', colors.blue);
    if (checkFileExists('client/js/utils.js', 'utils.js file exists')) passed++; else failed++;
    if (checkFileContains('client/js/utils.js', 
        ['isAuthenticated', 'getCurrentUser', 'getAuthToken', 'checkAuth', 'logout', 'showToast', 'escapeHtml', 'apiCall'],
        'utils.js contains all required functions')) passed++; else failed++;

    // Check admin-dashboard.js refactoring
    log('\n2. Checking Admin Dashboard (admin-dashboard.js):', colors.blue);
    if (checkFileDoesNotContain('client/js/admin-dashboard.js',
        ['const API_URL = \'http://localhost:5000/api\'', 'function logout()', 'function showToast('],
        'admin-dashboard.js removed duplicate functions')) passed++; else failed++;
    if (checkFileContains('client/js/admin-dashboard.js',
        ['checkAuth', 'escapeHtml(', 'apiCall('],
        'admin-dashboard.js uses shared utilities')) passed++; else failed++;

    // Check HTML files updated
    log('\n3. Checking HTML Files:', colors.blue);
    if (checkFileContains('client/admin-dashboard.html',
        ['<script src="js/utils.js"></script>'],
        'admin-dashboard.html includes utils.js')) passed++; else failed++;

    // Check backend security fix
    log('\n4. Checking Backend Security (adminController.js):', colors.blue);
    if (checkFileDoesNotContain('server/src/controllers/adminController.js',
        ['newPassword: newPassword'],
        'adminController.js does not return password in response')) passed++; else failed++;

    // Summary
    log('\n=== Validation Summary ===\n', colors.blue);
    log(`Passed: ${passed}`, colors.green);
    log(`Failed: ${failed}`, colors.red);
    log(`Total: ${passed + failed}`, colors.blue);
    
    if (failed === 0) {
        log('\n✓ All validations passed!\n', colors.green);
        process.exit(0);
    } else {
        log('\n✗ Some validations failed.\n', colors.red);
        process.exit(1);
    }
}

main();
