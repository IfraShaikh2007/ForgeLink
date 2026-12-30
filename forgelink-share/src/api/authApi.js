
import apiClient from "./apiClient";

// Login API
export const loginUser = (loginData) => {
    return apiClient.post("/auth/login", loginData);
};

// Registration API
export const registerCompany = (registrationData) => {
    return apiClient.post("/auth/register", registrationData);
};
