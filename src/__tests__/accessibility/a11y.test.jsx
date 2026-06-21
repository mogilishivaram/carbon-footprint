/**
 * Accessibility Tests
 * Tests ARIA attributes, keyboard navigation, and screen reader compatibility.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button, Card, Input, Select, ProgressBar, Modal, EmptyState } from '../../components/common/Common';

describe('Button accessibility', () => {
  it('has correct role', () => {
    render(<Button>Click</Button>);
    expect(screen.getByRole('button')).toBeTruthy();
  });

  it('supports aria-label', () => {
    render(<Button ariaLabel="Close dialog">✕</Button>);
    expect(screen.getByLabelText('Close dialog')).toBeTruthy();
  });

  it('has aria-busy when loading', () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByRole('button').getAttribute('aria-busy')).toBe('true');
  });
});

describe('Input accessibility', () => {
  it('has associated label', () => {
    render(<Input label="Email" id="email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toBeTruthy();
    expect(input.tagName).toBe('INPUT');
  });

  it('shows required indicator', () => {
    const { container } = render(<Input label="Name" id="name" required />);
    expect(container.querySelector('.input-required')).toBeTruthy();
  });

  it('has aria-describedby for error', () => {
    render(<Input label="Name" id="name" error="Required" />);
    const input = screen.getByLabelText('Name');
    expect(input.getAttribute('aria-describedby')).toContain('name-error');
  });

  it('error message has alert role', () => {
    render(<Input label="Name" id="name" error="Required field" />);
    expect(screen.getByRole('alert')).toBeTruthy();
  });
});

describe('ProgressBar accessibility', () => {
  it('has progressbar role', () => {
    render(<ProgressBar value={50} max={100} label="Loading" />);
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('has correct aria values', () => {
    render(<ProgressBar value={30} max={100} label="Progress" />);
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('30');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
  });
});

describe('Modal accessibility', () => {
  it('has dialog role when open', () => {
    render(<Modal isOpen={true} onClose={() => {}} title="Test" id="test-modal">Content</Modal>);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('has aria-modal attribute', () => {
    render(<Modal isOpen={true} onClose={() => {}} title="Test" id="test-modal">Content</Modal>);
    expect(screen.getByRole('dialog').getAttribute('aria-modal')).toBe('true');
  });

  it('has aria-labelledby pointing to title', () => {
    render(<Modal isOpen={true} onClose={() => {}} title="Test Modal" id="test-modal">Content</Modal>);
    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-labelledby')).toBe('test-modal-title');
    expect(screen.getByText('Test Modal')).toBeTruthy();
  });

  it('renders nothing when closed', () => {
    const { container } = render(<Modal isOpen={false} onClose={() => {}} title="Test" id="test-modal">Content</Modal>);
    expect(container.querySelector('.modal')).toBeNull();
  });
});

describe('EmptyState accessibility', () => {
  it('hides decorative icon from screen readers', () => {
    const { container } = render(<EmptyState icon="📊" title="No Data" description="Test" />);
    const icon = container.querySelector('.empty-icon');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });
});
