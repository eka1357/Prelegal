import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from './page';

describe('Home Component (Mutual NDA Setup)', () => {
  let printSpy: jest.SpyInstance;

  beforeEach(() => {
    // Mock window.print
    printSpy = jest.spyOn(window, 'print').mockImplementation(() => {});
  });

  afterEach(() => {
    printSpy.mockRestore();
    cleanup();
  });

  it('renders the initial form and preview correctly', () => {
    render(<Home />);
    
    // Check form fields by accessible label
    expect(screen.getByLabelText('Party A Name')).toHaveValue('Party A');
    expect(screen.getByLabelText('Party B Name')).toHaveValue('Party B');
    
    // Check document preview content using some unique text
    expect(screen.getByText(/This Mutual Non-Disclosure Agreement/)).toBeInTheDocument();
    
    // The initial Party A name should be in the document
    const partyAElements = screen.getAllByText('Party A');
    expect(partyAElements.length).toBeGreaterThan(0);
  });

  it('updates the document preview when form inputs change', async () => {
    const user = userEvent.setup();
    render(<Home />);
    
    const partyAInput = screen.getByLabelText('Party A Name');
    await user.clear(partyAInput);
    await user.type(partyAInput, 'Acme Corporation');
    
    // The input should be updated
    expect(partyAInput).toHaveValue('Acme Corporation');
    
    // The document should reflect the change
    const updatedNameElements = screen.getAllByText('Acme Corporation');
    expect(updatedNameElements.length).toBeGreaterThan(0);
  });

  it('shows fallback placeholders when fields are empty', async () => {
    const user = userEvent.setup();
    render(<Home />);
    
    const partyAInput = screen.getByLabelText('Party A Name');
    await user.clear(partyAInput);
    
    // Input is empty
    expect(partyAInput).toHaveValue('');
    
    // Fallback text should appear
    expect(screen.getByText('[Party A Name]')).toBeInTheDocument();
  });

  it('calls window.print when Print/Save PDF button is clicked', async () => {
    const user = userEvent.setup();
    render(<Home />);
    
    const printButton = screen.getByRole('button', { name: /Print \/ Save PDF/i });
    await user.click(printButton);
    
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('calls window.print when Download button is clicked', async () => {
    const user = userEvent.setup();
    render(<Home />);
    
    const downloadButton = screen.getByRole('button', { name: /Download/i });
    await user.click(downloadButton);
    
    expect(printSpy).toHaveBeenCalledTimes(1);
  });
});
