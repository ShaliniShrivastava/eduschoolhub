
import apiClient from "../../../app-services/apiClient";

// Get active subscription plans
export const getActivePlans = async () => {
  const response = await apiClient.get(
    "/plans/active"
  );

  return response.data.plans || [];
};

// Validate individual school creation step
export const validateSchoolStep = async (
  step,
  data
) => {
  const response = await apiClient.post(
    `/schools/validate/${step}`,
    data
  );

  return response.data;
};

// Create school using saved information
export const createSchool = async () => {
  const response = await apiClient.post(
    "/schools/create",
    {
      confirmDetails: true,
    }
  );

  return response.data;
};

// Get all schools
export const getAllSchools = async (
  params = {}
) => {
  const response = await apiClient.get(
    "/schools",
    { params }
  );

  return response.data;
};

// Get school statistics
export const getSchoolStats = async () => {
  const response = await apiClient.get(
    "/schools/stats"
  );

  return response.data;
};

// Get school by ID
export const getSchoolById = async (id) => {
  const response = await apiClient.get(
    `/schools/${id}`
  );

  return response.data;
};

// Update school details
export const updateSchool = async (
  id,
  data
) => {
  const response = await apiClient.put(
    `/schools/${id}`,
    data
  );

  return response.data;
};

// Update school status
export const updateSchoolStatus = async (
  id,
  isActive
) => {
  const response = await apiClient.patch(
    `/schools/${id}/status`,
    { isActive }
  );

  return response.data;
};

// Existing school admin invitation API
export const sendSchoolAdminInvite = async (
  schoolId,
  data
) => {
  const response = await apiClient.post(
    `/super-admin/schools/${schoolId}/invites`,
    data
  );

  return response.data;
};

// Get school admin invitations
export const getSchoolAdminInvites = async (
  schoolId
) => {
  const response = await apiClient.get(
    `/super-admin/schools/${schoolId}/invites`
  );

  return response.data;
};

// Resend invitation
export const resendSchoolAdminInvite = async (
  invitationId
) => {
  const response = await apiClient.post(
    `/super-admin/invites/${invitationId}/resend`
  );

  return response.data;
};

// Cancel invitation
export const cancelSchoolAdminInvite = async (
  invitationId
) => {
  const response = await apiClient.patch(
    `/super-admin/invites/${invitationId}/cancel`
  );

  return response.data;
};
