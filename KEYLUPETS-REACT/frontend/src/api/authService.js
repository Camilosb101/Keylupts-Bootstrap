// Pertenece a: Clase 03
import axiosClient from './axiosClient';

export async function iniciarSesion(email, password) {
  const { data } = await axiosClient.post('/auth/login', { email, password });
  return data;
}

export async function obtenerPerfil() {
  const { data } = await axiosClient.get('/auth/perfil');
  return data;
}