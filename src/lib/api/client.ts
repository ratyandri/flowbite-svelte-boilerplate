import { browser } from '$app/environment';
import { goto } from '$app/navigation';
import { API_CONFIG, ENV_INFO, getApiUrl } from './config';
import type { QueryParams } from './interface';

class ApiError extends Error {
	status: number;
	data: null;
	constructor(message: string | undefined, status: number, data: any = null) {
		super(message);
		this.status = status;
		this.data = data;
		this.name = 'ApiError';
	}
}
class ApiCLient {
	defaultHeaders: object;
	timeout: number;
	retryAttempts: number;
	baseURL: string;

	constructor() {
		this.defaultHeaders = API_CONFIG.Headers;
		this.timeout = API_CONFIG.timeout;
		this.retryAttempts = API_CONFIG.retryAttempts;
		this.baseURL = API_CONFIG.baseURL;
	}

	getToken() {
		return localStorage.getItem('auth_token');
	}

	setToken(token: string | null) {
		if (!browser) return;
		if (token) {
			localStorage.setItem('auth_token', token);
		} else {
			localStorage.removeItem('auth_token');
		}
	}

	handleUnauthorized() {
		if (!browser) return;

		this.setToken(null);

		goto('/');
	}

	async request(endpoint: string, options: any = {}, retryCount = 0): Promise<any> {
		const url = getApiUrl(endpoint);
		const token = this.getToken();

		const config = {
			headers: {
				...this.defaultHeaders,
				...options(token && { Authorization: 'Bearer ${token}' }),
				...options.headers
			},
			signal: AbortSignal.timeout(this.timeout),
			...options
		};

		try {
			if (ENV_INFO.isDevelopment) {
				console.log("API Request: ${options.method || 'GET'}", url, {
					headersL: config.headers,
					body: options.body
				});
			}

			const response = await fetch(url, config);

			if (response.status === 401) {
				this.handleUnauthorized();
				throw new ApiError('Unauthorized', 401);
			}

			if (response.status === 403) {
				throw new ApiError('Forbidden - Access denied', 403);
			}

			if (response.status === 404) {
				throw new ApiError('Resource not found', 404);
			}

			if (response.status === 429) {
				throw new ApiError('Too many requests - Please try again later', 429);
			}

			if (response.status >= 500) {
				// Retry on server errors
				if (retryCount < this.retryAttempts) {
					const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
					await new Promise((resolve) => setTimeout(resolve, delay));
					return this.request(endpoint, options, retryCount + 1);
				}
				throw new ApiError('Server error - Please try again later', response.status);
			}

			if (!response.ok) {
				const errorData = await response.json().catch(() => ({}));
				throw new ApiError(
					errorData.message || `Request failed with status ${response.status}`,
					response.status,
					errorData
				);
			}

			const contentType = response.headers.get('content-type');
			if (contentType && contentType.includes('application/json')) {
				const data = await response.json();

				if (ENV_INFO.isDevelopment) {
					console.log(`✅ API Response: ${options.method || 'GET'} ${url}`, data);
				}

				return data;
			}

			return response;
		} catch (error: any) {
			if (error instanceof ApiError) {
				throw error;
			}

			// Handle timeout and network errors
			if (error.name === 'AbortError') {
				throw new ApiError('Request timeout', 408);
			}

			// Retry on network errors
			if (retryCount < this.retryAttempts && !error.status) {
				const delay = Math.pow(2, retryCount) * 1000;
				await new Promise((resolve) => setTimeout(resolve, delay));
				return this.request(endpoint, options, retryCount + 1);
			}

			console.error('Network error:', error);
			throw new ApiError('Network error - Please check your connection', 0, {
				originalError: error
			});
		}
	}

	get(endpoint: string, params: QueryParams = {}) {
		const url = new URL(endpoint, this.baseURL);

		Object.keys(params).forEach((key) => {
			const value = params[key];

			if (Array.isArray(value)) {
				// Handle array values like q[0]=1, q[1]=2
				value.forEach((item, index) => {
					if (item !== null && item !== undefined) {
						url.searchParams.append(`${key}[${index}]`, String(item));
					}
				});
			} else if (value !== null && value !== undefined) {
				// Handle single value query params
				url.searchParams.append(key, String(value));
			}
		});

		return this.request(url.pathname + url.search, { method: 'GET' });
	}

    post (endpoint: string, data: any = {}) {
        return this.request(endpoint, { method: 'POST', body: data ? JSON.stringify(data) : null });
    }

    put (endpoint: string, data: any = {}) {
        return this.request(endpoint, { method: 'PUT', body: data ? JSON.stringify(data) : null });
    }

    delete (endpoint: string) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    patch (endpoint: string, data: any = {}) {
        return this.request(endpoint, { method: 'PATCH', body: data ? JSON.stringify(data) : null });
    }

    upload(endpoint: string, formData: FormData) {
        return this.request(endpoint, { method: 'POST', body: formData, headers: {} });
    }
}
