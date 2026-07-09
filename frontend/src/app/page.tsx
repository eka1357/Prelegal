"use client";

import { useState } from "react";
import styles from "./page.module.css";
import { Download, FileText, Printer, Lock } from "lucide-react";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [formData, setFormData] = useState({
    partyAName: "Party A",
    partyAAddress: "123 Main St, City, State",
    partyBName: "Party B",
    partyBAddress: "456 Side St, City, State",
    effectiveDate: new Date().toISOString().split("T")[0],
    purpose: "discussing a potential business partnership",
    governingState: "California",
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      if (res.ok) {
        setIsLoggedIn(true);
      } else {
        const data = await res.json();
        setLoginError(data.detail || "Login failed");
      }
    } catch (err) {
      setLoginError("Failed to connect to server");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      if (res.ok) {
        setIsLoggedIn(true);
      } else {
        const data = await res.json();
        setLoginError(data.detail || "Signup failed");
      }
    } catch (err) {
      setLoginError("Failed to connect to server");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isLoggedIn) {
    return (
      <main className={styles.main} style={{ justifyContent: "center", alignItems: "center" }}>
        <div className={styles.sidebar} style={{ maxWidth: "400px", width: "100%", padding: "2rem" }}>
          <div className="flex items-center justify-center gap-2 mb-6 text-center">
            <Lock className="w-8 h-8" style={{ color: "var(--primary)" }} />
            <h1 style={{ fontSize: "1.5rem" }}>Prelegal Platform</h1>
          </div>
          <p style={{ textAlign: "center", marginBottom: "1.5rem", color: "var(--text-secondary)" }}>
            Please sign in to access your legal documents.
          </p>
          <form className="animate-fade-in" onSubmit={handleLogin}>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className={styles.input}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className={styles.input}
                required
              />
            </div>
            {loginError && (
              <p style={{ color: "red", fontSize: "0.875rem", marginBottom: "1rem" }}>{loginError}</p>
            )}
            <div className={styles.actions} style={{ flexDirection: "column", gap: "0.5rem" }}>
              <button type="submit" className={`${styles.button} ${styles.buttonPrimary}`} style={{ width: "100%" }}>
                Log In
              </button>
              <button type="button" onClick={handleSignup} className={`${styles.button} ${styles.buttonSecondary}`} style={{ width: "100%" }}>
                Sign Up
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <aside className={`${styles.sidebar} no-print`}>
        <div className={styles.header}>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-6 h-6" style={{ color: "var(--primary)" }} />
            <h1>Mutual NDA Setup</h1>
          </div>
          <p>Fill in the details below to generate your document.</p>
        </div>

        <form className="animate-fade-in" onSubmit={(e) => e.preventDefault()}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="partyAName">Party A Name</label>
            <input
              type="text"
              id="partyAName"
              name="partyAName"
              value={formData.partyAName}
              onChange={handleChange}
              className={styles.input}
              placeholder="e.g., Acme Corp"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="partyAAddress">Party A Address</label>
            <input
              type="text"
              id="partyAAddress"
              name="partyAAddress"
              value={formData.partyAAddress}
              onChange={handleChange}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="partyBName">Party B Name</label>
            <input
              type="text"
              id="partyBName"
              name="partyBName"
              value={formData.partyBName}
              onChange={handleChange}
              className={styles.input}
              placeholder="e.g., Globex Inc"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="partyBAddress">Party B Address</label>
            <input
              type="text"
              id="partyBAddress"
              name="partyBAddress"
              value={formData.partyBAddress}
              onChange={handleChange}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="effectiveDate">Effective Date</label>
            <input
              type="date"
              id="effectiveDate"
              name="effectiveDate"
              value={formData.effectiveDate}
              onChange={handleChange}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="governingState">Governing State</label>
            <input
              type="text"
              id="governingState"
              name="governingState"
              value={formData.governingState}
              onChange={handleChange}
              className={styles.input}
              placeholder="e.g., California"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="purpose">Purpose</label>
            <textarea
              id="purpose"
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              className={styles.input}
              rows={3}
              style={{ resize: "vertical" }}
            />
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonPrimary}`}
              onClick={handlePrint}
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </form>
      </aside>

      <section className={styles.content}>
        <div className={`${styles.previewToolbar} no-print`}>
          <button
            className={`${styles.button} ${styles.buttonSecondary}`}
            style={{ width: "auto" }}
            onClick={handlePrint}
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>

        <div className="document-paper animate-fade-in" id="nda-document">
          <h2 className="document-title">Mutual Non-Disclosure Agreement</h2>

          <div className="document-body">
            <p>
              This Mutual Non-Disclosure Agreement (this &quot;Agreement&quot;) is entered into as of{" "}
              <span className="blank-field">{formData.effectiveDate || "[Date]"}</span> (the
              &quot;Effective Date&quot;) by and between{" "}
              <span className="blank-field">{formData.partyAName || "[Party A Name]"}</span>,
              located at <span className="blank-field">{formData.partyAAddress || "[Party A Address]"}</span>
              , and <span className="blank-field">{formData.partyBName || "[Party B Name]"}</span>,
              located at <span className="blank-field">{formData.partyBAddress || "[Party B Address]"}</span>
              . Each party may be referred to individually as a &quot;Party&quot; and collectively as the
              &quot;Parties.&quot;
            </p>

            <h3>1. Purpose</h3>
            <p>
              The Parties wish to explore a potential business relationship in connection with{" "}
              <span className="blank-field">{formData.purpose || "[Purpose]"}</span> (the
              &quot;Purpose&quot;). In connection with the Purpose, each Party may disclose certain
              confidential and proprietary information to the other Party.
            </p>

            <h3>2. Confidential Information</h3>
            <p>
              &quot;Confidential Information&quot; means any non-public information disclosed by one Party
              (the &quot;Disclosing Party&quot;) to the other Party (the &quot;Receiving Party&quot;), whether
              orally, in writing, or by inspection of tangible objects, that is designated as
              confidential or that reasonably should be understood to be confidential given the nature
              of the information and the circumstances of disclosure.
            </p>

            <h3>3. Obligations</h3>
            <p>
              The Receiving Party agrees to use the Confidential Information solely for the Purpose
              and to protect the Confidential Information with the same degree of care it uses to
              protect its own confidential information of like nature, but in no event less than
              reasonable care. The Receiving Party shall not disclose the Confidential Information to
              any third party without the prior written consent of the Disclosing Party, except to its
              employees or agents who have a need to know for the Purpose and who are bound by
              confidentiality obligations at least as restrictive as those contained herein.
            </p>

            <h3>4. Term</h3>
            <p>
              This Agreement shall govern all communications between the Parties for a period of one
              (1) year from the Effective Date. The Receiving Party&apos;s obligations with respect to
              Confidential Information shall survive for three (3) years following the termination or
              expiration of this Agreement.
            </p>

            <h3>5. Governing Law</h3>
            <p>
              This Agreement shall be governed by and construed in accordance with the laws of the State of{" "}
              <span className="blank-field">{formData.governingState || "[State]"}</span>, without
              giving effect to any choice or conflict of law provision.
            </p>

            <div className="signature-block">
              <div style={{ flex: 1 }}>
                <p><strong>{formData.partyAName || "Party A"}</strong></p>
                <div className="signature-line">
                  <p>By: ___________________________</p>
                  <p>Name:</p>
                  <p>Title:</p>
                  <p>Date:</p>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <p><strong>{formData.partyBName || "Party B"}</strong></p>
                <div className="signature-line">
                  <p>By: ___________________________</p>
                  <p>Name:</p>
                  <p>Title:</p>
                  <p>Date:</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

