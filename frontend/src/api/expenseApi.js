const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BASE_URL = `${API_URL}/api/expenses`;

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
};

export const listExpenses = async (category = '') => {
  const url = category ? `${BASE_URL}?category=${category}` : BASE_URL;
  const response = await fetch(url);
  return handleResponse(response);
};

export const addExpense = async (expense) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(expense),
  });
  return handleResponse(response);
};

export const deleteExpense = async (id) => {
  const response = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
  return handleResponse(response);
};
