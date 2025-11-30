// src/App.js
import React, { useState, useRef } from 'react';
// NO EXTERNAL LIBRARIES NEEDED NOW
import { 
  Paperclip, MoreVertical, Search, Bell, Settings, Bold, Italic, 
  Underline, AlignLeft, AlignCenter, AlignRight, List, Image as ImageIcon, Inbox, 
  FileText, Send as SendIcon, Trash2, Star, CheckSquare, RefreshCw, X
} from 'lucide-react';
import VoiceFab from './components/VoiceFab';
import { generateDraft } from './services/aiService';

function App() {
  // --- STATE ---
  const [currentView, setCurrentView] = useState('compose');
  const [activeTab, setActiveTab] = useState('Inbox');
  
  // Email Data
  const [toEmail, setToEmail] = useState(""); 
  const [subject, setSubject] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [toast, setToast] = useState(null); 
  const [attachments, setAttachments] = useState([]);

  // --- REFS ---
  const editorRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // --- HELPER: TOAST NOTIFICATIONS ---
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  // --- NAVIGATION ---
  const handleNavigate = (viewName) => {
    setCurrentView(viewName);
    setActiveTab(viewName.charAt(0).toUpperCase() + viewName.slice(1));
    setShowNotifDropdown(false);
  };

  const handleCompose = () => {
    setCurrentView('compose');
    setActiveTab('');
  };

  // --- EDITOR FUNCTIONS ---
  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const triggerImageUpload = () => imageInputRef.current?.click();
  const triggerFileUpload = () => fileInputRef.current?.click();

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        editorRef.current?.focus(); 
        document.execCommand('insertImage', false, event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setAttachments((prev) => [...prev, ...files]);
      showToast(`Attached ${files.length} file(s)`);
    }
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  // --- ZIA VOICE LOGIC (UNCHANGED) ---
  const handleVoiceDraft = async (casualText) => {
    setIsLoading(true);
    try {
      const draft = await generateDraft(casualText);
      if (editorRef.current) {
        editorRef.current.focus(); 
        const formattedDraft = draft.replace(/\n/g, '<br/>');
        const success = document.execCommand('insertHTML', false, formattedDraft);
        if (!success) editorRef.current.innerHTML += `<br/>${formattedDraft}`;
      }
      showToast("Zia draft inserted!");
    } catch (error) {
      showToast("Zia is unavailable right now.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- NEW: "MAILTO" SENDING LOGIC (NO API KEY NEEDED) ---
  const handleSendEmail = (e) => {
    e.preventDefault();

    if (!toEmail || !subject) {
      showToast("Please fill in 'To' and 'Subject'");
      return;
    }

    setIsSending(true);
    showToast("Preparing email client...");

    // 1. Get text content (Strip HTML tags because mailto doesn't support bold/images)
    const rawHtml = editorRef.current.innerHTML;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = rawHtml;
    // Replace <br> and <div> with newlines for proper formatting in the real email
    const plainBody = tempDiv.innerText || tempDiv.textContent;

    // 2. Simulate "Sending" delay for UI effect
    setTimeout(() => {
        // 3. Construct the Mailto Link
        const mailtoLink = `mailto:${toEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainBody)}`;
        
        // 4. Open the user's default email client
        window.location.href = mailtoLink;

        // 5. UI Cleanup
        setIsSending(false);
        showToast("Opened in your default Email App!");
        
        // Optional: clear the editor
        // setToEmail("");
        // setSubject("");
        // if (editorRef.current) editorRef.current.innerHTML = "";
    }, 1000);
  };

  return (
    <div className="flex h-screen w-screen bg-gray-50 overflow-hidden font-sans relative">
      
      {/* Hidden Inputs */}
      <input type="file" accept="image/*" ref={imageInputRef} className="hidden" onChange={handleImageUpload} />
      <input type="file" multiple ref={fileInputRef} className="hidden" onChange={handleFileUpload} />

      {/* Toast Notification */}
      {toast && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-xl z-[100] animate-bounce flex items-center">
           <span className="font-medium">{toast}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-gray-100 cursor-pointer hover:bg-gray-50" onClick={() => window.location.reload()}>
          <div className="w-8 h-8 bg-zoho-blue rounded flex items-center justify-center text-white font-bold text-xl mr-2">Z</div>
          <span className="text-xl font-bold text-gray-700">Zoho Mail</span>
        </div>

        <div className="p-4">
          <button onClick={handleCompose} className="w-full bg-zoho-blue hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-md shadow-sm transition-colors flex items-center justify-center gap-2">
            <span>+</span> New Mail
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          <SidebarItem icon={<Inbox size={18} />} label="Inbox" count="4" active={activeTab === 'Inbox'} onClick={() => handleNavigate('inbox')} />
          <SidebarItem icon={<Star size={18} />} label="Flagged" active={activeTab === 'Flagged'} onClick={() => handleNavigate('flagged')} />
          <SidebarItem icon={<FileText size={18} />} label="Drafts" active={activeTab === 'Drafts'} onClick={() => handleNavigate('drafts')} />
          <SidebarItem icon={<SendIcon size={18} />} label="Sent" active={activeTab === 'Sent'} onClick={() => handleNavigate('sent')} />
          <SidebarItem icon={<Trash2 size={18} />} label="Trash" active={activeTab === 'Trash'} onClick={() => handleNavigate('trash')} />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white relative">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-40 relative">
          <div className="flex items-center bg-gray-100 rounded-md px-3 py-2 w-96">
            <Search className="w-4 h-4 text-gray-400 mr-2" />
            <input className="bg-transparent border-none outline-none text-sm w-full" placeholder="Search mail..." />
          </div>
          
          <div className="flex items-center gap-6 text-gray-500 relative">
            <div className="relative">
              <div 
                className={`p-2 rounded-full cursor-pointer hover:bg-gray-100 ${showNotifDropdown ? 'bg-blue-50 text-zoho-blue' : ''}`}
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              </div>
              {showNotifDropdown && (
                <div className="absolute right-0 top-12 w-80 bg-white shadow-2xl rounded-lg border border-gray-200 overflow-hidden animate-fade-in z-50">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 font-semibold text-gray-700">Notifications</div>
                  <div className="max-h-64 overflow-y-auto">
                    <NotificationItem title="Welcome to Zia Voice" time="Just now" />
                    <NotificationItem title="System Update" time="2 hours ago" />
                  </div>
                </div>
              )}
            </div>
            <Settings className="w-5 h-5 cursor-pointer hover:text-zoho-blue" onClick={() => handleNavigate('settings')} />
            <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-sm cursor-pointer border border-purple-200">OA</div>
          </div>
        </header>

        {/* View Switcher */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* COMPOSE VIEW */}
          {currentView === 'compose' && (
            <div className="flex flex-col h-full animate-fade-in">
              <div className="bg-gray-50 border-b border-gray-200 px-6 py-2 flex items-center gap-4 shrink-0">
                <div className="px-4 py-1 bg-white border border-gray-300 rounded-t-md text-sm font-medium text-gray-700 border-b-white -mb-2.5 relative z-10">Compose</div>
              </div>

              <div className="flex-1 m-6 mt-0 shadow-sm border border-gray-200 rounded-b-lg rounded-tr-lg flex flex-col relative overflow-hidden bg-white">
                
                {/* Email Inputs */}
                <div className="px-8 py-4 border-b border-gray-100 space-y-3 shrink-0">
                  <div className="flex items-center">
                    <span className="text-gray-500 w-20 text-sm font-medium">To</span>
                    <input 
                      type="email" 
                      value={toEmail}
                      onChange={(e) => setToEmail(e.target.value)}
                      placeholder="recipient@example.com"
                      className="flex-1 border-b border-gray-200 focus:border-zoho-blue outline-none py-1 text-gray-800" 
                    />
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-500 w-20 text-sm font-medium">Subject</span>
                    <input 
                      type="text" 
                      value={subject} 
                      onChange={(e) => setSubject(e.target.value)} 
                      className="flex-1 border-b border-gray-200 focus:border-zoho-blue outline-none py-1 text-gray-800 font-medium" 
                      placeholder="Subject" 
                    />
                  </div>
                </div>

                {/* Toolbar */}
                <div className="px-6 py-2 border-b border-gray-100 flex items-center gap-4 text-gray-500 shrink-0 bg-gray-50/50">
                  <ToolbarBtn icon={<Bold size={18} />} onClick={() => formatText('bold')} />
                  <ToolbarBtn icon={<Italic size={18} />} onClick={() => formatText('italic')} />
                  <ToolbarBtn icon={<Underline size={18} />} onClick={() => formatText('underline')} />
                  <div className="h-4 w-px bg-gray-300 mx-1"></div>
                  <ToolbarBtn icon={<AlignLeft size={18} />} onClick={() => formatText('justifyLeft')} />
                  <ToolbarBtn icon={<AlignCenter size={18} />} onClick={() => formatText('justifyCenter')} />
                  <ToolbarBtn icon={<AlignRight size={18} />} onClick={() => formatText('justifyRight')} />
                  <div className="h-4 w-px bg-gray-300 mx-1"></div>
                  <ToolbarBtn icon={<List size={18} />} onClick={() => formatText('insertUnorderedList')} />
                  <div className="h-4 w-px bg-gray-300 mx-1"></div>
                  <ToolbarBtn icon={<Paperclip size={18} />} onClick={triggerFileUpload} />
                  <ToolbarBtn icon={<ImageIcon size={18} />} onClick={triggerImageUpload} />
                </div>

                {/* Editor */}
                <div className="flex-1 relative overflow-y-auto cursor-text" onClick={() => editorRef.current?.focus()}>
                   <div
                    ref={editorRef}
                    contentEditable
                    className="w-full min-h-full p-8 outline-none text-gray-700 leading-relaxed text-base font-sans"
                    placeholder="Start typing or use Zia..."
                  ></div>

                  {isLoading && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zoho-blue mx-auto mb-4"></div>
                        <p className="text-zoho-blue font-medium animate-pulse">Zia is writing your draft...</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Attachments (Visual Only for Mailto) */}
                {attachments.length > 0 && (
                  <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-2">
                    {attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white border border-gray-200 px-3 py-1 rounded-full text-sm text-gray-700 shadow-sm">
                         <span className="truncate max-w-[150px]">{file.name}</span>
                         <X size={14} className="cursor-pointer text-gray-400 hover:text-red-500" onClick={() => removeAttachment(idx)} />
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer / Send Button */}
                <div className="p-4 border-t border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
                  <button 
                    onClick={handleSendEmail} 
                    disabled={isSending}
                    className={`
                      px-6 py-2 rounded shadow-sm font-medium transition-all text-white
                      ${isSending ? 'bg-gray-400 cursor-wait' : 'bg-zoho-blue hover:bg-blue-600'}
                    `}
                  >
                    {isSending ? 'Opening Mail App...' : 'Send'}
                  </button>
                  <MoreVertical className="text-gray-400 cursor-pointer" />
                </div>

                {/* Zia Voice Button */}
                <div className="absolute bottom-20 right-10 z-30">
                  <VoiceFab onDraftReady={handleVoiceDraft} />
                </div>
              </div>
            </div>
          )}

          {/* Other Views (Unchanged) */}
          {(currentView !== 'compose' && currentView !== 'settings') && (
             <div className="flex-1 p-6 bg-gray-50 overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                   <h2 className="text-2xl font-bold text-gray-800 capitalize">{currentView}</h2>
                   <button className="text-gray-500 hover:text-zoho-blue" onClick={() => showToast("Refreshed")}><RefreshCw size={20}/></button>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                   {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center px-4 py-4 border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors group">
                         <div className="w-10 flex justify-center"><CheckSquare className="w-5 h-5 text-gray-300 group-hover:text-zoho-blue" /></div>
                         <div className="w-10"><Star className={`w-5 h-5 ${i === 2 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} /></div>
                         <div className="w-64 font-semibold text-gray-700 truncate">Zoho Team</div>
                         <div className="flex-1 text-gray-600 truncate"><span className="font-medium text-gray-800">Feature Update {i}</span> - Check out the new features...</div>
                         <div className="w-24 text-right text-xs text-gray-400">10:0{i} AM</div>
                      </div>
                   ))}
                </div>
             </div>
          )}
          
          {/* Settings View */}
          {currentView === 'settings' && (
             <div className="flex-1 p-8 bg-gray-50 overflow-y-auto">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 max-w-2xl">
                   <div className="space-y-6">
                      <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                         <input type="text" className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-zoho-blue" defaultValue="User One" />
                      </div>
                      <button onClick={() => showToast("Settings Saved")} className="bg-zoho-blue text-white px-4 py-2 rounded">Save Changes</button>
                   </div>
                </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Sub-components
function ToolbarBtn({ icon, onClick }) {
  return (
    <button onMouseDown={(e) => { e.preventDefault(); onClick(); }} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 transition-colors">
      {icon}
    </button>
  );
}

function SidebarItem({ icon, label, count, active, onClick }) {
  return (
    <div onClick={onClick} className={`flex items-center px-6 py-3 cursor-pointer transition-colors duration-200 ${active ? 'bg-blue-50 text-zoho-blue border-r-4 border-zoho-blue' : 'text-gray-600 hover:bg-gray-100 border-r-4 border-transparent'}`}>
      <span className="mr-3">{icon}</span>
      <span className="text-sm font-medium flex-1">{label}</span>
      {count && <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">{count}</span>}
    </div>
  );
}

function NotificationItem({ title, time }) {
  return (
    <div className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100 cursor-pointer">
      <div className="text-sm font-medium text-gray-800">{title}</div>
      <div className="text-xs text-gray-400 mt-1">{time}</div>
    </div>
  );
}

export default App;