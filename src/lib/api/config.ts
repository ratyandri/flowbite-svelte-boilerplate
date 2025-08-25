const getEnvVar = (key: string, defaultValue = '') => {
  return import.meta.env[key] || defaultValue;
};

export const API_CONFIG = {
    baseURL: getEnvVar('API_BASE_URL') || 'http://localhost:8080',
    timeout: 30000,
    retryAttempts: +getEnvVar('API_RETRY_ATTEMPTS', '0') || 3,
    Headers: {
        'Content-Type': 'application/json',
    }
}

export const getApiUrl = (endpoint: string = '') => {
  const baseUrl = API_CONFIG.baseURL.replace(/\/$/, '');
  return `${baseUrl}${endpoint}`;
};

export const ENDPOINTS = {
    auth: {
        login: '/admin/auth/login'
    }
}

export const API_STATUS = {
    SUCCESS: 'success',
    ERROR: 'error',
    LOADING: 'loading'
}

export const FEATURES = {
    enableAuth: getEnvVar('ENABLE_AUTH', 'true').toLowerCase() === 'true',
    enableNotification: getEnvVar('ENABLE_NOTIFICATION', 'true').toLowerCase() === 'true',
    enableFileUpload: getEnvVar('ENABLE_FILE_UPLOAD', 'true').toLowerCase() === 'true',
    enableRealtime: getEnvVar('ENABLE_REALTIME', 'true').toLowerCase() === 'true'
}

export const ENV_INFO = {
    isDevelopment: getEnvVar('NODE_ENV', 'development').toLowerCase() === 'development',
    isProduction: getEnvVar('NODE_ENV', 'development').toLowerCase() === 'production',
    appName: getEnvVar('APP_NAME', 'admin'),
    appVersion: getEnvVar('APP_VERSION', '1.0.0'),
    environment: getEnvVar('environment', 'local')
}
