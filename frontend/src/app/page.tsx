"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";
import { Download, FileText, Lock, List, PlusCircle } from "lucide-react";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoginMode, setIsLoginMode] = useState(true);

  const [documentName, setDocumentName] = useState<string | null>(null);
  const [templateContent, setTemplateContent] = useState("");
  const [extractedFields, setExtractedFields] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: "assistant", content: "Hi! I'm your AI legal assistant. What type of document do you want to create?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const [pastDocuments, setPastDocuments] = useState<any[]>([]);
  const [viewingPastDoc, setViewingPastDoc] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      fetchPastDocuments();
    }
  }, [isLoggedIn]);

  const fetchPastDocuments = async () => {
    try {
      const res = await fetch(`/api/documents?user_email=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setPastDocuments(data);
      }
    } catch (e) {}
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const endpoint = isLoginMode ? "/api/login" : "/api/signup";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail, password: loginPassword }),
      });
      if (res.ok) {
        setIsLoggedIn(true);
      } else {
        const data = await res.json();
        setLoginError(data.detail || (isLoginMode ? "Login failed" : "Signup failed"));
      }
    } catch (err) {
      setLoginError("Failed to connect to server");
    }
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
        body: JSON.stringify({ messages: newMessages, document_name: documentName }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
        
        if (data.document_name && data.document_name !== documentName) {
          setDocumentName(data.document_name);
          // fetch template
          const tRes = await fetch(`/api/template/${data.document_name}`);
          if (tRes.ok) {
            const tData = await tRes.json();
            setTemplateContent(tData.content);
          }
        }
        
        if (data.extracted_fields) {
          setExtractedFields(prev => ({ ...prev, ...data.extracted_fields }));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const saveDocument = async () => {
    if (!documentName || !templateContent) return;
    try {
      await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: userEmail,
          document_name: documentName,
          content: JSON.stringify(extractedFields)
        })
      });
      alert("Document saved!");
      fetchPastDocuments();
    } catch (e) {
      alert("Error saving document");
    }
  };

  const loadPastDocument = async (doc: any) => {
    setDocumentName(doc.document_name);
    setExtractedFields(JSON.parse(doc.content));
    setViewingPastDoc(true);
    try {
      const tRes = await fetch(`/api/template/${doc.document_name}`);
      if (tRes.ok) {
        const tData = await tRes.json();
        setTemplateContent(tData.content);
      }
    } catch (e) {}
  };

  const startNewDocument = () => {
    setDocumentName(null);
    setTemplateContent("");
    setExtractedFields({});
    setViewingPastDoc(false);
    setMessages([{ role: "assistant", content: "Hi! I'm your AI legal assistant. What type of document do you want to create?" }]);
  };

  const getRenderedContent = () => {
    if (!templateContent) return "No document selected or template loading...\nPlease tell the AI which document you want to create.";
    return templateContent;
  };

  if (!isLoggedIn) {
    return (
      <main className={styles.main} style={{ justifyContent: "center", alignItems: "center", backgroundColor: "#f0f4f8" }}>
        <div className={styles.sidebar} style={{ maxWidth: "450px", width: "100%", padding: "3rem", borderRadius: "12px", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}>
          <div className="flex items-center justify-center gap-2 mb-6 text-center">
            <Lock className="w-10 h-10" style={{ color: "var(--primary)" }} />
            <h1 style={{ fontSize: "2rem", color: "var(--dark-navy)", margin: 0 }}>Prelegal</h1>
          </div>
          <p style={{ textAlign: "center", marginBottom: "2rem", color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            {isLoginMode ? "Sign in to draft your legal documents." : "Create an account to start drafting."}
          </p>
          <form className="animate-fade-in" onSubmit={handleLogin}>
            <div className={styles.formGroup}>
              <label className={styles.label} htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className={styles.input}
                placeholder="you@example.com"
                required
                style={{ padding: "0.75rem" }}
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
                style={{ padding: "0.75rem" }}
              />
            </div>
            {loginError && (
              <p style={{ color: "red", fontSize: "0.875rem", marginBottom: "1rem", textAlign: "center" }}>{loginError}</p>
            )}
            <div className={styles.actions} style={{ flexDirection: "column", gap: "1rem", marginTop: "1.5rem" }}>
              <button type="submit" className={`${styles.button} ${styles.buttonPrimary}`} style={{ width: "100%", padding: "0.75rem", fontSize: "1.1rem", backgroundColor: "var(--purple-secondary)" }}>
                {isLoginMode ? "Sign In" : "Register"}
              </button>
              <button type="button" onClick={() => setIsLoginMode(!isLoginMode)} className={`${styles.button} ${styles.buttonSecondary}`} style={{ width: "100%", padding: "0.75rem" }}>
                {isLoginMode ? "Need an account? Sign Up" : "Already have an account? Sign In"}
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <aside className={`${styles.sidebar} no-print`} style={{ display: 'flex', flexDirection: 'column' }}>
        <div className={styles.header}>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-6 h-6" style={{ color: "var(--primary)" }} />
            <h1 style={{ margin: 0 }}>AI Document Setup</h1>
          </div>
          <p style={{ margin: 0 }}>Chat with AI to generate your document.</p>
          
          <button onClick={startNewDocument} className={`${styles.button} ${styles.buttonSecondary}`} style={{ marginTop: '1rem', width: '100%' }}>
            <PlusCircle className="w-4 h-4" /> New Document
          </button>
        </div>

        {!viewingPastDoc ? (
          <>
            <div className="flex-1 overflow-y-auto mb-4 border rounded p-4 flex flex-col gap-3" style={{ maxHeight: '45vh', backgroundColor: '#f9f9f9', borderColor: '#eee' }}>
              {messages.map((msg, idx) => (
                <div key={idx} style={{ 
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: msg.role === 'user' ? 'var(--primary)' : '#e5e7eb',
                  color: msg.role === 'user' ? 'white' : 'black',
                  padding: '0.75rem',
                  borderRadius: '0.5rem',
                  maxWidth: '85%',
                  fontSize: '0.95rem'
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
          </>
        ) : (
          <div className="flex-1 overflow-y-auto mb-4 p-4 border rounded" style={{ backgroundColor: '#f0f4f8' }}>
            <h3 style={{ color: "var(--dark-navy)", marginTop: 0 }}>Viewing Past Document</h3>
            <p style={{ fontSize: '0.9rem' }}>You are viewing a previously saved document. Click 'New Document' to start a new chat.</p>
          </div>
        )}

        <hr style={{ margin: '1.5rem 0', borderColor: '#eee' }} />
        
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <h3 className="flex items-center gap-2 mb-4" style={{ color: "var(--dark-navy)", fontSize: '1.1rem', margin: 0 }}><List className="w-5 h-5"/> Your Documents</h3>
          {pastDocuments.length === 0 ? <p style={{ fontSize: '0.9rem', color: '#64748b' }}>No saved documents yet.</p> : (
            <div className="flex flex-col gap-2">
              {pastDocuments.map(doc => (
                <div key={doc.id} onClick={() => loadPastDocument(doc)} style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', cursor: 'pointer', border: '1px solid #e2e8f0' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', color: "var(--blue-primary)" }}>{doc.document_name}</h4>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(doc.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      <section className={styles.content}>
        <div className={`${styles.previewToolbar} no-print`} style={{ justifyContent: 'space-between', display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ padding: '0.5rem 1rem', backgroundColor: '#fff3cd', color: '#856404', borderRadius: '4px', fontSize: '0.9rem', border: '1px solid #ffeeba', flex: 1, marginRight: '1rem' }}>
            <strong>Disclaimer:</strong> This document is generated as a draft and should be subject to thorough legal review.
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className={`${styles.button} ${styles.buttonSecondary}`} style={{ width: "auto" }} onClick={saveDocument} disabled={!documentName}>
              Save Document
            </button>
            <button className={`${styles.button} ${styles.buttonSecondary}`} style={{ width: "auto" }} onClick={() => {
              if (!documentName || !templateContent) return;
              let contentToDownload = templateContent;
              if (Object.keys(extractedFields).length > 0) {
                contentToDownload += "\n\nExtracted Information:\n";
                Object.entries(extractedFields).forEach(([key, val]) => {
                  contentToDownload += `${key}: ${val}\n`;
                });
              }
              const blob = new Blob([contentToDownload], { type: "text/plain" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${documentName}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}>
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>

        <div className="document-paper animate-fade-in" id="nda-document" style={{ overflowY: 'auto' }}>
          <h2 className="document-title">{documentName ? documentName.replace(/-/g, ' ') : "Draft Document"}</h2>
          
          <div className="document-body" style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.5' }}>
            {getRenderedContent()}
          </div>
          
          {Object.keys(extractedFields).length > 0 && (
            <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <h3 style={{ marginTop: 0 }}>Extracted Information</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                <tbody>
                  {Object.entries(extractedFields).map(([key, val]) => (
                    <tr key={key} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.5rem', fontWeight: 'bold', width: '30%' }}>{key}</td>
                      <td style={{ padding: '0.5rem' }}>{val as string}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
