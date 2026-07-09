# Manual Testing Guide for Prelegal Mutual NDA Setup

This guide provides step-by-step instructions for manually testing the Mutual NDA Setup application.

## 1. Initial Page Load
- **Action**: Open the application in the browser (`http://localhost:3000`).
- **Expected Result**: 
  - The page loads without any console errors.
  - The sidebar containing the form is visible on the left.
  - The document preview is visible on the right.
  - Default values are pre-filled in both the form and the document preview.

## 2. Form Input Synchronization
- **Action**: Modify the "Party A Name" field in the form (e.g., change it to "Test Company A").
- **Expected Result**: The corresponding field in the document preview immediately updates to "Test Company A".
- **Action**: Repeat the above step for all other fields:
  - Party A Address
  - Party B Name
  - Party B Address
  - Effective Date
  - Governing State
  - Purpose
- **Expected Result**: All fields should immediately reflect the changes in the document preview.

## 3. Empty Field Fallbacks
- **Action**: Clear the text in the "Party A Name" field.
- **Expected Result**: The document preview should show the fallback text `[Party A Name]` instead of an empty space.
- **Action**: Clear all other fields.
- **Expected Result**: All respective fallback texts (e.g., `[Party A Address]`, `[Party B Name]`, `[Date]`, `[Purpose]`, `[State]`) should appear in the document preview.

## 4. Print / Save PDF Functionality
- **Action**: Click the "Print / Save PDF" button in the sidebar.
- **Expected Result**: The browser's native print dialog should open.
- **Action**: Click the "Download" button in the document preview toolbar.
- **Expected Result**: The browser's native print dialog should open.
- **Action**: Inspect the print preview in the dialog.
- **Expected Result**: 
  - The sidebar and the toolbar should **not** be visible in the print preview (handled by the `no-print` CSS class).
  - Only the Mutual NDA document content should be visible and properly formatted for printing.

## 5. Responsive Design
- **Action**: Resize the browser window to mobile dimensions (e.g., 375px width).
- **Expected Result**: The layout should adapt gracefully. The sidebar might stack above or below the document preview depending on the CSS implementation.
- **Action**: Verify that the form is still usable and the document is still readable on small screens.

## 6. Edge Cases
- **Action**: Enter very long strings (e.g., 200+ characters) into the input fields.
- **Expected Result**: The document preview should wrap the text appropriately without breaking the layout or overflowing the container.
- **Action**: Enter special characters (e.g., `<script>alert('test')</script>`, emojis, non-Latin characters) into the input fields.
- **Expected Result**: The application should render the text exactly as entered without executing any scripts (Next.js/React handles basic XSS protection, but it's good to verify).

## 7. Cross-Browser and Viewport Testing
- **Action**: Test the application in different modern browsers (e.g., Google Chrome, Mozilla Firefox, Apple Safari).
- **Expected Result**: The UI layout, form inputs, and document print capabilities should function consistently across all tested browsers.
- **Action**: Test the application at specific device breakpoints (e.g., 320px for mobile, 768px for tablet, 1024px+ for desktop).
- **Expected Result**: The interface should be fully usable, and no text or elements should be hidden or obscured.
