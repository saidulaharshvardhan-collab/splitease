const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BASE_URL = `${API_URL}/api/groups`;

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
};

export const listGroupExpenses = async (groupId) => {
  const response = await fetch(`${BASE_URL}/${groupId}/expenses`);
  return handleResponse(response);
};

export const createGroupExpense = async (groupId, expense) => {
  const response = await fetch(`${BASE_URL}/${groupId}/expenses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(expense),
  });

  return handleResponse(response);
};