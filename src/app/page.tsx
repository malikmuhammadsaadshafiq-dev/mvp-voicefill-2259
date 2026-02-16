"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  Mic, 
  Search, 
  Plus, 
  Settings, 
  LayoutDashboard, 
  Home, 
  Moon, 
  Sun, 
  Download,
  User,
  Activity,
  CheckCircle,
  Clock,
  FileText,
  X,
  Loader2
} from "lucide-react";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { FormCard } from "@/components/FormCard";
import { Toast } from "@/components/Toast";
import { askAI } from "@/lib/ai";
import { cn } from "@/lib/utils";

interface FormField {
  name: string;
  label: string;
  value: string;
  type: "text" | "email" | "tel" | "date" | "textarea";
  required: boolean;
}

interface Form {
  id: string;
  title: string;
  status: "draft" | "completed" | "processing";
  createdAt: string;
  lastModified: string;
  fields: FormField[];
  category: string;
}

interface ToastState {
  id: string;
  message: string;
  type: "success" | "error";
}

const initialForms: Form[] = [
  {
    id: "1",
    title: "Patient Registration - Emily Chen",
    status: "completed",
    createdAt: "2024-03-15",
    lastModified: "2024-03-15",
    category: "Medical",
    fields: [
      { name: "fullName", label: "Full Name", value: "Emily Chen", type: "text", required: true },
      { name: "dob", label: "Date of Birth", value: "1985-06-12", type: "date", required: true },
      { name: "phone", label: "Phone Number", value: "(555) 123-4567", type: "tel", required: true },
      { name: "email", label: "Email Address", value: "emily.chen@email.com", type: "email", required: true },
      { name: "insurance", label: "Insurance Provider", value: "Blue Cross Blue Shield", type: "text", required: false },
    ]
  },
  {
    id: "2",
    title: "Shipping Details - Marcus Rodriguez",
    status: "draft",
    createdAt: "2024-03-14",
    lastModified: "2024-03-14",
    category: "Shipping",
    fields: [
      { name: "address", label: "Street Address", value: "742 Evergreen Terrace", type: "text", required: true },
      { name: "city", label: "City", value: "Springfield", type: "text", required: true },
      { name: "state", label: "State", value: "IL", type: "text", required: true },
      { name: "zip", label: "ZIP Code", value: "", type: "text", required: true },
      { name: "phone", label: "Contact Phone", value: "", type: "tel", required: true },
    ]
  },
  {
    id: "3",
    title: "Job Application - Senior Developer",
    status: "processing",
    createdAt: "2024-03-13",
    lastModified: "2024-03-13",
    category: "Employment",
    fields: [
      { name: "applicantName", label: "Full Name", value: "Sarah Johnson", type: "text", required: true },
      { name: "email", label: "Email", value: "sarah.j@techmail.com", type: "email", required: true },
      { name: "position", label: "Position Applied", value: "Senior Frontend Developer", type: "text", required: true },
      { name: "experience", label: "Years of Experience", value: "8", type: "text", required: true },
      { name: "portfolio", label: "Portfolio URL", value: "", type: "text", required: false },
      { name: "references", label: "References", value: "Available upon request", type: "textarea", required: false },
    ]
  },
  {
    id: "4",
    title: "Event RSVP - Tech Summit 2024",
    status: "completed",
    createdAt: "2024-03-12",
    lastModified: "2024-03-12",
    category: "Events",
    fields: [
      { name: "attendeeName", label: "Attendee Name", value: "David Park", type: "text", required: true },
      { name: "company", label: "Company", value: "InnovateTech Solutions", type: "text", required: true },
      { name: "guests", label: "Number of Guests", value: "2", type: "text", required: true },
      { name: "dietary", label: "Dietary Restrictions", value: "Vegetarian option requested", type: "textarea", required: false },
      { name: "attendance", label: "Attendance Status", value: "Confirmed", type: "text", required: true },
    ]
  },
  {
    id: "5",
    title: "Insurance Claim - Auto Incident",
    status: "draft",
    createdAt: "2024-03-11",
    lastModified: "2024-03-11",
    category: "Insurance",
    fields: [
      { name: "policyNumber", label: "Policy Number", value: "AU-2024-8842", type: "text", required: true },
      { name: "incidentDate", label: "Date of Incident", value: "2024-03-10", type: "date", required: true },
      { name: "description", label: "Incident Description", value: "", type: "textarea", required: true },
      { name: "damageEstimate", label: "Estimated Damage", value: "", type: "text", required: true },
      { name: "policeReport", label: "Police Report Number", value: "", type: "text", required: false },
    ]
  },
  {
    id: "6",
    title: "Bank Account Opening",
    status: "completed",
    createdAt: "2024-03-10",
    lastModified: "2024-03-10",
    category: "Finance",
    fields: [
      { name: "applicantName", label: "Full Legal Name", value: "Jessica Williams", type: "text", required: true },
      { name: "ssn", label: "Social Security Number", value: "***-**-4521", type: "text", required: true },
      { name: "address", label: "Residential Address", value: "452 Oak Avenue, Boston, MA 02108", type: "text", required: true },
      { name: "occupation", label: "Occupation", value: "Marketing Director", type: "text", required: true },
      { name: "income", label: "Annual Income", value: "$95,000", type: "text", required: true },
    ]
  },
  {
    id: "7",
    title: "Hotel Reservation - Business Trip",
    status: "draft",
    createdAt: "2024-03-09",
    lastModified: "2024-03-09",
    category: "Travel",
    fields: [
      { name: "guestName", label: "Guest Name", value: "Michael Chang", type: "text", required: true },
      { name: "checkIn", label: "Check-in Date", value: "2024-04-15", type: "date", required: true },
      { name: "checkOut", label: "Check-out Date", value: "2024-04-18", type: "date", required: true },
      { name: "roomType", label: "Room Type", value: "", type: "text", required: true },
      { name: "guests", label: "Number of Guests", value: "1", type: "text", required: true },
      { name: "specialRequests", label: "Special Requests", value: "", type: "textarea", required: false },
    ]
  },
  {
    id: "8",
    title: "Subscription Renewal - Premium",
    status: "completed",
    createdAt: "2024-03-08",
    lastModified: "2024-03-08",
    category: "Subscription",
    fields: [
      { name: "accountName", label: "Account Holder", value: "Robert Taylor", type: "text", required: true },
      { name: "plan", label: "Selected Plan", value: "Premium Annual", type: "text", required: true },
      { name: "paymentMethod", label: "Payment Method", value: "Credit Card ending in 4482", type: "text", required: true },
      { name: "billingAddress", label: "Billing Address", value: "Same as account address", type: "text", required: true },
      { name: "autoRenew", label: "Auto-Renewal", value: "Enabled", type: "text", required: true },
    ]
  },
  {
    id: "9",
    title: "Medical History Update",
    status: "processing",
    createdAt: "2024-03-07",
    lastModified: "2024-03-07",
    category: "Medical",
    fields: [
      { name: "patientName", label: "Patient Name", value: "Amanda Foster", type: "text", required: true },
      { name: "allergies", label: "Known Allergies", value: "Penicillin, Shellfish", type: "textarea", required: true },
      { name: "medications", label: "Current Medications", value: "Lisinopril 10mg daily", type: "textarea", required: true },
      { name: "conditions", label: "Medical Conditions", value: "Hypertension, managed", type: "textarea", required: true },
      { name: "emergencyContact", label: "Emergency Contact", value: "James Foster (husband) 555-0199", type: "text", required: true },
    ]
  },
  {
    id: "10",
    title: "Warranty Claim - Laptop",
    status: "draft",
    createdAt: "2024-03-06",
    lastModified: "2024-03-06",
    category: "Support",
    fields: [
      { name: "productModel", label: "Product Model", value: "ProBook X1 Carbon", type: "text", required: true },
      { name: "serialNumber", label: "Serial Number", value: "SN884729102", type: "text", required: true },
      { name: "purchaseDate", label: "Purchase Date", value: "2023-08-15", type: "date", required: true },
      { name: "issue", label: "Issue Description", value: "Battery not holding charge beyond 2 hours", type: "textarea", required: true },
      { name: "proofOfPurchase", label: "Receipt Available", value: "Yes, uploaded", type: "text", required: true },
    ]
  },
  {
    id: "11",
    title: "Rental Application - Apt 4B",
    status: "completed",
    createdAt: "2024-03-05",
    lastModified: "2024-03-05",
    category: "Real Estate",
    fields: [
      { name: "applicantName", label: "Applicant Name", value: "Christopher Lee", type: "text", required: true },
      { name: "currentEmployer", label: "Current Employer", value: "DataFlow Systems Inc.", type: "text", required: true },
      { name: "monthlyIncome", label: "Monthly Income", value: "$6,500", type: "text", required: true },
      { name: "references", label: "Rental References", value: "Previous landlord: 555-3344", type: "textarea", required: true },
      { name: "moveInDate", label: "Desired Move-in", value: "2024-04-01", type: "date", required: true },
    ]
  },
  {
    id: "12",
    title: "Conference Registration - DevCon",
    status: "draft",
    createdAt: "2024-03-04",
    lastModified: "2024-03-04",
    category: "Events",
    fields: [
      { name: "registrantName", label: "Registrant Name", value: "", type: "text", required: true },
      { name: "company", label: "Company/Organization", value: "", type: "text", required: true },
      { name: "ticketType", label: "Ticket Type", value: "", type: "text", required: true },
      { name: "workshops", label: "Selected Workshops", value: "", type: "textarea", required: false },
      { name: "dietary", label: "Dietary Requirements", value: "", type: "textarea", required: false },
    ]
  }
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"home" | "dashboard" | "settings">("home");
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "title" | "status">("date");
  const [toasts, setToasts] = useState<ToastState[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState("Alex Thompson");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  
  const [selectedForm, setSelectedForm] = useState<Form | null>(null);
  const [voiceProcessing, setVoiceProcessing] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  
  const [showNewForm, setShowNewForm] = useState(false);
  const [newFormTitle, setNewFormTitle] = useState("");
  const [newFormCategory, setNewFormCategory] = useState("General");
  const [formErrors, setFormErrors] = useState<{title?: string}>({});

  useEffect(() => {
    const saved = localStorage.getItem("voicefill-forms");
    const savedDark = localStorage.getItem("voicefill-darkmode");
    const savedUser = localStorage.getItem("voicefill-user");
    
    if (saved) {
      try {
        setForms(JSON.parse(saved));
      } catch {
        setForms(initialForms);
      }
    } else {
      setForms(initialForms);
    }
    
    if (savedDark) setDarkMode(JSON.parse(savedDark));
    if (savedUser) setUserName(savedUser);
    
    setTimeout(() => setLoading(false), 800);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem("voicefill-forms", JSON.stringify(forms));
    }
  }, [forms, loading]);

  useEffect(() => {
    localStorage.setItem("voicefill-darkmode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("voicefill-user", userName);
  }, [userName]);

  const addToast = (message: string, type: "success" | "error") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      setForms(prev => prev.filter(f => f.id !== id));
      setDeletingId(null);
      addToast("Form deleted successfully", "success");
    }, 300);
  };

  const handleVoiceTranscript = async (text: string) => {
    if (!selectedForm || !text.trim()) return;
    
    setVoiceProcessing(true);
    setCurrentTranscript(text);
    
    try {
      const systemPrompt = `You are an intelligent form filling assistant. Given a voice transcript and form fields, extract the relevant information and return it as JSON mapping field names to values. Only return the JSON, no other text.`;
      
      const prompt = `Form fields: ${selectedForm.fields.map(f => f.name).join(", ")}\nVoice transcript: "${text}"\nExtract the field values from the transcript. If the transcript says something like "Address field: 123 Main Street", map it to the address field. Return as: {"fieldName": "value", ...}`;
      
      const result = await askAI(prompt, systemPrompt);
      
      const jsonMatch = result.match(/\{[^}]*\}/);
      if (jsonMatch) {
        const updates = JSON.parse(jsonMatch[0]);
        setForms(prev => prev.map(form => {
          if (form.id === selectedForm.id) {
            const updatedFields = form.fields.map(field => ({
              ...field,
              value: updates[field.name] || field.value
            }));
            const isComplete = updatedFields.every(f => !f.required || f.value.trim() !== "");
            return {
              ...form,
              fields: updatedFields,
              status: isComplete ? "completed" : "draft",
              lastModified: new Date().toISOString().split("T")[0]
            };
          }
          return form;
        }));
        addToast("Form updated with voice input", "success");
        setSelectedForm(null);
      } else {
        throw new Error("Could not parse voice input");
      }
    } catch (error) {
      addToast("Failed to process voice input. Please try again.", "error");
    } finally {
      setVoiceProcessing(false);
      setCurrentTranscript("");
    }
  };

  const handleCreateForm = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: {title?: string} = {};
    
    if (!newFormTitle.trim()) {
      errors.title = "Form title is required";
    }
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    const newForm: Form = {
      id: Math.random().toString(36).substr(2, 9),
      title: newFormTitle,
      status: "draft",
      createdAt: new Date().toISOString().split("T")[0],
      lastModified: new Date().toISOString().split("T")[0],
      category: newFormCategory,
      fields: [
        { name: "field1", label: "Field 1", value: "", type: "text", required: true },
        { name: "field2", label: "Field 2", value: "", type: "text", required: false },
      ]
    };
    
    setForms(prev => [newForm, ...prev]);
    setNewFormTitle("");
    setShowNewForm(false);
    addToast("New form created successfully", "success");
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(forms, null, 2);
    navigator.clipboard.writeText(dataStr);
    addToast("Form data copied to clipboard", "success");
  };

  const filteredForms = forms.filter(form => 
    form.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    form.category.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (sortBy === "date") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "status") return a.status.localeCompare(b.status);
    return 0;
  });

  const stats = {
    total: forms.length,
    completed: forms.filter(f => f.status === "completed").length,
    draft: forms.filter(f => f.status === "draft").length,
    processing: forms.filter(f => f.status === "processing").length,
    completionRate: forms.length > 0 ? Math.round((forms.filter(f => f.status === "completed").length / forms.length) * 100) : 0
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="skeleton h-16 w-full rounded-3xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton h-64 w-full rounded-3xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-700 px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-400 rounded-2xl flex items-center justify-center shadow-lg">
              <Mic className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800 dark:text-white">VoiceFill</span>
          </div>
          
          <div className="flex items-center gap-1 bg-gray-100/80 dark:bg-slate-800/80 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab("home")}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                activeTab === "home" ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              )}
            >
              <span className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </span>
            </button>
            <button
              onClick={() => setActiveTab("dashboard")}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                activeTab === "dashboard" ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              )}
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </span>
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                activeTab === "settings" ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              )}
            >
              <span className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {activeTab === "home" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search forms by title or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none transition-all"
                />
              </div>
              
              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:border-indigo-400 outline-none cursor-pointer"
                >
                  <option value="date">Sort by Date</option>
                  <option value="title">Sort by Title</option>
                  <option value="status">Sort by Status</option>
                </select>
                
                <button
                  onClick={() => setShowNewForm(true)}
                  className="clay-button px-4 py-2.5 text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Form
                </button>
              </div>
            </div>

            {filteredForms.length === 0 ? (
              <div className="clay-card p-12 text-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-indigo-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">No forms found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">Get started by creating your first voice-enabled form</p>
                <button
                  onClick={() => setShowNewForm(true)}
                  className="clay-button px-6 py-2.5 text-sm"
                >
                  Create your first form
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredForms.map((form) => (
                  <FormCard
                    key={form.id}
                    form={form}
                    onDelete={handleDelete}
                    onVoiceFill={setSelectedForm}
                    isDeleting={deletingId === form.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard Overview</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="clay-card p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Forms</span>
                  <FileText className="w-5 h-5 text-indigo-400" />
                </div>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.total}</p>
              </div>
              
              <div className="clay-card p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</span>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.completed}</p>
              </div>
              
              <div className="clay-card p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</span>
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.draft + stats.processing}</p>
              </div>
              
              <div className="clay-card p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Completion Rate</span>
                  <Activity className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.completionRate}%</p>
              </div>
            </div>

            <div className="clay-card p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {forms.slice(0, 5).map((form) => (
                  <div key={form.id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-slate-700 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        form.status === "completed" ? "bg-green-500" : 
                        form.status === "processing" ? "bg-blue-500" : "bg-gray-400"
                      )} />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{form.title}</span>
                    </div>
                    <span className="text-xs text-gray-500">{form.lastModified}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Settings</h2>
            
            <div className="clay-card p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Dark Mode</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Toggle between light and dark themes</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    "w-14 h-8 rounded-full p-1 transition-colors",
                    darkMode ? "bg-indigo-400" : "bg-gray-300"
                  )}
                >
                  <div className={cn(
                    "w-6 h-6 bg-white rounded-full shadow-md transition-transform flex items-center justify-center",
                    darkMode ? "translate-x-6" : "translate-x-0"
                  )}>
                    {darkMode ? <Moon className="w-3 h-3 text-indigo-400" /> : <Sun className="w-3 h-3 text-amber-500" />}
                  </div>
                </button>
              </div>

              <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                <label className="block text-sm font-medium text-gray-800 dark:text-white mb-2">Display Name</label>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-indigo-600" />
                  </div>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl text-sm focus:border-indigo-400 outline-none"
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Data Management</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Export all your form data as JSON</p>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export Data
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {selectedForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Voice Fill: {selectedForm.title}</h3>
              <button
                onClick={() => setSelectedForm(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="text-center py-8">
              <VoiceRecorder 
                onTranscript={handleVoiceTranscript} 
                isProcessing={voiceProcessing}
              />
              
              <p className="mt-6 text-sm text-gray-600 dark:text-gray-400">
                Try saying: "Address field: 123 Main Street" or "Email is sarah@example.com"
              </p>
              
              {currentTranscript && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-xl">
                  <p className="text-sm text-gray-700 dark:text-gray-300">Heard: "{currentTranscript}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showNewForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">Create New Form</h3>
              <button
                onClick={() => setShowNewForm(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleCreateForm} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-800 dark:text-white mb-1.5">Form Title</label>
                <input
                  type="text"
                  value={newFormTitle}
                  onChange={(e) => {
                    setNewFormTitle(e.target.value);
                    if (formErrors.title) setFormErrors({});
                  }}
                  placeholder="e.g., Conference Registration"
                  className={cn(
                    "w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all dark:bg-slate-800 dark:text-white",
                    formErrors.title 
                      ? "border-red-400 focus:ring-2 focus:ring-red-100" 
                      : "border-gray-200 dark:border-slate-700 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  )}
                />
                {formErrors.title && (
                  <p className="mt-1.5 text-sm text-red-500">{formErrors.title}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-800 dark:text-white mb-1.5">Category</label>
                <select
                  value={newFormCategory}
                  onChange={(e) => setNewFormCategory(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl text-sm focus:border-indigo-400 outline-none"
                >
                  <option>General</option>
                  <option>Medical</option>
                  <option>Employment</option>
                  <option>Events</option>
                  <option>Finance</option>
                </select>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewForm(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="clay-button flex-1 py-2.5 text-sm"
                >
                  Create Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
}