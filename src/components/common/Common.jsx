/**
 * Reusable Common Components
 * Button, Card, Input, Select, ProgressBar, Modal, StatCard, BadgeIcon, EmptyState, Skeleton
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import './Common.css';

/* ============ BUTTON ============ */
export function Button({
  children,
  variant = 'primary', // primary | secondary | ghost | danger
  size = 'md',         // sm | md | lg
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  onClick,
  type = 'button',
  id,
  ariaLabel,
  ...props
}) {
  return (
    <button
      className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''} ${loading ? 'btn-loading' : ''}`}
      onClick={onClick}
      disabled={disabled || loading}
      type={type}
      id={id}
      aria-label={ariaLabel}
      aria-busy={loading}
      {...props}
    >
      {loading && <span className="btn-spinner" aria-hidden="true"></span>}
      {icon && !loading && <span className="btn-icon" aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
}

/* ============ CARD ============ */
export function Card({
  children,
  variant = 'default', // default | glass | outlined | gradient
  padding = 'md',
  hover = false,
  className = '',
  onClick,
  id,
  ariaLabel,
  role,
  ...props
}) {
  const isClickable = !!onClick;
  return (
    <div
      className={`card card-${variant} card-pad-${padding} ${hover ? 'card-hover' : ''} ${isClickable ? 'card-clickable' : ''} ${className}`}
      onClick={onClick}
      id={id}
      role={role || (isClickable ? 'button' : undefined)}
      aria-label={ariaLabel}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(e); } } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

/* ============ INPUT ============ */
export function Input({
  label,
  id,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  helperText,
  min,
  max,
  step,
  icon,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  return (
    <div className="input-group">
      {label && (
        <label htmlFor={id} className="input-label">
          {label}
          {required && <span className="input-required" aria-hidden="true"> *</span>}
        </label>
      )}
      <div className={`input-wrapper ${icon ? 'input-with-icon' : ''}`}>
        {icon && <span className="input-icon" aria-hidden="true">{icon}</span>}
        <input
          className={`input ${error ? 'input-error' : ''}`}
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          min={min}
          max={max}
          step={step}
          aria-invalid={!!error}
          aria-describedby={[errorId, helperId].filter(Boolean).join(' ') || undefined}
          {...props}
        />
      </div>
      {error && <p id={errorId} className="input-error-msg" role="alert">{error}</p>}
      {helperText && !error && <p id={helperId} className="input-helper">{helperText}</p>}
    </div>
  );
}

/* ============ SELECT ============ */
export function Select({
  label,
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  required = false,
  error,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="input-group">
      {label && (
        <label htmlFor={id} className="input-label">
          {label}
          {required && <span className="input-required" aria-hidden="true"> *</span>}
        </label>
      )}
      <div className="select-wrapper">
        <select
          className={`select ${error ? 'input-error' : ''}`}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          aria-invalid={!!error}
          aria-describedby={errorId}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span className="select-arrow" aria-hidden="true">▾</span>
      </div>
      {error && <p id={errorId} className="input-error-msg" role="alert">{error}</p>}
    </div>
  );
}

/* ============ PROGRESS BAR ============ */
export function ProgressBar({
  value = 0,
  max = 100,
  color = 'primary',
  label,
  showPercent = true,
  size = 'md',
  id,
}) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={`progress-container progress-${size}`}>
      {label && (
        <div className="progress-label-row">
          <span className="progress-label">{label}</span>
          {showPercent && <span className="progress-percent font-mono">{percent}%</span>}
        </div>
      )}
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `Progress: ${percent}%`}
        id={id}
      >
        <div
          className={`progress-fill progress-color-${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/* ============ STAT CARD ============ */
export function StatCard({ icon, label, value, unit, color, id }) {
  return (
    <div className="stat-card" id={id}>
      <div className="stat-icon" style={{ color }} aria-hidden="true">{icon}</div>
      <div className="stat-content">
        <span className="stat-label">{label}</span>
        <div className="stat-value-row">
          <span className="stat-value font-mono">{value}</span>
          {unit && <span className="stat-unit">{unit}</span>}
        </div>
      </div>
    </div>
  );
}

/* ============ MODAL ============ */
const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Accessible Modal dialog.
 * - Traps focus within the modal (WCAG 2.4.3 / 2.1.2)
 * - Restores focus to trigger element on close
 * - Locks body scroll while open
 * - Closes on Escape key and backdrop click
 */
export function Modal({ isOpen, onClose, title, children, id, size = 'md' }) {
  const modalRef = useRef(null);
  const triggerRef = useRef(null);

  // Save the element that opened the modal so we can restore focus on close
  useEffect(() => {
    if (isOpen) {
      triggerRef.current = document.activeElement;
      // Focus the modal container after render
      requestAnimationFrame(() => {
        modalRef.current?.focus();
      });
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      // Restore focus to the trigger element
      triggerRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Focus trap: keep Tab/Shift+Tab cycling within the modal
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key !== 'Tab') return;

    const focusable = Array.from(
      modalRef.current?.querySelectorAll(FOCUSABLE_SELECTORS) ?? []
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      aria-hidden="false"
    >
      <div
        ref={modalRef}
        className={`modal modal-${size} animate-scale-in`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        id={id}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <div className="modal-header">
          <h2 className="modal-title" id={`${id}-title`}>{title}</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ============ BADGE DISPLAY ============ */
export function BadgeIcon({ badge, unlocked = false, size = 'md', showName = true }) {
  return (
    <div
      className={`badge-display badge-${size} ${unlocked ? 'badge-unlocked' : 'badge-locked'}`}
      title={badge.description}
      aria-label={`${badge.name}: ${badge.description}${unlocked ? ' (unlocked)' : ' (locked)'}`}
    >
      <div
        className={`badge-circle ${unlocked ? 'animate-badge-unlock' : ''}`}
        style={unlocked ? { borderColor: `var(--color-rarity-${badge.rarity})` } : {}}
      >
        <span className="badge-emoji" aria-hidden="true">
          {unlocked ? badge.icon : '🔒'}
        </span>
      </div>
      {showName && <span className="badge-name">{badge.name}</span>}
    </div>
  );
}

/* ============ EMPTY STATE ============ */
export function EmptyState({ icon = '📊', title, description, action }) {
  return (
    <div className="empty-state animate-fade-in">
      <span className="empty-icon" aria-hidden="true">{icon}</span>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-description">{description}</p>
      {action}
    </div>
  );
}

/* ============ LOADING SKELETON ============ */
export function Skeleton({ width, height, borderRadius, count = 1 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{
            width: width || '100%',
            height: height || '20px',
            borderRadius: borderRadius || 'var(--radius-md)',
            marginBottom: count > 1 ? 'var(--space-2)' : 0,
          }}
          aria-hidden="true"
        ></div>
      ))}
    </>
  );
}
