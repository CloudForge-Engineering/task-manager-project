
const API_BASE_URL = 'http://44.203.132.229:3000';

export async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const contentType = response.headers.get('content-type');

    const data =
        contentType && contentType.includes('application/json')
            ? await response.json()
            : null;

    if (!response.ok) {
        throw new Error(
            data?.error ||
            data?.message ||
            'Something went wrong'
        );
    }

    return data;
}


