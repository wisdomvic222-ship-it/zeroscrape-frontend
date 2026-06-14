import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export default function LeadFinder() {
  const [formData, setFormData] = useState({
    businessType: '',
    city: '',
    country: 'US',
    minQualityScore: 60
  });

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchStats, setSearchStats] = useState(null);
  const [selectedLeads, setSelectedLeads] = useState(new Set());

  const countries = [
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'CA', name: 'Canada' },
    { code: 'AU', name: 'Australia' }
  ];

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLeads([]);

    try {
      const response = await axios.post(`${API_URL}/api/search-qualified`, formData);
      setLeads(response.data.leads);
      setSearchStats(response.data.filters);
    } catch (error) {
      alert('Search failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Select/deselect lead
  const toggleLead = (leadId) => {
    const newSelected = new Set(selectedLeads);
    if (newSelected.has(leadId)) {
      newSelected.delete(leadId);
    } else {
      newSelected.add(leadId);
    }
    setSelectedLeads(newSelected);
  };

  // Export leads
  const exportLeads = async (format) => {
    const selectedLeadsData = leads.filter(l => selectedLeads.has(l.id));
    if (selectedLeadsData.length === 0) {
      alert('Please select at least one lead');
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/api/export-leads`,
        { leads: selectedLeadsData, format },
        { responseType: format === 'csv' ? 'blob' : 'json' }
      );

      if (format === 'csv') {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `leads-${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
      } else if (format === 'whatsapp') {
        // Show WhatsApp templates
        console.log(response.data);
        alert(`${response.data.length} WhatsApp templates ready!`);
      }
    } catch (error) {
      alert('Export failed: ' + error.message);
    }
  };

  // Quality score badge
  const QualityBadge = ({ score }) => {
    const getColor = () => {
      if (score >= 70) return 'bg-green-100 text-green-800';
      if (score >= 50) return 'bg-yellow-100 text-yellow-800';
      return 'bg-red-100 text-red-800';
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getColor()}`}>
        {score}/100
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">ZeroScrape Lead Finder</h1>
          <p className="text-gray-600">Find qualified, verified business leads with high conversion potential</p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <input
              type="text"
              placeholder="E.g., Web Designers, Plumbers, Dentists"
              value={formData.businessType}
              onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />

            <input
              type="text"
              placeholder="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              required
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />

            <select
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {countries.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>

            <select
              value={formData.minQualityScore}
              onChange={(e) => setFormData({ ...formData, minQualityScore: parseInt(e.target.value) })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value={40}>All Quality</option>
              <option value={60}>Good Quality</option>
              <option value={70}>High Quality</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-semibold"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>

        {/* Results Stats */}
        {searchStats && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-3xl font-bold text-green-600">{searchStats.qualityBreakdown.high}</div>
              <div className="text-gray-600">HIGH Quality</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-3xl font-bold text-yellow-600">{searchStats.qualityBreakdown.medium}</div>
              <div className="text-gray-600">MEDIUM Quality</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="text-3xl font-bold text-red-600">{searchStats.qualityBreakdown.low}</div>
              <div className="text-gray-600">LOW Quality</div>
            </div>
          </div>
        )}

        {/* Export Controls */}
        {leads.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {selectedLeads.size} of {leads.length} leads selected
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedLeads(new Set(leads.map(l => l.id)))}
                  className="px-4 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-50"
                >
                  Select All
                </button>
                <button
                  onClick={() => setSelectedLeads(new Set())}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Deselect All
                </button>
                <button
                  onClick={() => exportLeads('csv')}
                  disabled={selectedLeads.size === 0}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  📥 Export CSV
                </button>
                <button
                  onClick={() => exportLeads('whatsapp')}
                  disabled={selectedLeads.size === 0}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
                >
                  💬 WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Leads List */}
        <div className="space-y-4">
          {leads.length === 0 && !loading && (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-600">
              Search for qualified leads to get started
            </div>
          )}

          {leads.map((lead) => (
            <div key={lead.id} className="bg-white rounded-lg shadow hover:shadow-lg transition p-6">
              <div className="flex items-start gap-4">
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedLeads.has(lead.id)}
                  onChange={() => toggleLead(lead.id)}
                  className="mt-1 w-5 h-5 cursor-pointer"
                />

                {/* Lead Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{lead.name}</h3>
                    <QualityBadge score={lead.qualityScore.totalScore} />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                    {/* Phone */}
                    <div>
                      <div className="text-gray-500 text-xs">PHONE</div>
                      {lead.phone ? (
                        <a href={`tel:${lead.phone}`} className="text-indigo-600 hover:underline font-semibold">
                          {lead.phone}
                        </a>
                      ) : (
                        <div className="text-red-600 font-semibold">Not found</div>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <div className="text-gray-500 text-xs">EMAIL</div>
                      {lead.emails && lead.emails.length > 0 ? (
                        <a href={`mailto:${lead.emails[0]}`} className="text-indigo-600 hover:underline font-semibold text-xs">
                          {lead.emails[0]}
                        </a>
                      ) : lead.suggestedEmails && lead.suggestedEmails.length > 0 ? (
                        <div className="text-yellow-600 font-semibold text-xs">{lead.suggestedEmails[0]} (suggested)</div>
                      ) : (
                        <div className="text-red-600 font-semibold text-xs">Not found</div>
                      )}
                    </div>

                    {/* Rating */}
                    <div>
                      <div className="text-gray-500 text-xs">RATING</div>
                      <div className="font-semibold">
                        {'⭐'.repeat(Math.round(lead.rating))} ({lead.rating})
                      </div>
                    </div>

                    {/* Recent Activity */}
                    <div>
                      <div className="text-gray-500 text-xs">RECENT REVIEWS</div>
                      <div className="font-semibold text-green-600">{lead.recentReviews} (30d)</div>
                    </div>
                  </div>

                  {/* Address & Website */}
                  <div className="text-sm text-gray-600 mb-3">
                    📍 {lead.address}
                  </div>

                  {lead.website && (
                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                      🌐 {lead.website}
                    </a>
                  )}
                </div>

                {/* Quality Breakdown */}
                <div className="bg-gray-50 rounded p-3 text-xs min-w-max">
                  <div className="font-semibold mb-2">Quality Score Breakdown</div>
                  <div className="space-y-1">
                    <div>📋 Contact: <span className="font-bold">{lead.qualityScore.breakdown.contactInfo}</span>/35</div>
                    <div>📈 Activity: <span className="font-bold">{lead.qualityScore.breakdown.activitySignals}</span>/35</div>
                    <div>⏰ Freshness: <span className="font-bold">{lead.qualityScore.breakdown.dataFreshness}</span>/15</div>
                    <div>🏢 Business: <span className="font-bold">{lead.qualityScore.breakdown.businessChar}</span>/15</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
