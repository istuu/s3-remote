import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export const getFiles = async (prefix?: string, page?: number, pageSize?: number, search?: string) => {
  const params: any = {};
  if (prefix) params.prefix = prefix;
  if (page) params.page = page;
  if (pageSize) params.pageSize = pageSize;
  if (search) params.search = search;

  const response = await axios.get(`${API_URL}/files`, { params });
  return response.data;
};

export const uploadFile = async (prefix: string, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const url = `${API_URL}/files/upload${prefix ? `?prefix=${encodeURIComponent(prefix)}` : ''}`;
  try {
    const response = await axios.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (err: any) {
    if (err.response && err.response.data && err.response.data.message) {
      throw new Error(err.response.data.message);
    }
    throw new Error('Upload failed');
  }
};

export const deleteFile = async (path: string) => {
  try {
    const response = await axios.delete(`${API_URL}/files/delete`, {
      data: { path },
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (err: any) {
    if (err.response && err.response.data && err.response.data.message) {
      throw new Error(err.response.data.message);
    }
    throw new Error('Delete failed');
  }
};

export const renameFile = async (oldPath: string, newPath: string) => {
  try {
    const response = await axios.put(`${API_URL}/files/rename`, {
      oldPath,
      newPath,
    }, {
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (err: any) {
    if (err.response && err.response.data && err.response.data.message) {
      throw new Error(err.response.data.message);
    }
    throw new Error('Rename failed');
  }
};
