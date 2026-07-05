import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  Warehouse,
  Maximize,
  Tent,
  Sun,
  Wind,
  Waves,
  Trees,
  Car,
  MapPin,
  Search,
  Check,
  AlertTriangle,
  X,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Send,
  Phone,
  Mail,
  FileText,
  ArrowLeft,
  Layers,
  ChevronRight,
  ShieldCheck,
  Lock,
  Info,
  Calendar
} from "lucide-react";
import { AddressSuggestion, AddressDetails, Activity, CheckResult } from "./types";
import { ACTIVITIES } from "./data";

export default function App() {
  // Address States
  const [addressInput, setAddressInput] = useState("");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<AddressDetails | null>(null);

  // Checker States
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // Checking/Engine States
  const [checking, setChecking] = useState(false);
  const [checkingStage, setCheckingStage] = useState<"geocoding" | "dso_api" | "rules_engine" | "done">("geocoding");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Lead Form States
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadMessage, setLeadMessage] = useState("");
  const [leadService, setLeadService] = useState("Volledig verzorgd (€349)");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);

  // Search box ref for clicking outside to dismiss autocomplete
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Address search autocompletion
  useEffect(() => {
    if (addressInput.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const res = await fetch(`/api/address/suggest?q=${encodeURIComponent(addressInput)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.suggestions || []);
          setShowSuggestions(true);
        }
      } catch (err) {
        console.error("Fout bij ophalen suggesties:", err);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [addressInput]);

  // Click outside suggestions list to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectSuggestion = async (suggestion: AddressSuggestion) => {
    setShowSuggestions(false);
    setAddressInput(suggestion.weergavenaam);
    setLoadingSuggestions(true);
    try {
      const res = await fetch(`/api/address/lookup?id=${encodeURIComponent(suggestion.id)}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedAddress(data);
      }
    } catch (err) {
      console.error("Fout bij laden adresdetails:", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleSelectActivity = (activity: Activity) => {
    setSelectedActivity(activity);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
    setError(null);
    
    // Auto scroll to check panel
    const element = document.getElementById("checker-tool");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAnswerSelect = (optionValue: string) => {
    if (!selectedActivity) return;
    
    const currentQuestion = selectedActivity.questions[currentQuestionIndex];
    const newAnswers = { ...answers, [currentQuestion.id]: optionValue };
    setAnswers(newAnswers);

    if (currentQuestionIndex < selectedActivity.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Trigger evaluation on the backend
      triggerCheck(newAnswers);
    }
  };

  const handleBackQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const triggerCheck = async (finalAnswers: Record<string, string>) => {
    setChecking(true);
    setError(null);
    
    // Simulate multi-stage rules engine progress for delightful user experience
    setCheckingStage("geocoding");
    await new Promise((r) => setTimeout(r, 600));
    
    setCheckingStage("dso_api");
    await new Promise((r) => setTimeout(r, 700));
    
    setCheckingStage("rules_engine");
    await new Promise((r) => setTimeout(r, 700));

    try {
      const response = await fetch("/api/dso-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: selectedAddress,
          activity: selectedActivity?.label,
          answers: finalAnswers,
        }),
      });

      if (!response.ok) {
        throw new Error("Verzoek naar de regel-engine is mislukt.");
      }

      const data = await response.json();
      setResult(data);
      setCheckingStage("done");
      
      // Open lead contact form context automatically
      setLeadMessage(`Graag wil ik hulp ontvangen bij de vergunningaanvraag of nadere toelichting voor het project: "${selectedActivity?.label}" op mijn adres.`);
    } catch (err: any) {
      console.error("Fout bij DSO-check:", err);
      setError("Er kon geen verbinding gemaakt worden met de DSO-regel-engine. Probeer het opnieuw of neem contact met ons op.");
    } finally {
      setChecking(false);
    }
  };

  const handleRestartCheck = () => {
    setSelectedActivity(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
    setError(null);
    setLeadSuccess(false);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadSubmitting(true);
    try {
      const res = await fetch("/api/support-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          address: selectedAddress,
          activity: selectedActivity?.label,
          message: leadMessage,
          resultSummary: result ? `${result.title} (${result.status})` : "Niet voltooid",
        }),
      });

      if (res.ok) {
        setLeadSuccess(true);
        setLeadName("");
        setLeadEmail("");
        setLeadPhone("");
      }
    } catch (err) {
      console.error("Error submitting lead:", err);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const getActivityIcon = (iconName: string) => {
    const iconSize = 24;
    switch (iconName) {
      case "Home":
        return <Home size={iconSize} className="text-[#5A5A40]" />;
      case "Fence":
        return <Layers size={iconSize} className="text-[#5A5A40]" />;
      case "Warehouse":
        return <Warehouse size={iconSize} className="text-[#5A5A40]" />;
      case "Maximize":
        return <Maximize size={iconSize} className="text-[#5A5A40]" />;
      case "Tent":
        return <Tent size={iconSize} className="text-[#5A5A40]" />;
      case "Sun":
        return <Sun size={iconSize} className="text-[#5A5A40]" />;
      case "Wind":
        return <Wind size={iconSize} className="text-[#5A5A40]" />;
      case "Waves":
        return <Waves size={iconSize} className="text-[#5A5A40]" />;
      case "Trees":
        return <Trees size={iconSize} className="text-[#5A5A40]" />;
      case "Car":
        return <Car size={iconSize} className="text-[#5A5A40]" />;
      default:
        return <HelpCircle size={iconSize} className="text-[#5A5A40]" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] font-sans text-[#2A2A20] selection:bg-[#5A5A40] selection:text-[#2A2A20]">
      
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-50 border-b border-[#E6E4DD] bg-[#F7F6F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl font-bold tracking-tight text-[#2A2A20]">
              omgevingswetcheck<span className="text-[#5A5A40]">.nl</span>
            </span>
            <span className="hidden rounded-full bg-[#5A7A5A]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#5A7A5A] sm:inline-flex sm:items-center sm:gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5A7A5A]"></span>
              DSO API Productie Gekoppeld
            </span>
          </div>
          <nav className="hidden gap-6 font-serif text-[15px] font-medium text-[#6B6B5B] md:flex">
            <a href="#checker-tool" className="transition-colors hover:text-[#2A2A20]">Vergunningcheck</a>
            <a href="#hoe-het-werkt" className="transition-colors hover:text-[#2A2A20]">Nieuwe Omgevingswet</a>
            <a href="#onze-diensten" className="transition-colors hover:text-[#2A2A20]">Hulp &amp; Tarieven</a>
            <a href="#faq" className="transition-colors hover:text-[#2A2A20]">Veelgestelde Vragen</a>
          </nav>
          <a
            href="#intake-contact"
            className="rounded-xl bg-[#2A2A20] px-4 py-2 font-serif text-[14px] font-semibold text-white transition-transform duration-100 hover:bg-[#4A4A30] active:scale-95"
          >
            Hulp bij Aanvragen
          </a>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-white/30 to-[#E6E4DD] blueprint-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            
            {/* Hero Left */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#5A5A40]/10 px-3 py-1 font-mono text-xs font-semibold text-[#4A4A30] uppercase tracking-wider mb-6">
                <Sparkles size={14} /> Gratis check binnen 2 minuten
              </div>
              <h1 className="font-serif text-4xl font-bold tracking-tight text-[#2A2A20] sm:text-5xl lg:text-6xl leading-[1.1]">
                Mag dat zomaar,<br />
                die <span className="underline decoration-[#5A5A40] decoration-4 underline-offset-4">dakkapel</span> of <span className="underline decoration-[#5A5A40] decoration-4 underline-offset-4">schuur</span>?
              </h1>
              <p className="mt-6 max-w-xl text-lg text-[#6B6B5B] leading-relaxed">
                De Omgevingswet bepaalt wat je zonder vergunning mag bouwen aan je woning en tuin. Vul je adres in, selecteer je plannen en check direct of je vergunningsvrij mag bouwen of professionele hulp nodig hebt.
              </p>
              
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#checker-tool"
                  className="rounded-xl bg-[#5A5A40] border border-[#4A4A30] px-6 py-3 font-serif font-semibold text-[#2A2A20] shadow-md transition-transform duration-100 hover:bg-[#4A4A30] hover:text-white active:scale-95"
                >
                  Start Direct de Vergunningcheck
                </a>
                <a
                  href="#onze-diensten"
                  className="rounded-xl border border-[#2A2A20] px-6 py-3 font-serif font-semibold text-[#2A2A20] transition-all hover:bg-[#2A2A20] hover:text-white"
                >
                  Bekijk Begeleiding Tarieven
                </a>
              </div>

              {/* USP stats */}
              <div className="mt-12 grid grid-cols-3 gap-6 border-t border-[#E6E4DD] pt-8">
                <div>
                  <span className="block font-serif text-3xl font-bold text-[#2A2A20]">10+</span>
                  <span className="text-xs text-[#6B6B5B]">Veelvoorkomende huishoudactiviteiten</span>
                </div>
                <div>
                  <span className="block font-serif text-3xl font-bold text-[#2A2A20]">100%</span>
                  <span className="text-xs text-[#6B6B5B]">Up-to-date Omgevingswet regels</span>
                </div>
                <div>
                  <span className="block font-serif text-3xl font-bold text-[#2A2A20]">€ 0</span>
                  <span className="text-xs text-[#6B6B5B]">Volledig gratis vergunningcheck</span>
                </div>
              </div>
            </div>

            {/* Hero Right: Blueprint illustration card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-[#E6E4DD] pb-4">
                  <span className="font-mono text-xs text-[#6B6B5B]">WERKTEKENING v2026.1</span>
                  <span className="font-mono text-[11px] text-[#5A5A40]">Omgevingsbesluit Bbl</span>
                </div>
                
                {/* SVG Blueprint Draw */}
                <div className="my-6 rounded-xl bg-[#F5F5F0] p-2 border border-dashed border-[#E6E4DD]">
                  <svg viewBox="0 0 320 200" className="w-full h-auto">
                    {/* Background Grid */}
                    <defs>
                      <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                        <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E6E4DD" strokeWidth="0.5" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                    
                    {/* House contour */}
                    <polygon points="50,140 50,80 150,30 250,80 250,140" fill="none" stroke="#2A2A20" strokeWidth="2" />
                    <rect x="70" y="140" width="30" height="40" fill="none" stroke="#2A2A20" strokeWidth="1.5" />
                    <rect x="130" y="140" width="60" height="40" fill="none" stroke="#2A2A20" strokeWidth="1.5" strokeDasharray="3 3" />
                    
                    {/* Dakkapel drawing */}
                    <rect x="140" y="55" width="45" height="25" fill="#E6E5D8" stroke="#5A5A40" strokeWidth="1.5" />
                    <path d="M140,55 L185,55 L175,42 L140,42 Z" fill="#E6E5D8" stroke="#5A5A40" strokeWidth="1.5" />
                    
                    {/* Dimension lines */}
                    {/* Nok height dimension */}
                    <line x1="270" y1="80" x2="270" y2="140" stroke="#6B6B5B" strokeWidth="1" />
                    <line x1="265" y1="80" x2="275" y2="80" stroke="#6B6B5B" strokeWidth="1" />
                    <line x1="265" y1="140" x2="275" y2="140" stroke="#6B6B5B" strokeWidth="1" />
                    <text x="278" y="115" className="font-mono text-[9px] fill-[#6B6B5B] font-bold">Zijde &gt;0,5m</text>

                    {/* Dakkapel offset line */}
                    <line x1="185" y1="55" x2="210" y2="55" stroke="#5A5A40" strokeWidth="0.8" strokeDasharray="2 2" />
                    <text x="195" y="50" className="font-mono text-[8px] fill-[#5A5A40]">Dakkapel</text>
                  </svg>
                </div>
                
                <div className="flex justify-between font-mono text-[11px] text-[#6B6B5B] border-t border-[#E6E4DD] pt-3">
                  <span>Schaal 1:100</span>
                  <span className="text-[#5A7A5A]">Achtererfgebied OK</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CORE CHECKER PANEL SECTION */}
      <section id="checker-tool" className="scroll-mt-20 bg-[#2A2A20] py-20 text-white relative">
        <div className="absolute inset-0 opacity-10 blueprint-grid-dark"></div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              Start Direct Je Vergunningcheck
            </h2>
            <p className="mt-4 text-[#9A9A8A] text-[16px]">
              Eerst verifiëren we je locatie om rekening te houden met de specifieke ligging, daarna selecteren we de bouwactiviteit.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl rounded-[32px] border border-[#E6E4DD] bg-white p-6 text-[#2A2A20] shadow-2xl md:p-10">
            
            {/* STAP 1: ADRES ZOEKEN */}
            <div className="mb-10 border-b border-[#E6E4DD] pb-8">
              <h3 className="font-serif text-lg font-bold text-[#2A2A20] flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5A5A40] text-xs font-bold text-white">1</span>
                Voer je adres in voor de locatiekoppeling
              </h3>
              <p className="mt-1 text-sm text-[#6B6B5B] ml-9">
                De Omgevingswet checkt de exacte ligging van je woning (monumenten, erfgrenzen en beschermd stadsgezicht).
              </p>

              <div className="mt-5 ml-9" ref={searchContainerRef}>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Search className="h-5 w-5 text-[#6B6B5B]" />
                  </div>
                  <input
                    type="text"
                    value={addressInput}
                    onChange={(e) => {
                      setAddressInput(e.target.value);
                      if (!e.target.value) {
                        setSelectedAddress(null);
                        setResult(null);
                      }
                    }}
                    placeholder="Typ straatnaam, postcode of plaatsnaam..."
                    className="block w-full rounded-xl border border-[#E6E4DD] py-3.5 pl-10 pr-4 text-base focus:border-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
                  />
                  {loadingSuggestions && (
                    <div className="absolute right-3 top-3.5 flex h-5 w-5 animate-spin rounded-full border-2 border-[#5A5A40] border-t-transparent"></div>
                  )}
                </div>

                {/* Autocomplete Droplist */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 mt-1 max-h-60 w-[calc(100%-48px)] overflow-auto rounded-md border border-[#E6E4DD] bg-white shadow-lg focus:outline-none sm:text-sm">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.id}
                        onClick={() => handleSelectSuggestion(suggestion)}
                        className="w-full px-4 py-3 text-left hover:bg-[#F7F6F2] font-medium border-b border-[#E6E4DD] last:border-0 transition-colors text-sm text-[#2A2A20]"
                      >
                        {suggestion.weergavenaam}
                      </button>
                    ))}
                  </div>
                )}

                {/* Display connected address card */}
                {selectedAddress && (
                  <div className="mt-4 rounded-xl bg-[#E6E5D8] border border-[#5A7A5A]/30 p-4 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#5A7A5A] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-bold text-[#5A7A5A]">Adres succesvol gekoppeld met PDOK Basisregistratie!</p>
                      <p className="font-medium text-[#6B6B5B] mt-1">
                        {selectedAddress.straatnaam} {selectedAddress.huisnummer}{selectedAddress.huisletter}, {selectedAddress.postcode} {selectedAddress.woonplaatsnaam}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#6B6B5B]">
                        <span>Gemeente: <strong className="text-[#2A2A20]">{selectedAddress.gemeentename || selectedAddress.gemeentenaam}</strong></span>
                        {selectedAddress.rdCoords && (
                          <span>Rijksdriehoek: X:{selectedAddress.rdCoords.x.toFixed(0)} Y:{selectedAddress.rdCoords.y.toFixed(0)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* STAP 2: ACTIVITEIT SELECTEREN OF INTAKE STEPS */}
            {!selectedActivity ? (
              <div>
                <h3 className="font-serif text-lg font-bold text-[#2A2A20] flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5A5A40] text-xs font-bold text-white">2</span>
                  Kies de bouw- of aanpassingsactiviteit
                </h3>
                <p className="mt-1 text-sm text-[#6B6B5B] ml-9 mb-6">
                  Selecteer het project dat je wilt gaan uitvoeren aan je woning of in de tuin.
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 ml-9">
                  {ACTIVITIES.map((activity) => (
                    <button
                      key={activity.id}
                      onClick={() => handleSelectActivity(activity)}
                      className="group flex items-start gap-4 rounded-2xl border border-[#E6E4DD] bg-white p-4 text-left shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-[#5A5A40] hover:shadow-md focus:outline-none"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5A5A40]/10 transition-colors group-hover:bg-[#5A5A40]/20">
                        {getActivityIcon(activity.iconName)}
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-[#2A2A20] group-hover:text-[#5A5A40]">
                          {activity.label}
                        </h4>
                        <p className="mt-1 text-xs text-[#6B6B5B] line-clamp-2">
                          {activity.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="ml-9 border-t border-[#E6E4DD] pt-6">
                
                {/* WIZARD QUESTIONS */}
                {!result && !checking && (
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#5A5A40] tracking-wider uppercase">
                        VRAAG {currentQuestionIndex + 1} VAN {selectedActivity.questions.length} · {selectedActivity.label}
                      </span>
                      <button
                        onClick={handleRestartCheck}
                        className="text-xs text-[#6B6B5B] underline transition-colors hover:text-[#5A5A40]"
                      >
                        Andere activiteit kiezen
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-3 h-1.5 w-full rounded-full bg-[#F7F6F2] overflow-hidden">
                      <div
                        className="h-full bg-[#5A5A40] transition-all duration-300"
                        style={{
                          width: `${((currentQuestionIndex + 1) / selectedActivity.questions.length) * 100}%`,
                        }}
                      ></div>
                    </div>

                    {/* Question Content */}
                    <div className="mt-8">
                      <h4 className="font-serif text-xl font-bold text-[#2A2A20] leading-snug">
                        {selectedActivity.questions[currentQuestionIndex].text}
                      </h4>
                      
                      <div className="mt-6 flex flex-col gap-3">
                        {selectedActivity.questions[currentQuestionIndex].options.map((option, idx) => (
                          <button
                            key={option.v}
                            onClick={() => handleAnswerSelect(option.v)}
                            className="group flex items-center justify-between rounded-2xl border border-[#E6E4DD] bg-white p-4 text-left transition-all hover:border-[#5A5A40] hover:bg-[#5A5A40]/5 active:bg-[#5A5A40]/10"
                          >
                            <span className="font-medium text-[#2A2A20] text-sm sm:text-base pr-4">
                              {option.label}
                            </span>
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-xl bg-[#F7F6F2] font-mono text-xs font-bold text-[#6B6B5B] group-hover:bg-[#5A5A40] group-hover:text-white">
                              {String.fromCharCode(65 + idx)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Wizard Navigation */}
                    <div className="mt-8 flex items-center justify-between border-t border-[#E6E4DD] pt-4">
                      <button
                        onClick={handleBackQuestion}
                        disabled={currentQuestionIndex === 0}
                        className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                          currentQuestionIndex === 0
                            ? "text-[#9A9A8A] cursor-not-allowed"
                            : "text-[#6B6B5B] hover:text-[#2A2A20]"
                        }`}
                      >
                        <ArrowLeft size={16} /> Vorige vraag
                      </button>
                      
                      <button
                        onClick={handleRestartCheck}
                        className="text-sm font-semibold text-[#6B6B5B] hover:text-[#2A2A20]"
                      >
                        Stop Check
                      </button>
                    </div>
                  </div>
                )}

                {/* ANIMATED RULES ENGINE LOADER */}
                {checking && (
                  <div className="py-12 text-center">
                    <div className="relative mx-auto h-16 w-16">
                      <div className="absolute inset-0 animate-ping rounded-full bg-[#5A5A40]/20"></div>
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5A5A40]/10 text-[#5A5A40]">
                        <Clock className="animate-spin" size={32} />
                      </div>
                    </div>
                    
                    <h4 className="mt-6 font-serif text-lg font-bold text-[#2A2A20]">
                      DSO-Regels Beoordelen...
                    </h4>
                    <p className="mt-1 text-sm text-[#6B6B5B]">
                      Onze systemen analyseren de plannen tegen de Omgevingswet database.
                    </p>

                    {/* Checklists simulation */}
                    <div className="mx-auto mt-8 max-w-sm text-left border border-[#E6E4DD] rounded-2xl p-5 bg-[#F5F5F0] space-y-3">
                      <div className="flex items-center gap-3 text-sm">
                        <Check className={`h-4 w-4 ${checkingStage !== "geocoding" ? "text-[#5A7A5A]" : "text-[#9A9A8A] animate-pulse"}`} />
                        <span className={checkingStage !== "geocoding" ? "font-semibold text-[#2A2A20]" : "text-[#6B6B5B]"}>
                          Locatiecoördinaten en Bbl-zone verifiëren
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Check className={`h-4 w-4 ${checkingStage === "rules_engine" || checkingStage === "done" ? "text-[#5A7A5A]" : "text-[#9A9A8A] animate-pulse"}`} />
                        <span className={checkingStage === "rules_engine" || checkingStage === "done" ? "font-semibold text-[#2A2A20]" : "text-[#6B6B5B]"}>
                          Koppeling met DSO API Productie-regels
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Check className={`h-4 w-4 ${checkingStage === "done" ? "text-[#5A7A5A]" : "text-[#9A9A8A] animate-pulse"}`} />
                        <span className={checkingStage === "done" ? "font-semibold text-[#2A2A20]" : "text-[#6B6B5B]"}>
                          Gemini Omgevingswet expert assessment genereren
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* VERGUNNINGCHECK REPORT RESULTS */}
                {result && !checking && (
                  <div>
                    <div className="border-b border-[#E6E4DD] pb-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#9A9A8A] uppercase bg-[#2A2A20] px-2.5 py-1 rounded">
                          OFFICIELE INDICATIE RAPPORTAGE
                        </span>
                        <h4 className="font-serif text-xl font-bold text-[#2A2A20] mt-1.5">
                          Resultaat voor: {selectedActivity.label}
                        </h4>
                      </div>
                      <button
                        onClick={handleRestartCheck}
                        className="rounded-xl border border-[#E6E4DD] px-3 py-1 font-serif text-xs font-bold text-[#6B6B5B] transition-colors hover:bg-[#F7F6F2]"
                      >
                        Start Nieuwe Check
                      </button>
                    </div>

                    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                      
                      {/* Left: Result Text and Actions */}
                      <div className="lg:col-span-8">
                        
                        {/* Result Title & badge */}
                        <div className="flex items-center gap-3 mb-4">
                          <span className={`inline-flex rounded-xl px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
                            result.status === "vrij"
                              ? "bg-[#E6E5D8] text-[#5A7A5A]"
                              : result.status === "plichtig"
                              ? "bg-[#F5EBE6] text-[#8A5A40]"
                              : "bg-amber-100 text-[#4A4A30]"
                          }`}>
                            {result.status === "vrij" ? "Vergunningvrij" : result.status === "plichtig" ? "Vergunning Verplicht" : "Lokaal checken"}
                          </span>
                        </div>

                        <h5 className="font-serif text-2xl font-bold text-[#2A2A20]">
                          {result.title}
                        </h5>
                        <p className="mt-3 text-sm text-[#6B6B5B] leading-relaxed">
                          {result.reason}
                        </p>

                        {/* Aandachtspunten Checklist */}
                        <div className="mt-6">
                          <h6 className="font-serif font-bold text-[#2A2A20] text-sm uppercase tracking-wide">
                            Belangrijke Aandachtspunten:
                          </h6>
                          <ul className="mt-3 space-y-2">
                            {result.aandachtspunten.map((punt, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm text-[#6B6B5B]">
                                <Check className="h-5 w-5 text-[#5A7A5A] shrink-0 mt-0.5" />
                                <span>{punt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Vervolgstappen */}
                        <div className="mt-6">
                          <h6 className="font-serif font-bold text-[#2A2A20] text-sm uppercase tracking-wide">
                            Geadviseerde Vervolgstappen:
                          </h6>
                          <ol className="mt-3 space-y-2">
                            {result.vervolgstappen.map((stap, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm text-[#6B6B5B]">
                                <span className="font-mono text-xs font-bold text-[#5A5A40] shrink-0 mt-0.5 bg-[#5A5A40]/10 px-1.5 py-0.5 rounded">
                                  0{i + 1}
                                </span>
                                <span>{stap}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Leges Indicatie */}
                        <div className="mt-6 rounded-xl bg-[#F5F5F0] p-4 border border-[#E6E4DD]">
                          <h6 className="font-serif font-bold text-[#2A2A20] text-sm flex items-center gap-1.5">
                            <Info size={16} className="text-[#5A5A40]" />
                            Leges &amp; Begeleidingskosten:
                          </h6>
                          <p className="mt-1 text-sm text-[#6B6B5B] leading-relaxed">
                            {result.kostenIndicatie}
                          </p>
                        </div>

                      </div>

                      {/* Right: Graphic Stamp stamp of result */}
                      <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 bg-[#F5F5F0] rounded-[32px] border border-dashed border-[#E6E4DD] relative">
                        
                        {/* Stamp graphic drawing */}
                        <div className={`h-36 w-36 rounded-full border-4 border-dashed flex flex-col items-center justify-center text-center p-4 select-none transform rotate-[-6deg] ${
                          result.status === "vrij"
                            ? "border-[#5A7A5A] text-[#5A7A5A]"
                            : result.status === "plichtig"
                            ? "border-[#8A5A40] text-[#8A5A40]"
                            : "border-[#5A5A40] text-[#5A5A40]"
                        }`}>
                          <span className="font-serif font-black text-xs uppercase tracking-widest">
                            OMGEVINGSWET
                          </span>
                          <span className="font-serif font-bold text-[18px] uppercase leading-none my-1">
                            {result.status === "vrij" ? "VRIJ" : result.status === "plichtig" ? "VERPLICHT" : "CHECK OPA"}
                          </span>
                          <span className="font-mono text-[9px]">
                            {selectedAddress ? selectedAddress.postcode : "NEDERLAND"}
                          </span>
                        </div>

                        <div className="mt-6 text-center">
                          <p className="font-serif font-bold text-[15px] text-[#2A2A20]">Zekerheid gewenst?</p>
                          <p className="text-xs text-[#6B6B5B] mt-1 leading-normal">
                            Onze experts controleren je plannen grondig tegen het lokale gemeentelijke omgevingsplan.
                          </p>
                          <a
                            href="#intake-contact"
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5A5A40] px-4 py-2 font-serif text-xs font-bold text-[#2A2A20] transition-transform duration-100 hover:bg-[#4A4A30] hover:text-white active:scale-95"
                          >
                            Hulp &amp; Aanvragen <ArrowRight size={14} />
                          </a>
                        </div>

                      </div>

                    </div>

                    {/* Pre-filled Service Intake form hook directly under report */}
                    <div id="intake-contact" className="mt-12 border-t-2 border-dashed border-[#E6E4DD] pt-10">
                      <div className="bg-[#2A2A20] text-white p-6 rounded-2xl border border-[#E6E4DD] shadow-lg">
                        <div className="max-w-xl">
                          <h5 className="font-serif text-xl font-bold text-[#5A5A40]">
                            Vrijblijvende hulp of direct aanvragen?
                          </h5>
                          <p className="text-sm text-[#9A9A8A] mt-2">
                            Laat je contactgegevens achter. Een van onze Omgevingswet adviseurs neemt binnen 24 uur contact op om de mogelijkheden te bespreken of de vergunningaanvraag voor je op te starten.
                          </p>
                        </div>

                        {leadSuccess ? (
                          <div className="mt-6 rounded-xl bg-[#5A7A5A]/20 border border-[#5A7A5A]/40 p-4 text-center">
                            <Check className="mx-auto h-8 w-8 text-[#5A7A5A] mb-2" />
                            <p className="font-bold text-white">Je aanvraag is succesvol verzonden!</p>
                            <p className="text-sm text-[#9A9A8A] mt-1">We bellen of mailen je uiterlijk de eerstvolgende werkdag.</p>
                          </div>
                        ) : (
                          <form onSubmit={handleLeadSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                              <label className="block text-xs font-bold uppercase text-[#9A9A8A]">Naam</label>
                              <input
                                type="text"
                                required
                                value={leadName}
                                onChange={(e) => setLeadName(e.target.value)}
                                placeholder="Voor- en achternaam"
                                className="w-full rounded-xl bg-white/10 border border-[#E6E4DD] px-3 py-2 text-sm text-white placeholder-white/40 focus:border-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-bold uppercase text-[#9A9A8A]">E-mailadres</label>
                              <input
                                type="email"
                                required
                                value={leadEmail}
                                onChange={(e) => setLeadEmail(e.target.value)}
                                placeholder="naam@voorbeeld.nl"
                                className="w-full rounded-xl bg-white/10 border border-[#E6E4DD] px-3 py-2 text-sm text-white placeholder-white/40 focus:border-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-bold uppercase text-[#9A9A8A]">Telefoonnummer</label>
                              <input
                                type="tel"
                                required
                                value={leadPhone}
                                onChange={(e) => setLeadPhone(e.target.value)}
                                placeholder="06 - 12345678"
                                className="w-full rounded-xl bg-white/10 border border-[#E6E4DD] px-3 py-2 text-sm text-white placeholder-white/40 focus:border-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-xs font-bold uppercase text-[#9A9A8A]">Gekozen Begeleiding</label>
                              <select
                                value={leadService}
                                onChange={(e) => setLeadService(e.target.value)}
                                className="w-full rounded-xl bg-[#2A2A20] border border-[#E6E4DD] px-3 py-2 text-sm text-white focus:border-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
                              >
                                <option>Quickscan (€49)</option>
                                <option>Volledig verzorgd (€349)</option>
                                <option>Vrijblijvend adviesgesprek</option>
                              </select>
                            </div>
                            <div className="sm:col-span-2 space-y-1">
                              <label className="block text-xs font-bold uppercase text-[#9A9A8A]">Korte omschrijving plannen</label>
                              <textarea
                                value={leadMessage}
                                onChange={(e) => setLeadMessage(e.target.value)}
                                placeholder="Typ hier eventuele aanvullende details, maten of twijfels..."
                                rows={3}
                                className="w-full rounded-xl bg-white/10 border border-[#E6E4DD] px-3 py-2 text-sm text-white placeholder-white/40 focus:border-[#5A5A40] focus:outline-none focus:ring-1 focus:ring-[#5A5A40]"
                              />
                            </div>
                            <div className="sm:col-span-2 mt-2">
                              <button
                                type="submit"
                                disabled={leadSubmitting}
                                className="w-full rounded-xl bg-[#5A5A40] py-3 text-sm font-bold text-[#2A2A20] shadow transition-transform duration-100 hover:bg-[#4A4A30] hover:text-white active:scale-95 disabled:opacity-50"
                              >
                                {leadSubmitting ? "Verzenden..." : "Ondersteuning Aanvragen"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    </div>

                  </div>
                )}

                {/* ERROR PANEL */}
                {error && (
                  <div className="rounded-xl bg-[#F5EBE6] border border-[#8A5A40]/30 p-4 text-center">
                    <AlertTriangle className="mx-auto h-8 w-8 text-[#8A5A40] mb-2" />
                    <p className="font-bold text-[#8A5A40]">Er is een fout opgetreden</p>
                    <p className="text-sm text-[#6B6B5B] mt-1">{error}</p>
                    <button
                      onClick={handleRestartCheck}
                      className="mt-4 rounded-xl bg-[#2A2A20] px-4 py-2 font-serif text-xs font-bold text-white transition-colors hover:bg-[#4A4A30]"
                    >
                      Probeer het opnieuw
                    </button>
                  </div>
                )}

              </div>
            )}

          </div>

        </div>
      </section>

      {/* HOW IT WORKS / EXPLANATION SECTION */}
      <section id="hoe-het-werkt" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            
            {/* Explainer Left */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#5A5A40]/10 px-3 py-1 font-mono text-xs font-semibold text-[#4A4A30] uppercase tracking-wider mb-4">
                Regelgeving in gewone taal
              </div>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-[#2A2A20] sm:text-4xl">
                De nieuwe Omgevingswet uitgelegd
              </h2>
              <p className="mt-4 text-[#6B6B5B] leading-relaxed">
                Op 1 januari 2024 is de Omgevingswet in werking getreden. Deze wet bundelt alle wetten voor de fysieke leefomgeving en vereenvoudigt de regels voor particulieren. Hieronder vallen een aantal belangrijke wijzigingen:
              </p>

              <div className="mt-8 space-y-6">
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5A5A40]/10 font-mono text-sm font-bold text-[#4A4A30]">
                    01
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-[#2A2A20]">Technisch versus Ruimtelijk</h4>
                    <p className="mt-1 text-sm text-[#6B6B5B] leading-relaxed">
                      Een bouwproject wordt nu opgedeeld in een technische toets (voldoet het bouwwerk aan de veiligheidseisen uit het Bbl?) en een ruimtelijke toets (past het binnen het gemeentelijke omgevingsplan?). Je kunt voor het ene deel vergunningvrij zijn, en voor het andere plichtig.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5A5A40]/10 font-mono text-sm font-bold text-[#4A4A30]">
                    02
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-[#2A2A20]">Het Achtererfgebied</h4>
                    <p className="mt-1 text-sm text-[#6B6B5B] leading-relaxed">
                      De meeste vergunningvrije bouwmogelijkheden gelden alleen op het achtererfgebied. Dit is de grond achter de voorgevel van het hoofdgebouw die niet naar de openbare weg of openbaar groen is gekeerd.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5A5A40]/10 font-mono text-sm font-bold text-[#4A4A30]">
                    03
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-[#2A2A20]">De "Bruidsschat" regels</h4>
                    <p className="mt-1 text-sm text-[#6B6B5B] leading-relaxed">
                      Rijkstaken die zijn overgedragen aan gemeenten zijn tijdelijk ondergebracht in de zogenaamde bruidsschat van het omgevingsplan. Gemeenten zetten deze regels geleidelijk om naar definitieve lokale regels, waardoor gemeentelijke verschillen groter worden.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Explainer Right: Glossary Terms */}
            <div className="lg:col-span-5 rounded-[32px] border border-[#E6E4DD] bg-[#F5F5F0] p-6 sm:p-8">
              <h3 className="font-serif text-lg font-bold text-[#2A2A20] border-b border-[#E6E4DD] pb-3 mb-4">
                Belangrijke begrippen
              </h3>
              
              <div className="space-y-4">
                <div>
                  <strong className="block text-sm font-bold text-[#2A2A20]">Bbl (Besluit bouwwerken leefomgeving)</strong>
                  <span className="text-xs text-[#6B6B5B] leading-relaxed mt-0.5 block">
                    De landelijke technische voorschriften voor veiligheid, gezondheid, bruikbaarheid en energiezuinigheid van bouwwerken.
                  </span>
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#2A2A20]">Omgevingsplan</strong>
                  <span className="text-xs text-[#6B6B5B] leading-relaxed mt-0.5 block">
                    Het gemeentelijk plan waarin alle lokale regels voor de fysieke leefomgeving (zoals bestemming, geluid, bomen) zijn vastgelegd.
                  </span>
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#2A2A20]">BOPA (Buitenplanse omgevingsplanactiviteit)</strong>
                  <span className="text-xs text-[#6B6B5B] leading-relaxed mt-0.5 block">
                    De procedure die nodig is wanneer je bouwplan afwijkt van het lokale omgevingsplan, maar de gemeente er toch aan wil meewerken.
                  </span>
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#2A2A20]">Meldingsplicht</strong>
                  <span className="text-xs text-[#6B6B5B] leading-relaxed mt-0.5 block">
                    Voor sommige plannen heb je geen vergunning nodig, maar moet je de start van de bouw wel minimaal 4 weken van tevoren melden bij het loket.
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SUPPORT & SERVICE PRODUCTS SECTION */}
      <section id="onze-diensten" className="py-20 bg-[#2A2A20] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#5A5A40]/10 px-3 py-1 font-mono text-xs font-semibold text-[#5A5A40] uppercase tracking-wider mb-4">
              Onze Dienstverlening
            </div>
            <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              Check geeft duidelijkheid. Wij regelen de rest.
            </h2>
            <p className="mt-4 text-[#9A9A8A]">
              Blijkt uit de vergunningscheck dat je een vergunning nodig hebt, of wil je 100% zekerheid? Wij verzorgen het volledige traject.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            
            {/* Card 1 */}
            <div className="rounded-[32px] bg-white p-6 text-[#2A2A20] shadow-md flex flex-col justify-between border border-[#E6E4DD]">
              <div>
                <span className="font-mono text-xs font-bold text-[#4A4A30] uppercase tracking-wider">
                  QUICKSCAN OMGEVINGSPLAN
                </span>
                <h3 className="font-serif text-2xl font-bold mt-2">
                  Persoonlijke Quickscan
                </h3>
                <p className="mt-4 text-sm text-[#6B6B5B] leading-relaxed">
                  Een specialist duikt in het lokale omgevingsplan van jouw gemeente en verifieert of je dakkapel, schuur of aanbouw vergunningvrij is.
                </p>
                <ul className="mt-6 space-y-2 text-xs text-[#6B6B5B]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Schriftelijk adviesrapport binnen 48 uur
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Controle op monumentale zones &amp; welstand
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> 100% gegarandeerde juridische basis
                  </li>
                </ul>
              </div>
              <div className="mt-8 border-t border-[#E6E4DD] pt-4">
                <span className="block font-mono text-xl font-bold text-[#2A2A20]">
                  € 49,- <span className="text-xs font-normal text-[#6B6B5B]">incl. BTW</span>
                </span>
                <a
                  href="#checker-tool"
                  onClick={() => setLeadService("Quickscan (€49)")}
                  className="mt-4 block text-center rounded-xl border border-[#2A2A20] py-2 text-sm font-semibold text-[#2A2A20] transition-colors hover:bg-[#2A2A20] hover:text-white"
                >
                  Quickscan Aanvragen
                </a>
              </div>
            </div>

            {/* Card 2: Highlighted */}
            <div className="relative rounded-[32px] bg-white p-6 text-[#2A2A20] shadow-xl flex flex-col justify-between border-2 border-[#5A5A40]">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-xl bg-[#5A5A40] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#2A2A20]">
                Meest Gekozen
              </div>
              <div>
                <span className="font-mono text-xs font-bold text-[#4A4A30] uppercase tracking-wider">
                  COMPLETE VERGUNNINGAANVRAAG
                </span>
                <h3 className="font-serif text-2xl font-bold mt-2">
                  Volledig Ontzorgd
                </h3>
                <p className="mt-4 text-sm text-[#6B6B5B] leading-relaxed">
                  Wij stellen het volledige vergunningsdossier samen, maken de benodigde bouwtekeningen, dienen de aanvraag in en communiceren met de gemeente.
                </p>
                <ul className="mt-6 space-y-2 text-xs text-[#6B6B5B]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Professionele bouwtekeningen &amp; plattegronden
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Indienen via het Omgevingsloket (DSO)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Beantwoorden van gemeentelijke vragen
                  </li>
                </ul>
              </div>
              <div className="mt-8 border-t border-[#E6E4DD] pt-4">
                <span className="block font-mono text-xl font-bold text-[#2A2A20]">
                  € 349,- <span className="text-xs font-normal text-[#6B6B5B]">incl. BTW</span>
                </span>
                <a
                  href="#checker-tool"
                  onClick={() => setLeadService("Volledig verzorgd (€349)")}
                  className="mt-4 block text-center rounded-xl bg-[#5A5A40] py-2 text-sm font-semibold text-[#2A2A20] shadow transition-transform duration-100 hover:bg-[#4A4A30] hover:text-white active:scale-95"
                >
                  Volledige Aanvraag Starten
                </a>
              </div>
            </div>

            {/* Card 3 */}
            <div className="rounded-[32px] bg-white p-6 text-[#2A2A20] shadow-md flex flex-col justify-between border border-[#E6E4DD]">
              <div>
                <span className="font-mono text-xs font-bold text-[#4A4A30] uppercase tracking-wider">
                  BEZWAAR &amp; ADVIES
                </span>
                <h3 className="font-serif text-2xl font-bold mt-2">
                  Bezwaarschrift &amp; Conflict
                </h3>
                <p className="mt-4 text-sm text-[#6B6B5B] leading-relaxed">
                  Heeft de gemeente je aanvraag geweigerd, of maken buren bezwaar tegen je plannen? Onze juristen ondersteunen je bij het bezwaar- of beroepstraject.
                </p>
                <ul className="mt-6 space-y-2 text-xs text-[#6B6B5B]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Juridische analyse van de weigeringsgronden
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Opstellen &amp; indienen bezwaarschrift
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5A7A5A]" /> Begeleiding tijdens hoorzittingen
                  </li>
                </ul>
              </div>
              <div className="mt-8 border-t border-[#E6E4DD] pt-4">
                <span className="block font-mono text-xl font-bold text-[#2A2A20]">
                  Op Offertebasis
                </span>
                <a
                  href="#checker-tool"
                  onClick={() => setLeadService("Vrijblijvend adviesgesprek")}
                  className="mt-4 block text-center rounded-xl border border-[#2A2A20] py-2 text-sm font-semibold text-[#2A2A20] transition-colors hover:bg-[#2A2A20] hover:text-white"
                >
                  Gratis Adviesgesprek
                </a>
              </div>
            </div>

          </div>

          {/* Guarantee stamp bar */}
          <div className="mt-12 rounded-2xl border border-[#E6E4DD] bg-white/5 p-6 text-center">
            <p className="font-serif text-sm font-semibold flex items-center justify-center gap-2 flex-wrap text-[#9A9A8A]">
              <ShieldCheck className="text-[#5A5A40]" /> Geen vergunning verleend? Bij ons geldt: <strong>No Cure, No Pay</strong> op onze aanvraagdiensten.
            </p>
          </div>

        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-20 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#2A2A20] sm:text-4xl">
              Veelgestelde vragen over de check
            </h2>
            <p className="mt-3 text-sm text-[#6B6B5B]">
              Kom meer te weten over vergunningsvrij bouwen onder de Omgevingswet.
            </p>
          </div>

          <div className="space-y-4">
            
            <details className="group rounded-2xl border border-[#E6E4DD] p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-1.5 text-[#2A2A20]">
                <h4 className="font-serif font-bold text-base sm:text-lg">
                  Is de uitkomst van deze check 100% juridisch bindend?
                </h4>
                <span className="shrink-0 rounded-full bg-[#5A5A40]/10 p-1.5 text-[#5A5A40] transition group-open:rotate-180">
                  <ChevronRight size={18} />
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-[#6B6B5B]">
                Nee, deze check biedt een uiterst betrouwbare indicatie op basis van de landelijke basisregels en de input die je hebt opgegeven. Omdat gemeenten lokale uitzonderingen kunnen opnemen in hun omgevingsplan, kan de exacte regelgeving ter plaatse afwijken. Voor 100% zekerheid raden we je aan om onze <strong>Quickscan</strong> aan te vragen.
              </p>
            </details>

            <details className="group rounded-2xl border border-[#E6E4DD] p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-1.5 text-[#2A2A20]">
                <h4 className="font-serif font-bold text-base sm:text-lg">
                  Wat gebeurt er als ik vergunningsvrij bouw, maar de regels overtreed?
                </h4>
                <span className="shrink-0 rounded-full bg-[#5A5A40]/10 p-1.5 text-[#5A5A40] transition group-open:rotate-180">
                  <ChevronRight size={18} />
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-[#6B6B5B]">
                Zelfs als je vergunningsvrij mag bouwen, moet je bouwwerk altijd voldoen aan de technische eisen van het Besluit bouwwerken leefomgeving (Bbl) en het burenrecht uit het Burgerlijk Wetboek. Wanneer je bouwt in strijd met deze regelgeving, kan de gemeente handhavend optreden en eisen dat het bouwwerk wordt aangepast of afgebroken.
              </p>
            </details>

            <details className="group rounded-2xl border border-[#E6E4DD] p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-1.5 text-[#2A2A20]">
                <h4 className="font-serif font-bold text-base sm:text-lg">
                  Wat zijn gemeentelijke "leges" en hoe hoog zijn deze?
                </h4>
                <span className="shrink-0 rounded-full bg-[#5A5A40]/10 p-1.5 text-[#5A5A40] transition group-open:rotate-180">
                  <ChevronRight size={18} />
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-[#6B6B5B]">
                Leges zijn de administratiekosten die de gemeente in rekening brengt voor het in behandeling nemen van een omgevingsvergunningaanvraag. Deze kosten verschillen per gemeente en zijn vaak een percentage van de geschatte bouwkosten (vaak tussen de 2% en 4%, met een minimumtarief van circa € 150 tot € 300).
              </p>
            </details>

            <details className="group rounded-2xl border border-[#E6E4DD] p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-1.5 text-[#2A2A20]">
                <h4 className="font-serif font-bold text-base sm:text-lg">
                  Mijn woning is een monument, mag ik dan helemaal niets vergunningvrij bouwen?
                </h4>
                <span className="shrink-0 rounded-full bg-[#5A5A40]/10 p-1.5 text-[#5A5A40] transition group-open:rotate-180">
                  <ChevronRight size={18} />
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-[#6B6B5B]">
                Bij rijksmonumenten, provinciale of gemeentelijke monumenten vervallen bijna alle standaard vrijstellingen voor vergunningsvrij bouwen. Vrijwel elke wijziging aan de binnen- of buitenkant van het monument is vergunningplichtig om de historische en architectonische waarde te beschermen.
              </p>
            </details>

          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E6E4DD] bg-[#F7F6F2] py-12 text-[#6B6B5B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            
            <div className="md:col-span-6">
              <span className="font-serif text-xl font-bold text-[#2A2A20]">
                omgevingswetcheck<span className="text-[#5A5A40]">.nl</span>
              </span>
              <p className="mt-4 max-w-md text-xs leading-relaxed">
                omgevingswetcheck.nl helpt particulieren om de complexe regelgeving van de nieuwe Nederlandse Omgevingswet te vertalen naar begrijpelijke antwoorden. Aan de resultaten van de online check kunnen geen formele rechten worden ontleend. Raadpleeg bij twijfel altijd het officiële Omgevingsloket.
              </p>
            </div>

            <div className="md:col-span-3">
              <h5 className="font-serif font-bold text-sm uppercase text-[#2A2A20]">
                Diensten &amp; Tarieven
              </h5>
              <ul className="mt-4 space-y-2 text-xs">
                <li><a href="#onze-diensten" className="hover:underline">Quickscan Omgevingsplan (€49)</a></li>
                <li><a href="#onze-diensten" className="hover:underline">Vergunningaanvraag (€349)</a></li>
                <li><a href="#onze-diensten" className="hover:underline">Bezwaarschrift Advies</a></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h5 className="font-serif font-bold text-sm uppercase text-[#2A2A20]">
                Over de Wet
              </h5>
              <ul className="mt-4 space-y-2 text-xs">
                <li><a href="#hoe-het-werkt" className="hover:underline">Nieuwe Omgevingswet 2024</a></li>
                <li><a href="https://omgevingsloket.nl" target="_blank" rel="noopener noreferrer" className="hover:underline">Officieel Omgevingsloket</a></li>
                <li><a href="#faq" className="hover:underline">Veelgestelde Vragen</a></li>
              </ul>
            </div>

          </div>

          <div className="mt-12 border-t border-[#E6E4DD] pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px]">
            <span>&copy; {new Date().getFullYear()} omgevingswetcheck.nl. Alle rechten voorbehouden.</span>
            <div className="flex gap-4">
              <span className="flex items-center gap-1"><Lock size={12} className="text-[#5A7A5A]" /> SSL-beveiligde verbinding</span>
              <span>Geen overheidsorgaan</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
