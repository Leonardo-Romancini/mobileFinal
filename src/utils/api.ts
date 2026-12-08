import axios from "axios";

export const api = axios.create({
  baseURL: "http://10.10.84.210:3000",
});

api.interceptors.request.use((request) => {
  console.log("INTERCEPTANDO REQUISIÇÃO");
  console.log("URL:", request.url);
  console.log("CORPO:", request.data);
  console.log("--------");

  return request;
});