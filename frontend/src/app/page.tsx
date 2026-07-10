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
    partyAName: "",
    partyAAddress: "",
    partyBName: "",
    partyBAddress: "",
    effectiveDate: "",
    purpose: "",
    governingState: "",
  });

  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: "Hi! I'm your AI legal assistant. Let's draft a Mutual Non-Disclosure Agreement. To start, who are the parties involved?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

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



  const handlePrint = () => {
    window.print();
  };

  const sendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    
    const newMessages = [...messages, { role: "user", content: chatInput }];
    setMessages(newMessages);
    setChatInput("");
    setIsTyping(true);
    
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
        // Update formData with any non-null fields
        const updatedFields = { ...formData };
        if (data.nda_fields) {
          for (const key of Object.keys(data.nda_fields)) {
            if (data.nda_fields[key] !== null) {
              updatedFields[key as keyof typeof formData] = data.nda_fields[key];
            }
          }
          setFormData(updatedFields);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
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
            <h1>AI Document Setup</h1>
          </div>
          <p>Chat with AI to generate your document.</p>
        </div>

        <div className="flex-1 overflow-y-auto mb-4 border rounded p-4 flex flex-col gap-3" style={{ maxHeight: '60vh', backgroundColor: '#f9f9f9', borderColor: '#eee' }}>
          {messages.map((msg, idx) => (
            <div key={idx} style={{ 
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              backgroundColor: msg.role === 'user' ? 'var(--primary)' : '#e5e7eb',
              color: msg.role === 'user' ? 'white' : 'black',
              padding: '0.75rem',
              borderRadius: '0.5rem',
              maxWidth: '85%'
            }}>
              {msg.content}
            </div>
          ))}
          {isTyping && (
            <div style={{ alignSelf: 'flex-start', backgroundColor: '#e5e7eb', padding: '0.75rem', borderRadius: '0.5rem' }}>
              Typing...
            </div>
          )}
        </div>

        <form onSubmit={sendChatMessage} className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className={styles.input}
            placeholder="Type your message..."
            style={{ flex: 1, marginBottom: 0 }}
          />
          <button type="submit" className={`${styles.button} ${styles.buttonPrimary}`} style={{ width: 'auto' }} disabled={isTyping}>
            Send
          </button>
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

