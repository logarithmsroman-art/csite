"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./admin.module.css";
import { getKyleReply } from "@/lib/gemini";
import * as idb from "idb-keyval";
import { getServices, saveServices, getConfig, saveConfig, Service, AppConfig } from "@/lib/store";
import { 
  Users, 
  Settings, 
  Plus, 
  Send, 
  Edit, 
  Trash2,
  Lock,
  MessageSquare,
  X
} from "lucide-react";

type Message = { role: "Them" | "Me"; content: string };
type Profile = { 
  id: string; 
  name: string; 
  history: Message[]; 
  myContext?: string; 
  theirContext?: string;
  context?: string; // keeping for backwards compatibility / cleanup
};

export default function AdminDashboard() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  
  // Navigation & Chat
  const [activeTab, setActiveTab] = useState<"chat" | "services">("chat");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [mode, setMode] = useState("Normal");
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Services & Config
  const [services, setServicesState] = useState<Service[]>([]);
  const [config, setConfigState] = useState<AppConfig>({ whatsappNumber: "" });
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({ name: "", price: "", description: "", iconName: "Video" });
  
  const [myContext, setMyContext] = useState("");
  const [theirContext, setTheirContext] = useState("");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load Initial Data
  useEffect(() => {
    idb.get("kyle_profiles").then((val) => {
      if (val && val.length > 0) {
        setProfiles(val);
        setActiveProfileId(val[0].id);
      } else {
        const defaultProfile: Profile = { 
          id: "1", 
          name: "Default Contact", 
          history: [], 
          myContext: "", 
          theirContext: "" 
        };
        setProfiles([defaultProfile]);
        setActiveProfileId("1");
      }
    });

    getServices().then(setServicesState);
    getConfig().then(setConfigState);
  }, []);

  // Save Profiles
  useEffect(() => {
    if (profiles.length > 0) {
      idb.set("kyle_profiles", profiles);
    }
  }, [profiles]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [profiles, activeProfileId]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "kyle2026") {
      setIsAuthenticated(true);
    } else {
      alert("Incorrect password");
    }
  };

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];

  const handleSend = async () => {
    if (!input.trim() || !activeProfile) return;

    const themMsg: Message = { role: "Them", content: input };
    const tempHistory = [...activeProfile.history, themMsg];

    setProfiles(prev => prev.map(p => 
      p.id === activeProfile.id ? { ...p, history: tempHistory } : p
    ));
    setInput("");
    setIsTyping(true);

    try {
      // Pass both my identity settings and current known contact intelligence to Gemini
      const reply = await getKyleReply(
        themMsg.content, 
        activeProfile.history, 
        mode, 
        activeProfile.myContext || "", 
        activeProfile.theirContext || ""
      );
      const meMsg: Message = { role: "Me", content: reply };
      
      setProfiles(prev => prev.map(p => 
        p.id === activeProfile.id ? { ...p, history: [...p.history, meMsg] } : p
      ));
    } catch (error) {
      console.error(error);
      alert("Error generating reply. Check your Gemini API key.");
    } finally {
      setIsTyping(false);
    }
  };

  const addProfile = () => {
    const name = prompt("Enter contact name:");
    if (name) {
      const newProfile: Profile = { 
        id: Date.now().toString(), 
        name, 
        history: [], 
        myContext: "", 
        theirContext: "" 
      };
      setProfiles([...profiles, newProfile]);
      setActiveProfileId(newProfile.id);
    }
  };

  const openProfileSettings = () => {
    if (activeProfile) {
      setMyContext(activeProfile.myContext || "");
      setTheirContext(activeProfile.theirContext || "");
      setIsProfileModalOpen(true);
    }
  };

  const saveProfileSettings = () => {
    setProfiles(prev => prev.map(p => 
      p.id === activeProfileId ? { ...p, myContext, theirContext } : p
    ));
    setIsProfileModalOpen(false);
  };

  const deleteProfile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this profile and all its conversation history?")) {
      const updatedProfiles = profiles.filter(p => p.id !== id);
      setProfiles(updatedProfiles);
      if (activeProfileId === id) {
        setActiveProfileId(updatedProfiles.length > 0 ? updatedProfiles[0].id : null);
      }
    }
  };

  // Service Management handlers
  const handleConfigSave = async () => {
    await saveConfig(config);
    alert("Settings saved!");
  };

  const openServiceModal = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setFormData({ 
        name: service.name, 
        price: service.price.toString(), 
        description: service.description, 
        iconName: service.iconName 
      });
    } else {
      setEditingService(null);
      setFormData({ name: "", price: "", description: "", iconName: "Video" });
    }
    setIsModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    let updatedServices;
    if (editingService) {
      updatedServices = services.map(s => 
        s.id === editingService.id ? { ...s, name: formData.name, price: Number(formData.price), description: formData.description, iconName: formData.iconName } : s
      );
    } else {
      updatedServices = [...services, { 
        id: Date.now().toString(), 
        name: formData.name, 
        price: Number(formData.price), 
        description: formData.description, 
        iconName: formData.iconName 
      }];
    }
    setServicesState(updatedServices);
    await saveServices(updatedServices);
    setIsModalOpen(false);
  };

  const handleDeleteService = async (id: string) => {
    if (confirm("Are you sure you want to delete this service?")) {
      const updatedServices = services.filter(s => s.id !== id);
      setServicesState(updatedServices);
      await saveServices(updatedServices);
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#050505" }}>
        <form onSubmit={handleLogin} style={{ background: "#111", padding: "40px", borderRadius: "12px", textAlign: "center" }}>
          <Lock size={40} style={{ color: "#d4af37", marginBottom: "20px" }} />
          <h2 style={{ marginBottom: "20px", color: "white" }}>Admin Access</h2>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            style={{ width: "100%", padding: "12px", borderRadius: "8px", background: "#000", border: "1px solid #333", color: "white", marginBottom: "20px" }}
          />
          <button type="submit" style={{ width: "100%", padding: "12px", background: "#d4af37", color: "black", fontWeight: "bold", borderRadius: "8px", cursor: "pointer" }}>
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.adminContainer}>
      {/* Sidebar */}
      <div className={styles.sidebar}>
        <h2 style={{ color: "#d4af37", marginBottom: "40px", letterSpacing: "1px" }}>WORKSPACE</h2>
        
        <div style={{ marginBottom: "40px" }}>
          <div 
            className={`${styles.navItem} ${activeTab === 'chat' ? styles.navItemActive : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquare size={20} /> Digital Clone Chat
          </div>
          <div 
            className={`${styles.navItem} ${activeTab === 'services' ? styles.navItemActive : ''}`}
            onClick={() => setActiveTab('services')}
          >
            <Settings size={20} /> App Settings
          </div>
        </div>

        {activeTab === 'chat' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ fontSize: '0.9rem', color: '#606060', fontWeight: 600 }}>CONTACTS</h3>
              <button onClick={addProfile} style={{ color: '#d4af37', background: 'none', border: 'none', cursor: 'pointer' }}><Plus size={18} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {profiles.map(p => (
                <div 
                  key={p.id}
                  className={`${styles.navItem} ${activeProfileId === p.id ? styles.navItemActive : ''}`}
                  onClick={() => setActiveProfileId(p.id)}
                  style={{ fontSize: '0.9rem', justifyContent: 'space-between' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Users size={16} /> {p.name}
                  </div>
                  <button 
                    onClick={(e) => deleteProfile(p.id, e)}
                    style={{ background: 'none', border: 'none', color: '#606060', cursor: 'pointer', padding: '4px' }}
                    className={styles.deleteHover}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {activeTab === 'chat' ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h2>Chatting as Kyle with <span style={{ color: '#d4af37' }}>{activeProfile?.name}</span></h2>
              
              <div style={{ display: 'flex', gap: '15px' }}>
                <button 
                  onClick={openProfileSettings}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#111', color: 'white', border: '1px solid #333', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer' }}
                >
                  <Settings size={18} /> Profile Instructions
                </button>
                <select 
                  value={mode} 
                  onChange={(e) => setMode(e.target.value)}
                  style={{ background: '#111', color: 'white', border: '1px solid #333', padding: '10px 15px', borderRadius: '8px' }}
                >
                  <option value="Normal">Normal Mode</option>
                  <option value="Flirt">Flirt Mode</option>
                  <option value="Dirty">Gay Dirty Talk 😈</option>
                  <option value="Funny">Funny Mode</option>
                  <option value="Serious">Serious Mode</option>
                </select>
              </div>
            </div>

            <div className={styles.chatContainer}>
              <div className={styles.messages}>
                {activeProfile?.history.map((msg, i) => (
                  <div key={i} className={`${styles.message} ${msg.role === 'Them' ? styles.them : styles.me}`}>
                    <strong style={{ fontSize: '0.75rem', opacity: 0.7, display: 'block', marginBottom: '4px' }}>
                      {msg.role === 'Them' ? activeProfile.name : 'Kyle (AI)'}
                    </strong>
                    {msg.content}
                  </div>
                ))}
                {isTyping && <div className={`${styles.message} ${styles.me}`} style={{ opacity: 0.7 }}>Kyle is typing...</div>}
                <div ref={messagesEndRef} />
              </div>

              <div className={styles.chatInputArea}>
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={`Type ${activeProfile?.name}'s message here... AI will reply as Kyle.`}
                  className={styles.inputField}
                />
                <button onClick={handleSend} className={styles.sendBtn} disabled={isTyping}>
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className={styles.settingsSection}>
              <h2 style={{ marginBottom: '20px' }}>General Settings</h2>
              <div className={styles.formGroup}>
                <label>WhatsApp Booking Number (e.g. 1234567890)</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input 
                    type="text" 
                    value={config.whatsappNumber}
                    onChange={(e) => setConfigState({...config, whatsappNumber: e.target.value})}
                  />
                  <button className={styles.sendBtn} onClick={handleConfigSave}>Save</button>
                </div>
              </div>
            </div>

            <h2 style={{ marginBottom: '30px' }}>Manage Services</h2>
            <div className={styles.serviceManager}>
              {services.map(service => (
                <div key={service.id} className={styles.adminCard}>
                  <div className={styles.cardHeader}>
                    <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{service.name}</h3>
                    <span className={styles.priceTag}>${service.price}</span>
                  </div>
                  <p style={{ color: '#888', fontSize: '0.9rem', margin: 0 }}>{service.description}</p>
                  <div className={styles.actions}>
                    <button className={styles.iconBtn} onClick={() => openServiceModal(service)}><Edit size={16} /></button>
                    <button className={`${styles.iconBtn} ${styles.deleteBtn}`} onClick={() => handleDeleteService(service.id)}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
              <div 
                className={styles.adminCard} 
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderStyle: 'dashed' }}
                onClick={() => openServiceModal()}
              >
                <div style={{ textAlign: 'center', color: '#a0a0a0' }}>
                  <Plus size={32} style={{ margin: '0 auto 10px', color: '#d4af37' }} />
                  Add New Service
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Overlay for Add/Edit Service */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3>{editingService ? 'Edit Service' : 'Add Service'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveService}>
              <div className={styles.formGroup}>
                <label>Service Name</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className={styles.formGroup}>
                <label>Price ($)</label>
                <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className={styles.formGroup}>
                <label>Icon Identifier (Video, Mic, Phone, Star)</label>
                <input value={formData.iconName} onChange={e => setFormData({...formData, iconName: e.target.value})} />
              </div>
              <button className={styles.sendBtn} style={{ width: '100%' }}>Save Service</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Overlay for Profile Settings */}
      {isProfileModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ width: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.4rem' }}>Intelligence & Identity</h3>
              <button onClick={() => setIsProfileModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className={styles.formGroup}>
                <label style={{ color: '#d4af37', fontWeight: 'bold' }}>THEIR IDENTITY</label>
                <p style={{ fontSize: '0.75rem', color: '#606060', marginBottom: '10px' }}>Known details about {activeProfile?.name} (ex: Occupation, location, relationship history).</p>
                <textarea 
                  rows={12} 
                  value={theirContext} 
                  onChange={e => setTheirContext(e.target.value)} 
                  placeholder="Ex: This is my ex-boyfriend. He's a chef in NY. He's allergic to nuts."
                  style={{ width: '100%', padding: '12px', background: '#080808', border: '1px solid #333', color: '#fff', borderRadius: '8px', fontSize: '0.85rem' }}
                />
              </div>

              <div className={styles.formGroup}>
                <label style={{ color: '#d4af37', fontWeight: 'bold' }}>YOUR ROLE</label>
                <p style={{ fontSize: '0.75rem', color: '#606060', marginBottom: '10px' }}>How Kyle should act strictly with {activeProfile?.name} (ex: Be distant, be romantic).</p>
                <textarea 
                  rows={12} 
                  value={myContext} 
                  onChange={e => setMyContext(e.target.value)} 
                  placeholder="Ex: Be extremely friendly but don't promise a meetup. Mention traveling to Paris soon."
                  style={{ width: '100%', padding: '12px', background: '#080808', border: '1px solid #333', color: '#fff', borderRadius: '8px', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <button className={styles.sendBtn} style={{ width: '100%', marginTop: '10px' }} onClick={saveProfileSettings}>Save Intelligence</button>
          </div>
        </div>
      )}
    </div>
  );
}
