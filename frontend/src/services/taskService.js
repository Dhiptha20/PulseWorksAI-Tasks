import api from '../api.js';

export const getTasks = () => api.get('/tasks');
export const createTask = (task) => api.post('/tasks', task);
export const updateTask = (id, task) => api.put(`/tasks/${id}`, task);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const uploadAttachment = (taskId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/tasks/${taskId}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
};
export const deleteAttachment = (taskId, publicId) =>
    api.delete(`/tasks/${taskId}/attachments/${encodeURIComponent(publicId)}`);

export const analyseTask = (content) => api.post('/analyse/analyze', { content });