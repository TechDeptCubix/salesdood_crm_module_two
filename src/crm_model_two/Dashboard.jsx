import React from 'react';
import { LeadEntryForm } from './LeadEntryForm';
import { LeadList } from './LeadList';

export function Dashboard({
  leads,
  onCreateLead,
  onSelectLead,
  onOpenNewLeadModal
}) {
  return (
    <div className="space-y-8">
      
      {/* 1. Lead Entry Form (Mandatory fields: customer, email, phone, contact person, lead source, make, model, year, category, booked amount) */}
      <section>
        <LeadEntryForm onSubmitLead={onCreateLead} />
      </section>

      {/* 2. Active Lead Listing Screen with Filters & Export to Excel */}
      <section className="pt-2">
        <LeadList
          leads={leads}
          onSelectLead={onSelectLead}
          onOpenNewLeadModal={onOpenNewLeadModal}
          title="Active Lead Directory"
          showOnlyActive={true}
          showPendingFollowupsCard={false}
        />
      </section>

    </div>
  );
}
