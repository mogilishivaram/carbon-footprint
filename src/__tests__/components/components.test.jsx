/**
 * Component Tests — Common UI Components
 * Tests rendering and accessibility of reusable components.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button, Card, Input, Select, ProgressBar, Modal, StatCard, BadgeIcon, EmptyState, Skeleton } from '../../components/common/Common';

describe('Button', () => {
  it('renders with children text', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText('Click Me')).toBeTruthy();
  });

  it('calls onClick when clicked', () => {
    const handler = vi.fn();
    render(<Button onClick={handler}>Click</Button>);
    fireEvent.click(screen.getByText('Click'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('is disabled when loading', () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows spinner when loading', () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByRole('button').querySelector('.btn-spinner')).toBeTruthy();
  });
});

describe('Card', () => {
  it('renders children', () => {
    render(<Card><p>Card Content</p></Card>);
    expect(screen.getByText('Card Content')).toBeTruthy();
  });

  it('applies variant class', () => {
    const { container } = render(<Card variant="glass">Test</Card>);
    expect(container.querySelector('.card-glass')).toBeTruthy();
  });
});

describe('Input', () => {
  it('renders with label', () => {
    render(<Input label="Name" id="name" />);
    expect(screen.getByLabelText('Name')).toBeTruthy();
  });

  it('shows error message', () => {
    render(<Input label="Name" id="name" error="Required field" />);
    expect(screen.getByText('Required field')).toBeTruthy();
  });

  it('marks input as invalid on error', () => {
    render(<Input label="Name" id="name" error="Error" />);
    expect(screen.getByLabelText('Name').getAttribute('aria-invalid')).toBe('true');
  });
});

describe('ProgressBar', () => {
  it('renders with correct width', () => {
    const { container } = render(<ProgressBar value={50} max={100} label="Test" />);
    const fill = container.querySelector('.progress-fill');
    expect(fill.style.width).toBe('50%');
  });

  it('shows percentage label', () => {
    render(<ProgressBar value={75} max={100} label="Progress" />);
    expect(screen.getByText('75%')).toBeTruthy();
  });
});

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(<EmptyState title="No Data" description="Start logging" />);
    expect(screen.getByText('No Data')).toBeTruthy();
    expect(screen.getByText('Start logging')).toBeTruthy();
  });
});

describe('Skeleton', () => {
  it('renders correct number of skeletons', () => {
    const { container } = render(<Skeleton count={3} />);
    const skeletons = container.querySelectorAll('.skeleton');
    expect(skeletons.length).toBe(3);
  });
});
