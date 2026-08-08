import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export const AvailabilityCalendar = ({ slots = [], selectedSlot, onSelectSlot }) => {
  if (slots.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px border #e2e8f0', color: '#64748b' }}>
        <AlertCircle size={24} color="#94a3b8" style={{ marginBottom: '0.5rem' }} />
        <p style={{ fontWeight: 600, margin: 0 }}>No availability slots set by provider yet.</p>
      </div>
    );
  }

  return (
    <div>
      <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0f172a' }}>
        <CalendarIcon size={18} color="#4f46e5" /> Select Appointment Time Slot
      </h4>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
        {slots.map((slot) => {
          const startDate = new Date(slot.startTime);
          const endDate = new Date(slot.endTime);
          const isSelected = selectedSlot && selectedSlot._id === slot._id;

          const dateString = startDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          const startTimeString = startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
          const endTimeString = endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

          if (slot.isBooked) {
            return (
              <div
                key={slot._id}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  backgroundColor: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  opacity: 0.6,
                  cursor: 'not-allowed'
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b' }}>{dateString}</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.2rem' }}>
                  <Clock size={14} /> {startTimeString} - {endTimeString}
                </div>
                <div className="badge badge-danger" style={{ marginTop: '0.5rem', fontSize: '0.7rem' }}>
                  Booked
                </div>
              </div>
            );
          }

          return (
            <div
              key={slot._id}
              onClick={() => onSelectSlot(slot)}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                backgroundColor: isSelected ? '#eef2ff' : '#ffffff',
                border: isSelected ? '2px solid #4f46e5' : '1px solid #cbd5e1',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: isSelected ? '0 4px 12px rgba(79, 70, 229, 0.15)' : 'none'
              }}
            >
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: isSelected ? '#4f46e5' : '#0f172a' }}>
                {dateString}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem' }}>
                <Clock size={14} color="#4f46e5" /> {startTimeString} - {endTimeString}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: isSelected ? '#4f46e5' : '#10b981',
                  marginTop: '0.4rem'
                }}
              >
                <CheckCircle2 size={13} /> {isSelected ? 'Selected Slot' : 'Available'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
