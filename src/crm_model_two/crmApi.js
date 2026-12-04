import axios from "axios";

const getBaseURL = () => {
  try {
    const paths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    const base = paths[0]?.API_CONFIG;
    return base ? `${base.replace(/\/+$/, "")}/api` : "";
  } catch {
    return "";
  }
};

const api = axios.create();

// Resolve the base URL on every request, so it works even if apiPaths is set later
api.interceptors.request.use((config) => {
  config.baseURL = getBaseURL();
  return config;
});

const data = (r) => r.data;

// Builds the multipart body for a lead photo. Only fields that have a value are sent
// (FormData would turn null into the text "null").
const buildLeadImageForm = (file, meta = {}) => {
  const form = new FormData();
  form.append("file", file, file.name);

  const fields = {
    clientPhotoId: meta.clientPhotoId,
    capturedAt: meta.capturedAt,
    latitude: meta.latitude,
    longitude: meta.longitude,
    accuracy: meta.accuracy,
    locationSource: meta.locationSource,
    width: meta.width,
    height: meta.height,
  };
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") form.append(key, String(value));
  });
  return form;
};

export const crm = {
  // ---- Lookups
  sources:      () => api.get("/lookups/sources").then(data),
  makes:        () => api.get("/lookups/makes").then(data),
  services:     () => api.get("/lookups/services").then(data),
  locations:    () => api.get("/lookups/locations").then(data),
  salesPersons: () => api.get("/lookups/salespersons").then(data),
  searchProducts: (q, serviceCategoryId) =>
    api.get("/products/search", { params: { q, serviceCategoryId } }).then(data),

  // ---- Leads
  getLeads:   (params) => api.get("/leads", { params }).then(data),
  getLead:    (id)     => api.get(`/leads/${id}`).then(data),
  deleteLead: (id)     => api.delete(`/leads/${id}`).then(data),
  saveLead:   (lead)   =>
    (lead.leadId
      ? api.put(`/leads/${lead.leadId}`, lead)
      : api.post("/leads", lead)
    ).then(data),

  // ---- Lead photos
  // Do NOT set Content-Type yourself: the browser adds the multipart boundary.
  uploadLeadImage: (leadId, file, meta) =>
    api
      .post(`/leads/${leadId}/images`, buildLeadImageForm(file, meta), { timeout: 60000 })
      .then(data),
  getLeadImages: (leadId) => api.get(`/leads/${leadId}/images`).then(data),

  imageMap: (params) => api.get("/lead-images/map", { params }).then(data),

  // ---- Follow-ups
  getDue:           ()         => api.get("/followups/due").then(data),
  getLeadFollowUps: (leadId)   => api.get(`/leads/${leadId}/followups`).then(data),
  addFollowUp:      (f)        => api.post("/followups", f).then(data),
  completeFollowUp: (id, body) => api.post(`/followups/${id}/complete`, body).then(data),
  deleteFollowUp:   (id)       => api.delete(`/followups/${id}`).then(data),
  getPendingFollowUps: ({ scope = 'all' } = {}) =>
  api.get('/followups/pending', { params: { scope } }).then(r => r.data),


  // ---- Post-service feedback (ASSUMED endpoint: adjust the path to match your backend)
  saveFeedback: (leadId, feedback) =>
    api.post(`/leads/${leadId}/feedback`, feedback).then(data),

  // ---- Analytics (from/to as "YYYY-MM-DD")
  summary:     (from, to)        => api.get("/analytics/summary",      { params: { from, to } }).then(data),
  trend:       (from, to, grain) => api.get("/analytics/trend",        { params: { from, to, grain } }).then(data),
  by:          (dim, from, to)   => api.get(`/analytics/by/${dim}`,    { params: { from, to } }).then(data),
  quality:     (from, to)        => api.get("/analytics/quality",      { params: { from, to } }).then(data),
  funnel:      (from, to)        => api.get("/analytics/funnel",       { params: { from, to } }).then(data),
  topProducts: (from, to)        => api.get("/analytics/top-products", { params: { from, to } }).then(data),
};