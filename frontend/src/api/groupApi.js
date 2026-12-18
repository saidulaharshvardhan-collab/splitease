
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BASE_URL = `${API_URL}/api/groups`;

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
};

export const listGroups = async () => {
  const response = await fetch(BASE_URL);
  return handleResponse(response);
};

export const createGroup = async (group) => {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(group),
  });

  return handleResponse(response);
};

export const addGroupMember = async (groupId, name) => {
  const response = await fetch(`${BASE_URL}/${groupId}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });

  return handleResponse(response);
};
