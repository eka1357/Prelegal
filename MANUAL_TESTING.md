# Manual Testing Guide for Prelegal Document Setup

This guide provides step-by-step instructions for manually testing the Prelegal AI Document Setup application.

## 1. Initial Page Load and Authentication
- **Action**: Open the application in the browser (`http://localhost:3000`).
- **Expected Result**: 
  - The login/signup page is visible.
- **Action**: Enter an email and password to Register, then Sign In.
- **Expected Result**: 
  - Authentication succeeds and the user is redirected to the AI Document Setup interface.
  - The sidebar containing the AI Chat is visible on the left.
  - The document preview area is visible on the right with a placeholder text.

## 2. AI Chat Interaction
- **Action**: In the chat input, type "I want a Mutual NDA" and press Send.
- **Expected Result**: 
  - A typing indicator appears while the AI processes the request.
  - The AI responds asking for necessary details (e.g., Party names, Purpose).
  - The document preview updates to display the Mutual NDA template.

## 3. Field Extraction
- **Action**: Respond to the AI with the required information (e.g., "The disclosing party is Acme Corp and the receiving party is Stark Industries").
- **Expected Result**:
  - The AI acknowledges the information.
  - The "Extracted Information" table appears below the document preview, displaying the extracted fields (e.g., `disclosing_party`: Acme Corp, `receiving_party`: Stark Industries).

## 4. Save Document Functionality
- **Action**: Click the "Save Document" button in the document preview toolbar.
- **Expected Result**:
  - An alert confirms "Document saved!".
  - The saved document appears in the "Your Documents" list in the sidebar.

## 5. Load Past Document
- **Action**: Click on the recently saved document in the "Your Documents" list.
- **Expected Result**:
  - The document preview updates to show the selected document's template.
  - The "Extracted Information" table populates with the previously saved fields.
  - A notice appears in the chat area stating "Viewing Past Document".

## 6. Download Functionality
- **Action**: Click the "Download" button in the document preview toolbar.
- **Expected Result**: 
  - A `.txt` file is downloaded to the local machine containing the document template text followed by the extracted information.

## 7. Edge Cases
- **Action**: Input very long strings or special characters in the chat.
- **Expected Result**: The AI should handle the input gracefully and extract fields accurately without breaking the UI.

## 8. Cross-Browser and Viewport Testing
- **Action**: Resize the browser window to mobile dimensions.
- **Expected Result**: The layout should adapt gracefully.
- **Action**: Test the application in different modern browsers.
- **Expected Result**: The UI layout and chat should function consistently across all tested browsers.
