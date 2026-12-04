import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { LeadEntryForm } from './LeadEntryForm';
import { LeadList } from './LeadList';
import { WonLeadsView } from './WonLeadsView';
import { LostLeadsView } from './LostLeadsView';
import { ReportsView } from './ReportsView';
import { LeadFormModal } from './LeadFormModal';
import { LeadDetailDrawer } from './LeadDetailDrawer';
import { MarkLostModal } from './MarkLostModal';
import { PostServiceFeedbackModal } from './PostServiceFeedbackModal';
import { ProductSearchModal } from './ProductSearchModal';
import { DashboardAnalytics } from './DashboardAnalytics';
import { crm } from "./crmApi"; // Points to your API layer
import { X } from 'lucide-react';




const todayISO = () => new Date().toISOString().split('T')[0];

// Anything that isn't won/lost counts as an open ("active") lead
const normalizeStatus = (s) => {
  const v = (s || '').toLowerCase();
  return v === 'won' || v === 'lost' ? v : 'active';
};

// The server needs the numeric lead id; the UI id looks like "UAE-LD-12"
const getNumericLeadId = (lead) =>
  lead?.leadId ?? Number(String(lead?.id).replace('UAE-LD-', ''));

// Convert a follow-up from the API into the shape LeadList / LeadDetailDrawer expect.
// NOTE: if your API uses different field names, add them here.
const mapFollowUp = (f) => ({
  ...f,
  id: f.followUpId ?? f.id,
  date: String(f.followUpDate ?? f.dueDate ?? f.date ?? '').split('T')[0],
  type: f.type ?? f.mode ?? f.followUpType ?? 'Call',
  notes: f.notes ?? f.remarks ?? '',
  status: ['completed', 'done', 'closed'].includes(String(f.status ?? '').toLowerCase())
    ? 'completed'
    : 'pending',
});

// Accepts either an array or { items: [...] }
const toArray = (res) => (Array.isArray(res) ? res : res?.items || []);

// Find a lookup item's id by its name (case-insensitive). Returns undefined if not found.
const findIdByName = (list, name) => {
  if (!name) return undefined;
  const target = String(name).trim().toLowerCase();
  const match = (list || []).find((i) => String(i.name).trim().toLowerCase() === target);
  return match?.id;
};

export default function CrmModelTwoParent() {

  const API_PATHS = localStorage.getItem("apiPaths")
  ? JSON.parse(localStorage.getItem("apiPaths"))
  : "-";


const [popupLead, setPopupLead] = useState(null);
const [leadImages, setLeadImages] = useState([]);
const [loadingImages, setLoadingImages] = useState(false);

const getApiOrigin = () => {
  try {
    const paths = JSON.parse(localStorage.getItem("apiPaths") || "[]");
    const base = paths[0]?.API_CONFIG;
    return base ? base.replace(/\/+$/, "") : "";
  } catch {
    return "";
  }
};

const handleOpenLeadImages = async (lead) => {
  const leadId = lead.leadId ?? lead.numericId ?? lead.id;
  setPopupLead(lead);
  setLeadImages([]);
  setLoadingImages(true);

  try {
    const rows = await crm.getLeadImages(leadId);
    setLeadImages(Array.isArray(rows) ? rows : []);
  } catch {
    setLeadImages([]);
  } finally {
    setLoadingImages(false);
  }
};

const handleClosePopup = () => {
  setPopupLead(null);
  setLeadImages([]);
};

  const [leads, setLeads] = useState([]);
  const [activeTab, setActiveTab] = useState('newLead');

  // Lookup lists (id + name) so form names can be converted to ids when saving
  const [lookups, setLookups] = useState({
    makes: [],
    sales: [],
    locations: [],
    sources: [],
    services: [],
  });

  // Modals and Drawers
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false);
  const [isProductSearchModalOpen, setIsProductSearchModalOpen] = useState(false);
  const [productSearchMaxAmount, setProductSearchMaxAmount] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);

  // Mark Lost modal target
  const [leadToMarkLost, setLeadToMarkLost] = useState(null);

  // Feedback modal target
  const [leadForFeedback, setLeadForFeedback] = useState(null);

  // ---------------------------------------------------------------------------
  // Load leads + lookups + follow-ups from the API (no local storage)
  // ---------------------------------------------------------------------------
  const loadLeadsFromApi = async () => {
    const [leadsRes, followUpsRes, makesRes, salesRes, locRes, sourcesRes, servicesRes] =
      await Promise.all([
        crm.getLeads(),
        crm.getPendingFollowUps({ scope: 'all' }).catch(() => []), // ONE call for all follow-ups
        crm.makes().catch(() => []),
        crm.salesPersons().catch(() => []),
        crm.locations().catch(() => []),
        crm.sources().catch(() => []),
        crm.services().catch(() => []),
      ]);

    // Keep the lookup lists so handleCreateLead can convert names -> ids
    setLookups({
      makes: toArray(makesRes),
      sales: toArray(salesRes),
      locations: toArray(locRes),
      sources: toArray(sourcesRes),
      services: toArray(servicesRes),
    });

    const rawItems = toArray(leadsRes);

    // group follow-ups by lead
    const followUpsByLead = {};
    toArray(followUpsRes).forEach((f) => {
      const key = String(f.leadId ?? f.LeadId);
      (followUpsByLead[key] ||= []).push(f);
    });

    // Lookup arrays -> maps
    const makesMap = Object.fromEntries(toArray(makesRes).map((m) => [m.id, m.name]));
    const salesMap = Object.fromEntries(toArray(salesRes).map((s) => [s.id, s.name]));
    const locMap = Object.fromEntries(toArray(locRes).map((l) => [l.id, l.name]));
    const sourcesMap = Object.fromEntries(toArray(sourcesRes).map((so) => [so.id, so.name]));
    const servicesMap = Object.fromEntries(toArray(servicesRes).map((se) => [se.id, se.name]));

    return rawItems.map((item) => {
      const numericId = item.leadId ?? item.id;

      return {
        ...item,
        id: item.id || `UAE-LD-${item.leadId}`,
        customerName: item.customerName || item.name || 'Unknown Customer',
        status: normalizeStatus(item.status),

        make: item.make || makesMap[item.makeId] || 'Other',
        assignedAgent: item.assignedAgent || salesMap[item.salesPersonId] || 'Unassigned',
        department: item.department || locMap[item.locationId] || 'General',
        emirate: item.emirate || locMap[item.locationId] || 'Dubai',
        source: item.source || sourcesMap[item.sourceId] || 'Direct',
        subCategory: item.subCategory || servicesMap[item.serviceCategoryId] || 'General',
        budgetAed: item.budgetAed ?? item.budgetAmount ?? 0,

        followUps: (followUpsByLead[String(numericId)] || []).map(mapFollowUp),
      };
    });
  };

  useEffect(() => {
    async function fetchInitialData() {
      try {
        setLeads(await loadLeadsFromApi());
      } catch (error) {
        console.error('Could not fetch leads or lookups from API:', error);
        setLeads([]);
      }
    }
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pure state updater without local storage persistence
  const updateLeads = (newLeads) => {
    setLeads(newLeads);

    if (selectedLead) {
      const refreshed =
        newLeads.find((l) => l.id === selectedLead.id || l.leadId === selectedLead.leadId) || null;
      setSelectedLead(refreshed);
    }
  };

  const handleResetData = async () => {
    if (window.confirm('Refresh CRM records from the API server?')) {
      try {
        setLeads(await loadLeadsFromApi());
        setSelectedLead(null);
      } catch (error) {
        console.error('Failed to refresh leads from API:', error);
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Create or update a Lead via the API payload contract
  // NOTE: this re-throws on failure so the form can show server errors inline
  // and keep what the user typed.
  // ---------------------------------------------------------------------------
  const handleCreateLead = async (leadData) => {
    const today = todayISO();

    // Convert the form's names (source, make, department...) into the ids the API expects.
    // Falls back to an explicit id on leadData, then to the old default of 1.
    const sourceId =
      leadData.sourceId ?? findIdByName(lookups.sources, leadData.source) ?? 1;

    const makeId =
      leadData.makeId ??
      findIdByName(lookups.makes, leadData.make) ??
      findIdByName(lookups.makes, 'Other') ?? // custom brands typed under "Other"
      1;

    const serviceCategoryId =
      leadData.serviceCategoryId ?? findIdByName(lookups.services, leadData.subCategory) ?? 1;

    const locationId =
      leadData.locationId ?? findIdByName(lookups.locations, leadData.department) ?? 1;

    const salesPersonId =
      leadData.salesPersonId ?? findIdByName(lookups.sales, leadData.assignedAgent) ?? 1;

    const budgetAmount = Number(leadData.budgetAmount ?? leadData.budgetAed) || 0;
    const modelYear = Number(leadData.modelYear ?? leadData.year) || new Date().getFullYear();


    console.log('assignedAgent:', leadData.assignedAgent,
            '| salesPersonId:', leadData.salesPersonId,
            '| lookups.sales:', lookups.sales);

    const payload = {
      leadId: leadData.leadId || 0,
      customerName: leadData.customerName || 'Test Customer',
      contactPerson: leadData.contactPerson || '',
      phone: leadData.phone || '',
      email: leadData.email || null, // null (not '') so the backend email validator passes
      sourceId: Number(sourceId),
      makeId: Number(makeId),
      model: leadData.model || '',
      modelYear,
      serviceCategoryId: Number(serviceCategoryId),
      budgetAmount,
      locationId: Number(locationId),
      salesPersonId: Number(salesPersonId),
      productIds: leadData.productIds || [1],
      leadQuality: leadData.leadQuality || 'Hot',
      status: leadData.status || 'New',
      closedValue: leadData.closedValue || 0,
      notes: leadData.notes || '',
    };

    console.log('payload.salesPersonId:', payload.salesPersonId);

    try {
      const savedResponse = await crm.saveLead(payload);

      const newLead = {
        ...leadData,
        ...savedResponse,
        id: savedResponse?.leadId
          ? `UAE-LD-${savedResponse.leadId}`
          : `UAE-LD-${1000 + leads.length + 1}`,
        customerName: savedResponse?.customerName || leadData.customerName,
        status: 'active',
        createdAt: today,
        updatedAt: today,
        budgetAed: payload.budgetAmount,
        followUps: [],
      };

      const updated = [newLead, ...leads];
      updateLeads(updated);
      setSelectedLead(newLead);
      setIsNewLeadModalOpen(false);

      // The form needs the server's numeric lead id to queue/upload photos and location.
      return { id: savedResponse?.leadId ?? savedResponse?.id ?? null };
    } catch (error) {
      console.error('Failed to save lead via API:', error.response?.data || error);
      throw error; // let the calling form show the error and keep its data
    }
  };

  // Uploads one queued photo. Throwing keeps it in the outbox; the message shows in the amber panel.
  const handleUploadLeadImage = async (leadId, file, meta) => {
    try {
      await crm.uploadLeadImage(leadId, file, meta);
    } catch (error) {
      const d = error.response?.data;
      const message =
        d?.message || d?.title || (typeof d === 'string' ? d : '') || error.message || 'Photo upload failed';
      throw new Error(message);
    }
  };

  // The popup modal doesn't handle inline errors, so it keeps the alert
  const handleCreateLeadFromModal = async (leadData) => {
    try {
      await handleCreateLead(leadData);
    } catch {
      alert('Error saving lead to server. Please verify your connection.');
    }
  };

  // ---------------------------------------------------------------------------
  // Follow-ups: saved to / loaded from the API
  // ---------------------------------------------------------------------------

  // Add a follow-up -> POST /followups
  const handleAddFollowUp = async (leadId, followUpData) => {
    const lead = leads.find((l) => l.id === leadId || l.leadId === leadId);
    if (!lead) return;

    const numericLeadId = getNumericLeadId(lead);

    try {
      // 1. Save to the API (adjust these field names to match your backend model)
      const saved = await crm.addFollowUp({
        leadId: numericLeadId,
        followUpDate: followUpData.date, // "YYYY-MM-DD"
        type: followUpData.type, // Call / WhatsApp / Visit ...
        notes: followUpData.notes,
      });

      // 2. Work out the follow-up list for this lead
      let followUps;
      const serverId = saved?.followUpId ?? saved?.id;

      if (serverId) {
        // API returned the new id: add it to the top of the list
        const newFollowUp = mapFollowUp({
          ...followUpData,
          followUpId: serverId,
          leadId: numericLeadId,
          status: 'pending',
          createdAt: new Date().toISOString(),
        });
        followUps = [newFollowUp, ...(lead.followUps || [])];
      } else {
        // API did not return an id: reload this lead's follow-ups from the server
        followUps = toArray(await crm.getLeadFollowUps(numericLeadId)).map(mapFollowUp);
      }

      // 3. Update the screen
      updateLeads(
        leads.map((l) => (l === lead ? { ...l, updatedAt: todayISO(), followUps } : l))
      );
    } catch (err) {
      console.error('Failed to save follow-up:', err.response?.data || err);
      alert('Could not save the follow-up to the server.');
    }
  };

  // Complete a follow-up -> POST /followups/{id}/complete
  const handleToggleFollowUpStatus = async (leadId, followUpId) => {
    const lead = leads.find((l) => l.id === leadId || l.leadId === leadId);
    const fu = lead?.followUps?.find((f) => f.id === followUpId);
    if (!fu) return;

    try {
      if (fu.status !== 'completed') {
        await crm.completeFollowUp(followUpId, {
          outcome: 'Completed',
          newStatus: 'Contacted', // use a status value your API accepts
          nextFollowUpDate: null,
        });
      }
      // else: there is no "reopen" endpoint in crmApi, so un-completing is screen-only

      updateLeads(
        leads.map((l) =>
          l === lead
            ? {
                ...l,
                followUps: l.followUps.map((f) =>
                  f.id === followUpId
                    ? { ...f, status: f.status === 'completed' ? 'pending' : 'completed' }
                    : f
                ),
              }
            : l
        )
      );
    } catch (err) {
      console.error('Failed to update follow-up:', err.response?.data || err);
      alert('Could not update the follow-up on the server.');
    }
  };

  // ---------------------------------------------------------------------------
  // Won / Lost / Feedback
  // ---------------------------------------------------------------------------

  // Full lead payload for PUT /leads/{id}; pass overrides for what changes
  const buildLeadPayload = (lead, overrides = {}) => {
    const budget = Number(lead.budgetAmount ?? lead.budgetAed ?? 0);
    return {
      leadId: getNumericLeadId(lead),
      customerName: lead.customerName || '',
      contactPerson: lead.contactPerson || '',
      phone: lead.phone || '',
      email: lead.email || null,
      sourceId: Number(lead.sourceId) || 1,
      makeId: Number(lead.makeId) || 1,
      model: lead.model || '',
      modelYear: Number(lead.modelYear) || new Date().getFullYear(),
      serviceCategoryId: Number(lead.serviceCategoryId) || 1,
      budgetAmount: budget,
      locationId: Number(lead.locationId) || 1,
      salesPersonId: Number(lead.salesPersonId) || 1,
      productIds: lead.productIds || [],
      leadQuality: lead.leadQuality || 'Hot',
      status: lead.status || 'New',
      closedValue: Number(lead.closedValue) || 0,
      notes: lead.notes || '',
      ...overrides,
    };
  };

  // Mark Lead as Won -> PUT /leads/{id} (saved to the API first, then the screen)
  const handleMarkWon = async (lead) => {
    const budget = Number(lead.budgetAmount ?? lead.budgetAed ?? 0);

    try {
      const payload = buildLeadPayload(lead, {
        status: 'Won',
        closedValue: Number(lead.closedValue) || budget, // fall back to budget if not set
      });

      await crm.saveLead(payload);

      // Only update the screen after the server accepted it
      const updated = leads.map((l) =>
        l.id === lead.id || l.leadId === lead.leadId
          ? { ...l, status: 'won', closedValue: payload.closedValue, updatedAt: todayISO() }
          : l
      );
      updateLeads(updated);
      setLeadForFeedback(lead);
    } catch (err) {
      console.error('Failed to mark lead as won:', err.response?.data || err);
      alert('Could not mark the lead as Won on the server.');
    }
  };

  // Mark Lead as Lost with Reason -> PUT /leads/{id}
  const handleSubmitMarkLost = async (reason, notes) => {
    if (!leadToMarkLost) return;
    const lead = leadToMarkLost;

    try {
      // Axios resolves for any 2xx response (200 OK, 204 No Content, etc.)
      await crm.saveLead(
        buildLeadPayload(lead, {
          status: 'Lost',
          lostReason: reason,
          lostNotes: notes,
        })
      );

      // If we reach this line, the API returned 204/200 -> Mark as Success
      const updated = leads.map((l) =>
        l.id === lead.id || l.leadId === lead.leadId
          ? { ...l, status: 'lost', lostReason: reason, lostNotes: notes, updatedAt: todayISO() }
          : l
      );
      updateLeads(updated);
      setLeadToMarkLost(null);
    } catch (err) {
      // Any 4xx/5xx status code or network drop triggers this catch block
      console.error('Failed to mark lead as lost:', err.response?.data || err);
      alert('Could not mark the lead as Lost on the server.');
      throw err; // Keeps the error inside the modal so it stays open
    }
  };

  // Reopen Lead -> PUT /leads/{id} saved to API first, then updated in local state
  const handleReopenLead = async (leadId) => {
    const lead = leads.find((l) => l.id === leadId || l.leadId === leadId);
    if (!lead) return;

    try {
      // 1. Send update payload to API
      await crm.saveLead(
        buildLeadPayload(lead, {
          status: 'New', // or 'active' depending on your backend enum
          closedValue: 0,
          lostReason: null,
          lostNotes: null,
        })
      );

      // 2. Update screen state only after server accepts the request
      const updated = leads.map((l) => {
        if (l.id === leadId || l.leadId === leadId) {
          return { 
            ...l, 
            status: 'active', 
            lostReason: null, 
            lostNotes: null, 
            updatedAt: todayISO() 
          };
        }
        return l;
      });

      updateLeads(updated);
    } catch (err) {
      console.error('Failed to reopen lead on API:', err.response?.data || err);
      alert('Could not reopen the lead on the server.');
    }
  };

  // Submit Post Service Feedback -> POST /leads/{id}/feedback
  const handleSubmitFeedback = async (feedbackData) => {
    if (!leadForFeedback) return;
    const lead = leadForFeedback;
    const numericLeadId = getNumericLeadId(lead);

    try {
      // 1. Save to the API (feedbackData fields are sent exactly as the modal produces them)
      const saved = await crm.saveFeedback(numericLeadId, {
        ...feedbackData,
        leadId: numericLeadId,
      });

      // 2. Keep the saved record on the lead so the drawer shows it
      const newFeedback = {
        ...feedbackData,
        ...(saved && typeof saved === 'object' ? saved : {}),
        id: saved?.feedbackId ?? saved?.id ?? lead.postServiceFeedback?.id ?? `FB-${Date.now()}`,
        leadId: lead.id || lead.leadId,
        submittedAt: todayISO(),
      };

      // 3. Update the screen only after the server accepted it
      const updated = leads.map((l) =>
        l.id === lead.id || l.leadId === lead.leadId
          ? { ...l, postServiceFeedback: newFeedback }
          : l
      );
      updateLeads(updated);
      setLeadForFeedback(null);
    } catch (err) {
      console.error('Failed to save feedback:', err.response?.data || err);
      alert('Could not save the feedback to the server.');
    }
  };

  const handleOpenProductSearchModal = (maxAmt = '') => {
    setProductSearchMaxAmount(maxAmt);
    setIsProductSearchModalOpen(true);
  };

  const todayStr = todayISO();
  const todayFollowupsCount = leads.reduce((acc, l) => {
    const pendingToday = (l.followUps || []).filter(
      (f) => f.status === 'pending' && f.date <= todayStr
    ).length;
    return acc + pendingToday;
  }, 0);

  const wonLeadsList = leads.filter((l) => l.status === 'won');
  const lostLeadsList = leads.filter((l) => l.status === 'lost');

  return (
    // min-w-0 lets this root shrink to the screen; overflow-x-clip is a safety net that
    // (unlike overflow-x-hidden) keeps the sticky header working.
    <div className="min-h-screen w-full min-w-0 max-w-full overflow-x-clip bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Header Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewLeadModal={() => setIsNewLeadModalOpen(true)}
        onOpenProductSearchModal={handleOpenProductSearchModal}
        onResetData={handleResetData}
        leads={leads}
        todayFollowupsCount={todayFollowupsCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {(activeTab === 'newLead' || activeTab === 'dashboard') && (
          <section className="min-w-0">
            <LeadEntryForm onSubmitLead={handleCreateLead} onUploadLeadImage={handleUploadLeadImage} salesAgents={lookups.sales.map((s) => s.name)}/>
          </section>
        )}

        {/* Lead directory only (follow-ups are shown in the Follow-Up tab) */}
        {activeTab === 'leadList' && (
          <LeadList
            leads={leads}
            title="Active Lead Directory"
            showOnlyActive={true}
            showPendingFollowupsCard={false}
            showLeadTable={true}
            onSelectLead={(l) => setSelectedLead(l)}
            onOpenNewLeadModal={() => setIsNewLeadModalOpen(true)}
            onOpenProductSearchModal={handleOpenProductSearchModal}
            onToggleFollowUpStatus={handleToggleFollowUpStatus}
            onOpenLeadImages={handleOpenLeadImages}
            onPhotoAdded={async () => setLeads(await loadLeadsFromApi())}
            salesAgents={lookups.sales.map((s) => s.name)}
          />
        )}

        {activeTab === 'leads' && (
          <LeadList
            leads={leads}
            title="Follow-Up Directory"
            showPendingFollowupsCard={true}
            showLeadTable={false}
            onSelectLead={(l) => setSelectedLead(l)}
            onOpenNewLeadModal={() => setIsNewLeadModalOpen(true)}
            onOpenProductSearchModal={handleOpenProductSearchModal}
            onToggleFollowUpStatus={handleToggleFollowUpStatus}
            salesAgents={lookups.sales.map((s) => s.name)}
          />
        )}

        {activeTab === 'won' && (
          <WonLeadsView
            wonLeads={wonLeadsList}
            onSelectLead={(l) => setSelectedLead(l)}
            onOpenFeedbackModal={(l) => setLeadForFeedback(l)}
            onOpenProductSearchModal={handleOpenProductSearchModal}
          />
        )}

        {activeTab === 'lost' && (
          <LostLeadsView
            lostLeads={lostLeadsList}
            onSelectLead={(l) => setSelectedLead(l)}
            onReopenLead={handleReopenLead}
            onOpenProductSearchModal={handleOpenProductSearchModal}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            leads={leads}
            onSelectLead={(l) => setSelectedLead(l)}
            onNavigateToTab={(t) => setActiveTab(t)}
            onToggleFollowUpStatus={handleToggleFollowUpStatus}
          />
        )}
      </main>

      {/* Modals & Slide-Over Drawers */}
      <LeadFormModal
        isOpen={isNewLeadModalOpen}
        onClose={() => setIsNewLeadModalOpen(false)}
        onSubmit={handleCreateLeadFromModal}
      />

      <LeadDetailDrawer
        lead={selectedLead}
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        onAddFollowUp={handleAddFollowUp}
        onToggleFollowUpStatus={handleToggleFollowUpStatus}
        onOpenMarkLostModal={(l) => setLeadToMarkLost(l)}
        onMarkWon={handleMarkWon}
        onReopenLead={handleReopenLead}
        onOpenFeedbackModal={(l) => setLeadForFeedback(l)}
      />

      <MarkLostModal
        isOpen={!!leadToMarkLost}
        customerName={leadToMarkLost?.customerName || ''}
        onClose={() => setLeadToMarkLost(null)}
        onSubmit={handleSubmitMarkLost}
      />

      <PostServiceFeedbackModal
        isOpen={!!leadForFeedback}
        customerName={leadForFeedback?.customerName || ''}
        leadId={leadForFeedback?.id || leadForFeedback?.leadId || ''}
        existingFeedback={leadForFeedback?.postServiceFeedback}
        onClose={() => setLeadForFeedback(null)}
        onSubmit={handleSubmitFeedback}
      />

      <ProductSearchModal
        isOpen={isProductSearchModalOpen}
        onClose={() => setIsProductSearchModalOpen(false)}
        initialMaxAmount={productSearchMaxAmount}
      />

{popupLead && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    onClick={handleClosePopup}
  >
    <div
      className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-900">
          {popupLead.customerName} ({popupLead.id ?? popupLead.leadId})
        </span>
        <button
          type="button"
          onClick={handleClosePopup}
          aria-label="Close popup"
          className="text-slate-500 hover:text-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 max-h-[70vh] overflow-y-auto space-y-3">
        {loadingImages ? (
          <p className="text-xs text-slate-500">Loading...</p>
        ) : leadImages.length === 0 ? (
          <p className="text-xs text-slate-500">No images found.</p>
        ) : (
          leadImages.map((img, i) => {
            const origin = getApiOrigin();
            const storedFile = img.storedFileName ?? img.StoredFileName ?? "";
            const fileName = img.originalFileName ?? img.OriginalFileName ?? `Photo ${i + 1}`;
            const rawUrl = img.url ?? img.imageUrl ?? (storedFile ? `/uploads/lead-images/${storedFile}` : "");
            

            return (
              <div
                key={img.leadImageId ?? img.LeadImageId ?? i}
                className="border border-slate-200 rounded-lg overflow-hidden"
              >
               
                  <img
                  src={`${API_PATHS[0].API_CONFIG}/api/leads/${img.leadId}/photo/${img.storedFileName}`}
                    alt={fileName}
                    className="w-full max-h-64 object-contain bg-slate-100"
                  />
                
                <div className="px-3 py-1.5 text-xs text-slate-700 bg-white">
                  {fileName}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  </div>
)}

    </div>
  );
}