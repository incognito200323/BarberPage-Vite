export function getAuthHeaders(conJson = true) {
const token = localStorage.getItem('token');
const headers = {};

if (conJson) {
    headers['Content-Type'] = 'application/json';
}
if (token) {
    headers['Authorization'] = `Bearer ${token}`;
}

return headers;
}