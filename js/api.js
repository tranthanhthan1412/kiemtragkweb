const API_URL = "http://252int440701.ap-1.evennode.com/252INT440701";

// Hàm bổ trợ để lấy Header có chứa Token
function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}