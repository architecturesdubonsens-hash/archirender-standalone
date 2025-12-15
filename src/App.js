import React, { useState, useEffect, useRef } from 'react';
import { Camera, Sun, Moon, Cloud, TreeDeciduous, Users, Car, Wand2, Upload, Download, RefreshCw, Sliders, AlertCircle, X, Check, Sunrise, Sunset, CloudRain, CloudFog, Snowflake, Flower, Leaf, ShieldCheck, Palette, CloudLightning, Droplets, Lightbulb, Bird, Key, History, Eye, Code, SplitSquareHorizontal, MapPin, MousePointer2, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Circle, ArrowDownLeft, ArrowDownRight, ScanLine, RotateCcw, ImagePlus, Eraser, Maximize, Sparkles, Lock, Cpu } from 'lucide-react';

// --- CONFIGURATION DES MODELES ---
const MODELS = {
  flash: { id: 'gemini-2.5-flash-image-preview', name: '⚡ Flash (Rapide)' },
  pro: { id: 'gemini-3-pro-image-preview-11-2025', name: '💎 Pro (Haute Qualité)' }
};

const ArchiRenderStandalone = () => {
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [demoMode, setDemoMode] = useState(false); 
  const [selectedModel, setSelectedModel] = useState(MODELS.flash.id); // État pour le choix du modèle
  
  const [baseImage, setBaseImage] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [upscaling, setUpscaling] = useState(false);
  const [error, setError] = useState(null);

  // Historique et UX
  const [history, setHistory] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const imageContainerRef = useRef(null);
  const [showDebugPrompt, setShowDebugPrompt] = useState(false);

  // Configuration de l'utilisateur
  const [projectGoal, setProjectGoal] = useState("residential");
  const [prompt, setPrompt] = useState("");
  const [finalPromptDebug, setFinalPromptDebug] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("low quality, blurry, distorted perspective, bad architecture, cartoon, sketch, watermark, text, signature, oversaturated, ugly, deformed, amateur, altered geometry, changed structure, modified building shape, wrong material, changed texture");
  
  // Paramètres avancés
  const [renderMode, setRenderMode] = useState('strict'); 
  const [lightDirection, setLightDirection] = useState('none'); 
  
  // ZONES DE SELECTION
  const [editZones, setEditZones] = useState([]); 
  const [isDrawingZone, setIsDrawingZone] = useState(false);
  const [currentSelection, setCurrentSelection] = useState(null); 

  // États visuels
  const [selectedTime, setSelectedTime] = useState('noon');
  const [selectedWeather, setSelectedWeather] = useState('clear');
  const [selectedSeason, setSelectedSeason] = useState('summer');
  const [selectedElements, setSelectedElements] = useState([]);

  // --- DATA (Icones & Textes) ---
  const times = [
    { id: 'morning', name: 'Matin', icon: <Sunrise className="w-4 h-4" />, prompt: "early morning light, soft long shadows, fresh atmosphere" },
    { id: 'noon', name: 'Zénith', icon: <Sun className="w-4 h-4" />, prompt: "high noon, bright daylight, sharp hard shadows, high contrast" },
    { id: 'golden', name: 'Golden Hour', icon: <Sunset className="w-4 h-4 text-orange-400" />, prompt: "golden hour, sunset, warm orange light, dramatic long shadows" },
    { id: 'twilight', name: 'Crépuscule', icon: <Moon className="w-4 h-4 text-purple-400" />, prompt: "twilight, magenta and purple sky, fading light, dramatic silhouette" },
    { id: 'night', name: 'Nuit / Blue', icon: <Moon className="w-4 h-4" />, prompt: "night time, blue hour, twilight, deep blue sky, warm glowing interior lights" },
  ];

  const weathers = [
    { id: 'clear', name: 'Clair', icon: <Sun className="w-4 h-4" />, prompt: "clear blue sky, no clouds, crisp visibility" },
    { id: 'cloudy', name: 'Nuageux', icon: <Cloud className="w-4 h-4" />, prompt: "overcast sky, diffuse soft lighting, white clouds" },
    { id: 'rain', name: 'Pluie', icon: <CloudRain className="w-4 h-4" />, prompt: "rainy weather, wet surfaces, reflections on ground, dramatic stormy sky" },
    { id: 'storm', name: 'Orage', icon: <CloudLightning className="w-4 h-4" />, prompt: "stormy weather, dark heavy clouds, dramatic contrast, ominous atmosphere" },
    { id: 'fog', name: 'Brume', icon: <CloudFog className="w-4 h-4" />, prompt: "foggy atmosphere, mist, depth haze, ethereal mood" },
    { id: 'snow_heavy', name: 'Neige', icon: <Snowflake className="w-4 h-4" />, prompt: "heavy snowing, snowflakes in air, white covered ground" },
  ];

  const seasons = [
    { id: 'spring', name: 'Printemps', icon: <Flower className="w-4 h-4" />, prompt: "spring season, fresh green vegetation, blooming flowers" },
    { id: 'summer', name: 'Été', icon: <Sun className="w-4 h-4" />, prompt: "summer season, lush full green trees, vibrant colors" },
    { id: 'autumn', name: 'Automne', icon: <Leaf className="w-4 h-4 text-orange-500" />, prompt: "autumn season, fall colors, orange and red leaves" },
    { id: 'winter', name: 'Hiver', icon: <Snowflake className="w-4 h-4" />, prompt: "winter season, snow on ground, frost, bare trees" },
  ];

  const elements = [
    { id: 'vegetation', name: 'Végét. 1er plan', icon: <TreeDeciduous className="w-4 h-4" />, prompt: "blurred tree branches in foreground creating depth" },
    { id: 'people', name: 'Vie & Piétons', icon: <Users className="w-4 h-4" />, prompt: "people walking, active public space, realistic scale figures" },
    { id: 'cars', name: 'Trafic / Feux', icon: <Car className="w-4 h-4" />, prompt: "cars passing by, long exposure car light trails, urban motion" },
    { id: 'wet_ground', name: 'Sol Mouillé', icon: <Droplets className="w-4 h-4" />, prompt: "wet pavement, puddles, reflections of building on the ground" },
    { id: 'interior_lights', name: 'Lumières Int.', icon: <Lightbulb className="w-4 h-4" />, prompt: "warm interior lights turned on, glowing windows" },
    { id: 'birds', name: 'Oiseaux', icon: <Bird className="w-4 h-4" />, prompt: "flock of birds in the sky, seagulls" },
  ];

  const projectTypes = [
    { id: 'residential', label: 'Résidentiel / Villa', base: "modern residential villa, concrete and wood materials" },
    { id: 'office', label: 'Bureaux / Tour', base: "glass facade office building, corporate atmosphere" },
    { id: 'cultural', label: 'Culturel / Musée', base: "iconic cultural building, museum architecture, monumental scale" },
    { id: 'interior', label: 'Intérieur', base: "interior design, photorealistic, high end furniture" },
  ];

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        setBaseImage(base64);
        setGeneratedImage(null);
        setShowComparison(false);
        setEditZones([]); 
      } catch (err) {
        setError("Erreur lors du chargement de l'image");
      }
    }
  };

  // --- LOGIQUE PROMPT ---
  const constructPrompt = (manualOverride = false) => {
    if (manualOverride) return prompt;
    const typePrompt = projectTypes.find(t => t.id === projectGoal)?.base || "";
    const timePrompt = times.find(t => t.id === selectedTime)?.prompt || "";
    const weatherPrompt = weathers.find(w => w.id === selectedWeather)?.prompt || "";
    const seasonPrompt = seasons.find(s => s.id === selectedSeason)?.prompt || "";
    const elementsPrompt = selectedElements.map(id => elements.find(e => e.id === id)?.prompt).join(", ");
    
    let lightPrompt = "";
    if (lightDirection === 'left') lightPrompt = "Lighting coming from the left side, hard shadows cast to the right.";
    if (lightDirection === 'right') lightPrompt = "Lighting coming from the right side, hard shadows cast to the left.";
    if (lightDirection === 'front') lightPrompt = "Frontal lighting from camera angle, flat illumination, minimal shadows.";
    if (lightDirection === 'back') lightPrompt = "Backlit, sun behind the building, strong silhouette effect, rim lighting.";
    if (lightDirection === 'front_left') lightPrompt = "Lighting coming from the front-left (45 degrees), volumetric shadows cast to the back-right.";
    if (lightDirection === 'front_right') lightPrompt = "Lighting coming from the front-right (45 degrees), volumetric shadows cast to the back-left.";

    return `Architectural render of ${typePrompt}. ${seasonPrompt}, ${timePrompt}, ${weatherPrompt}. ${lightPrompt} ${elementsPrompt ? `Featuring: ${elementsPrompt}.` : ""} Highly detailed, 8k resolution, photorealistic.`;
  };

  useEffect(() => {
    setPrompt(constructPrompt());
  }, [selectedTime, selectedWeather, selectedSeason, selectedElements, projectGoal, lightDirection]);

  const toggleElement = (id) => {
    setSelectedElements(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // --- ZONES (Souris) ---
  const handleMouseDown = (e) => {
      if (!isDrawingZone || !imageContainerRef.current) return;
      e.preventDefault();
      const rect = imageContainerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCurrentSelection({ startX: x, startY: y, currentX: x, currentY: y });
  };

  const handleMouseMove = (e) => {
      if (!imageContainerRef.current) return;
      const rect = imageContainerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));

      if (isSliderInteractive) setSliderPosition((x / rect.width) * 100);
      if (isDrawingZone && currentSelection) setCurrentSelection(prev => ({ ...prev, currentX: x, currentY: y }));
  };

  const handleMouseUp = () => {
      if (!isDrawingZone || !currentSelection || !imageContainerRef.current) return;
      const rect = imageContainerRef.current.getBoundingClientRect();
      const x1 = Math.min(currentSelection.startX, currentSelection.currentX);
      const y1 = Math.min(currentSelection.startY, currentSelection.currentY);
      const w = Math.abs(currentSelection.currentX - currentSelection.startX);
      const h = Math.abs(currentSelection.currentY - currentSelection.startY);

      if (w > 10 && h > 10) {
          const newZone = {
              id: Date.now(),
              x: (x1 / rect.width) * 100, y: (y1 / rect.height) * 100,
              w: (w / rect.width) * 100, h: (h / rect.height) * 100,
              text: ""
          };
          setEditZones([...editZones, newZone]);
      }
      setCurrentSelection(null);
      setIsDrawingZone(false); 
  };

  const updateZoneText = (id, text) => {
    setEditZones(prev => prev.map(z => z.id === id ? { ...z, text } : z));
  };

  const removeZone = (id) => {
    setEditZones(prev => prev.filter(z => z.id !== id));
  };

  // --- UPSCALING (Canvas Simulation) ---
  const handleUpscale = async () => {
    if (!generatedImage) return;
    setUpscaling(true);
    try {
        const img = new Image();
        img.src = generatedImage;
        await new Promise(resolve => img.onload = resolve);
        const canvas = document.createElement('canvas');
        const scaleFactor = 2; 
        canvas.width = img.width * scaleFactor;
        canvas.height = img.height * scaleFactor;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        await new Promise(r => setTimeout(r, 2000));
        const hdImage = canvas.toDataURL('image/png', 1.0);
        const link = document.createElement('a');
        link.href = hdImage;
        link.download = `archi_render_HD_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (e) {
        console.error("Erreur Upscaling", e);
        setError("Erreur lors de l'export HD.");
    } finally {
        setUpscaling(false);
    }
  };

  // --- GENERATION (API GOOGLE DIRECTE) ---
  const handleGenerate = async () => {
    if (!apiKey && !demoMode) {
        setError("Veuillez entrer une clé API Gemini ou utiliser le mode Démo.");
        setShowApiKeyInput(true);
        return;
    }
    if (!baseImage) {
      setError("Veuillez charger une image.");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const sourceImage = generatedImage || baseImage;
      const cleanBase64 = sourceImage.split(',')[1];

      if (demoMode) {
          await new Promise(r => setTimeout(r, 2000)); 
          setGeneratedImage(sourceImage); 
          setShowComparison(true);
          setLoading(false);
          return;
      }

      let finalPrompt = "";

      if (editZones.length > 0) {
          finalPrompt += " CRITICAL: Analyze the entire image composition and scale first. ";
          const zoneInstructions = editZones.filter(z => z.text.trim() !== "")
            .map(z => {
                const centerH = z.x + z.w/2;
                const centerV = z.y + z.h/2;
                let locH = centerH < 33 ? "left" : centerH > 66 ? "right" : "center";
                let locV = centerV < 33 ? "top" : centerV > 66 ? "bottom" : "middle";
                return `AT REGION (${locV}-${locH}): "${z.text}"`;
            }).join(". ");
          if (zoneInstructions) finalPrompt += `APPLY LOCAL EDITS: ${zoneInstructions}. `;
      }

      finalPrompt += `CONTEXT: ${prompt}`;
      if (renderMode === 'strict') finalPrompt += " . GEOMETRY CONSTRAINT: Maintain EXACT building perspective.";
      
      setFinalPromptDebug(finalPrompt);

      // --- APPEL DIRECT GOOGLE (CLIENT-SIDE) AVEC MODELE DYNAMIQUE ---
      // Utilisation de `selectedModel` au lieu de la constante
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: finalPrompt },
              { inlineData: { mimeType: "image/png", data: cleanBase64 } }
            ]
          }],
          generationConfig: {}
        })
      });

      if (!response.ok) throw new Error(`Erreur API Google (${response.status}) - Vérifiez votre clé ou le modèle`);

      const data = await response.json();
      const generatedData = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
      
      if (generatedData) {
        const newImage = `data:image/png;base64,${generatedData}`;
        setGeneratedImage(newImage);
        setShowComparison(true);
        setEditZones([]);
        setHistory(prev => [{ id: Date.now(), image: newImage, time: selectedTime }, ...prev].slice(0, 5));
      } else {
        throw new Error("Aucune image reçue de l'API.");
      }

    } catch (err) {
      console.error(err);
      setError(err.message || "Echec de génération.");
    } finally {
      setLoading(false);
    }
  };

  const suggestStyle = () => {
    if (projectGoal === 'residential') { setSelectedTime('golden'); setSelectedWeather('clear'); setSelectedSeason('summer'); setSelectedElements(['vegetation']); }
    else if (projectGoal === 'office') { setSelectedTime('morning'); setSelectedWeather('clear'); setSelectedSeason('spring'); setSelectedElements(['cars', 'people']); }
    else if (projectGoal === 'cultural') { setSelectedTime('night'); setSelectedWeather('cloudy'); setSelectedSeason('winter'); setSelectedElements(['people']); }
    else if (projectGoal === 'interior') { setSelectedTime('noon'); setSelectedWeather('clear'); setSelectedSeason('summer'); setSelectedElements([]); }
  };

  const resetToOriginal = () => { setGeneratedImage(null); setEditZones([]); setShowComparison(false); };

  const SelectionGroup = ({ title, icon, items, selectedId, onSelect }) => (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg">
      <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
        {icon} {title}
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-2 p-2 rounded-lg border text-xs transition-all duration-200 ${
              selectedId === item.id ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
            }`}
          >
            <div className={`${selectedId === item.id ? 'text-indigo-400' : 'text-slate-500'}`}>{item.icon}</div>
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const isEditingZones = editZones.length > 0;
  const isSliderInteractive = !isDrawingZone && !isEditingZones && showComparison && generatedImage;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg"><Camera className="w-5 h-5 text-white" /></div>
            <h1 className="text-xl font-bold tracking-tight">ArchiRender <span className="text-indigo-400 font-light">Standalone</span></h1>
          </div>
          <div className="flex items-center gap-4">
             
             {/* Sélecteur de Modèle (Flash vs Pro) */}
             <div className="hidden md:flex items-center bg-slate-900 border border-slate-700 rounded-lg p-1">
                <Cpu className="w-4 h-4 text-slate-400 ml-2 mr-1" />
                <select 
                    value={selectedModel} 
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="bg-transparent text-xs text-slate-200 focus:outline-none p-1"
                >
                    <option value={MODELS.flash.id}>{MODELS.flash.name}</option>
                    <option value={MODELS.pro.id}>{MODELS.pro.name}</option>
                </select>
             </div>

             <button onClick={() => { setDemoMode(!demoMode); setApiKey(""); setShowApiKeyInput(false); }} className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border transition-all ${demoMode ? 'bg-amber-500/10 border-amber-500 text-amber-400' : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'}`}>
                <Eye className="w-3 h-3" /> {demoMode ? 'Mode Découverte' : 'Activer Mode Découverte'}
             </button>
            {!demoMode && (
                <>
                <div className={`transition-all duration-300 overflow-hidden ${showApiKeyInput ? 'w-64 opacity-100' : 'w-0 opacity-0'}`}>
                    <input type="password" placeholder="Clé API Gemini (AI Studio)..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="w-full bg-slate-950 border border-slate-600 rounded-md px-3 py-1 text-xs text-white focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <button onClick={() => setShowApiKeyInput(!showApiKeyInput)} className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border transition-all ${apiKey ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-slate-700 border-slate-600 text-slate-300'}`}>
                    <Key className="w-3 h-3" /> {apiKey ? 'Clé Enregistrée' : 'Saisir Clé API'}
                </button>
                </>
            )}
          </div>
        </div>
      </header>

      {/* ... (Reste de l'interface identique) ... */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel */}
        <div className="lg:col-span-4 space-y-4 overflow-y-auto max-h-[calc(100vh-100px)] custom-scrollbar pr-2 pb-10">
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg">
                <div className="flex gap-4">
                    <div className="w-24 h-24 flex-shrink-0">
                        {!baseImage ? (
                        <label className="flex flex-col items-center justify-center w-full h-full border-2 border-slate-600 border-dashed rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors">
                            <Upload className="w-6 h-6 text-slate-500" /><input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
                        </label>
                        ) : (
                        <div className="relative w-full h-full group rounded-lg overflow-hidden border border-slate-600">
                            <img src={baseImage} alt="Base" className="w-full h-full object-cover" />
                            <button onClick={() => { setBaseImage(null); setGeneratedImage(null); }} className="absolute top-1 right-1 bg-red-500/80 p-1 rounded-full text-white"><X className="w-3 h-3" /></button>
                        </div>
                        )}
                    </div>
                    <div className="flex-grow space-y-2">
                        <select value={projectGoal} onChange={(e) => setProjectGoal(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-200 focus:ring-1 focus:ring-indigo-500 outline-none">
                            {projectTypes.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                        </select>
                         <button onClick={suggestStyle} className="w-full py-1.5 px-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 text-xs rounded-lg border border-indigo-600/30 transition-colors flex items-center justify-center gap-1"><Wand2 className="w-3 h-3" /> Suggestion Auto</button>
                    </div>
                </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg">
                 <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1"><Sun className="w-3 h-3" /> Position Lumière</h2>
                 <div className="grid grid-cols-3 gap-1">
                    <div className="col-start-2 flex justify-center"><button onClick={() => setLightDirection('back')} className={`p-1 rounded ${lightDirection==='back' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Contre-jour"><ArrowUp className="w-3 h-3"/></button></div>
                    <div className="col-start-1 row-start-2 flex justify-center"><button onClick={() => setLightDirection('left')} className={`p-1 rounded ${lightDirection==='left' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Gauche"><ArrowLeft className="w-3 h-3"/></button></div>
                    <div className="col-start-2 row-start-2 flex justify-center"><button onClick={() => setLightDirection('none')} className={`p-1 rounded ${lightDirection==='none' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Ambiant / Neutre"><Circle className="w-2 h-2"/></button></div>
                    <div className="col-start-3 row-start-2 flex justify-center"><button onClick={() => setLightDirection('right')} className={`p-1 rounded ${lightDirection==='right' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Droite"><ArrowRight className="w-3 h-3"/></button></div>
                    <div className="col-start-1 row-start-3 flex justify-center"><button onClick={() => setLightDirection('front_left')} className={`p-1 rounded ${lightDirection==='front_left' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Face Gauche 45°"><ArrowDownLeft className="w-3 h-3"/></button></div>
                    <div className="col-start-2 row-start-3 flex justify-center"><button onClick={() => setLightDirection('front')} className={`p-1 rounded ${lightDirection==='front' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Face"><ArrowDown className="w-3 h-3"/></button></div>
                    <div className="col-start-3 row-start-3 flex justify-center"><button onClick={() => setLightDirection('front_right')} className={`p-1 rounded ${lightDirection==='front_right' ? 'bg-indigo-500 text-white':'text-slate-500 hover:bg-slate-700'}`} title="Face Droite 45°"><ArrowDownRight className="w-3 h-3"/></button></div>
                 </div>
              </div>
              <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg">
                 <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Géométrie</h2>
                 <div className="flex flex-col gap-2">
                    <button onClick={() => setRenderMode('strict')} className={`px-2 py-1 text-[10px] rounded border transition-all ${renderMode === 'strict' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-600 text-slate-400'}`}>Strict (Fidèle)</button>
                    <button onClick={() => setRenderMode('creative')} className={`px-2 py-1 text-[10px] rounded border transition-all ${renderMode === 'creative' ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-600 text-slate-400'}`}>Créatif (Libre)</button>
                 </div>
              </div>
          </div>

          <SelectionGroup title="Saison" icon={<Leaf className="w-3 h-3" />} items={seasons} selectedId={selectedSeason} onSelect={setSelectedSeason} />
          <SelectionGroup title="Heure" icon={<Sun className="w-3 h-3" />} items={times} selectedId={selectedTime} onSelect={setSelectedTime} />
          <SelectionGroup title="Météo" icon={<Cloud className="w-3 h-3" />} items={weathers} selectedId={selectedWeather} onSelect={setSelectedWeather} />

          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-lg">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2"><TreeDeciduous className="w-3 h-3" /> Entourage</h2>
            <div className="flex flex-wrap gap-2">
              {elements.map((el) => (
                <button key={el.id} onClick={() => toggleElement(el.id)} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selectedElements.includes(el.id) ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-900 border-slate-600 text-slate-400 hover:border-slate-500'}`}>
                  {el.icon} {el.name} {selectedElements.includes(el.id) && <Check className="w-3 h-3 ml-1" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-[500px] gap-4">
          <div ref={imageContainerRef} className={`bg-slate-800 rounded-xl p-1 border border-slate-700 shadow-2xl flex-grow relative overflow-hidden group select-none ${isDrawingZone ? 'cursor-crosshair' : isSliderInteractive ? 'cursor-col-resize' : ''}`} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onTouchStart={(e) => isSliderInteractive && handleMouseMove(e.touches[0])} onTouchMove={(e) => isSliderInteractive && handleMouseMove(e.touches[0])}>
            <div className="absolute top-4 left-4 z-40 flex flex-col gap-2">
                 <button onClick={(e) => { e.stopPropagation(); setIsDrawingZone(!isDrawingZone); setShowComparison(false); }} disabled={!baseImage} className={`p-2 rounded-lg shadow-lg border backdrop-blur-md transition-all ${isDrawingZone ? 'bg-amber-500 text-white border-amber-400' : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:bg-slate-700'}`} title="Dessiner une zone de modification"><ScanLine className="w-5 h-5" /></button>
                 {generatedImage && (<button onClick={(e) => { e.stopPropagation(); resetToOriginal(); }} className="p-2 rounded-lg shadow-lg border backdrop-blur-md bg-slate-800/80 border-slate-600 text-slate-300 hover:bg-red-900/50 hover:text-red-300 transition-all" title="Reset"><RotateCcw className="w-5 h-5" /></button>)}
            </div>
            {isDrawingZone && <div className="absolute top-4 left-16 right-16 z-40 flex justify-center pointer-events-none animate-fade-in"><div className="bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg border border-white/20">CLIQUEZ ET GLISSEZ POUR DESSINER UNE ZONE</div></div>}
            {generatedImage && !isDrawingZone && <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"><div className="bg-black/60 backdrop-blur text-white/80 text-[10px] px-3 py-1 rounded-full border border-white/10 flex items-center gap-2"><ImagePlus className="w-3 h-3" /> Source : {generatedImage ? "Dernier Rendu" : "Original"}</div></div>}

            {baseImage ? (
                <>
                    <img src={baseImage} alt="Base" className="absolute inset-0 w-full h-full object-contain bg-slate-950 pointer-events-none" />
                    {generatedImage && (
                        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none transition-[clip-path] duration-200 ease-out" style={{ clipPath: showComparison && !isDrawingZone && !isEditingZones ? `inset(0 ${100 - sliderPosition}% 0 0)` : 'inset(0 0 0 0)' }}>
                            <img src={generatedImage} alt="Render" className="absolute inset-0 w-full h-full object-contain bg-slate-950" />
                        </div>
                    )}
                    {isSliderInteractive && <div className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 pointer-events-none" style={{ left: `${sliderPosition}%` }}><div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center"><SplitSquareHorizontal className="w-4 h-4 text-slate-800" /></div></div>}
                    {isDrawingZone && currentSelection && <div className="absolute border-2 border-amber-500 bg-amber-500/20 z-50 pointer-events-none" style={{ left: Math.min(currentSelection.startX, currentSelection.currentX), top: Math.min(currentSelection.startY, currentSelection.currentY), width: Math.abs(currentSelection.currentX - currentSelection.startX), height: Math.abs(currentSelection.currentY - currentSelection.startY) }} />}
                    {editZones.map(zone => (
                        <div key={zone.id} className="absolute border-2 border-white shadow-sm z-40 group/zone" style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.w}%`, height: `${zone.h}%` }} onClick={(e) => e.stopPropagation()}>
                            <div className="absolute -bottom-12 left-0 bg-white p-1.5 rounded shadow-xl flex gap-1 min-w-[200px] z-50">
                                <input type="text" placeholder="Ex: Ajouter une fenêtre..." className="text-xs border border-slate-300 p-1 rounded w-full outline-none focus:border-amber-500" value={zone.text} onChange={(e) => updateZoneText(zone.id, e.target.value)} autoFocus />
                                <button onClick={() => removeZone(zone.id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><X className="w-3 h-3" /></button>
                            </div>
                        </div>
                    ))}
                </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 rounded-lg text-slate-600"><Camera className="w-16 h-16 mb-4 opacity-20" /><p>Aucune image chargée</p></div>
            )}

            {loading && <div className="absolute inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center"><RefreshCw className="w-10 h-10 text-indigo-500 animate-spin mb-4" /><p className="text-indigo-200 font-medium animate-pulse">{demoMode ? 'Simulation...' : 'Envoi à Gemini...'}</p></div>}
            {upscaling && <div className="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center"><Sparkles className="w-12 h-12 text-amber-400 animate-pulse mb-4" /><p className="text-amber-200 font-bold text-lg animate-bounce">Upscaling HD...</p></div>}
            
            {generatedImage && !loading && !upscaling && (
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-40">
                    <button onClick={(e) => { e.stopPropagation(); setShowComparison(!showComparison); setIsDrawingZone(false); }} className={`p-2 rounded-lg backdrop-blur-md text-white transition-all ${showComparison ? 'bg-indigo-600' : 'bg-white/10 hover:bg-white/20'}`} title="Comparer"><SplitSquareHorizontal className="w-5 h-5" /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleUpscale(); }} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white px-3 py-2 rounded-lg shadow-lg flex items-center gap-2 font-bold text-xs transition-transform hover:scale-105" title="Export HD"><Maximize className="w-4 h-4" /> HD</button>
                    <a href={generatedImage} download="render.png" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-2 rounded-lg transition-all" title="DL"><Download className="w-5 h-5" /></a>
                </div>
            )}
          </div>
        
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-32">
             <div className="lg:col-span-8 bg-slate-800 rounded-xl border border-slate-700 p-3 overflow-x-auto custom-scrollbar flex items-center gap-3">
                <div className="flex flex-col items-center justify-center min-w-[60px] text-slate-500"><History className="w-5 h-5 mb-1" /><span className="text-[10px]">Historique</span></div>
                {history.map((item) => (
                    <button key={item.id} onClick={() => { setGeneratedImage(item.image); setShowComparison(false); }} className={`relative w-24 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all group ${generatedImage === item.image ? 'border-indigo-500' : 'border-transparent hover:border-slate-500'}`}>
                        <img src={item.image} alt="History" className="w-full h-full object-cover" />
                    </button>
                ))}
             </div>
             <div className="lg:col-span-4 flex flex-col gap-2">
                 <button onClick={handleGenerate} disabled={loading || !baseImage || upscaling} className={`flex-grow flex items-center justify-center gap-2 rounded-xl font-bold text-white shadow-lg shadow-indigo-500/20 transition-all transform active:scale-95 ${loading || !baseImage ? 'bg-slate-700 cursor-not-allowed' : demoMode ? 'bg-gradient-to-r from-amber-600 to-orange-600' : 'bg-gradient-to-r from-indigo-600 to-violet-600'}`}>
                    <Wand2 className="w-5 h-5" /> {loading ? 'Calcul...' : generatedImage ? 'Appliquer Modifs' : 'Générer'}
                </button>
                <button onClick={() => setShowDebugPrompt(!showDebugPrompt)} className="flex items-center justify-center gap-2 py-1.5 text-[10px] text-slate-500 hover:text-indigo-400 transition-colors"><Code className="w-3 h-3" /> Debug</button>
             </div>
          </div>
          {showDebugPrompt && finalPromptDebug && <div className="bg-black/30 rounded-lg p-3 border border-slate-700/50 font-mono text-[10px] text-slate-400 break-words"><span className="text-indigo-400 font-bold">SENT:</span> {finalPromptDebug}</div>}
          {error && <div className="flex items-center gap-2 text-red-400 bg-red-400/10 px-4 py-2 rounded-lg text-sm border border-red-400/20"><AlertCircle className="w-4 h-4" />{error}</div>}
        </div>
      </main>
    </div>
  );
};

export default ArchiRenderStandalone;