// Fix: Removed invalid front-matter from the top of the file that was causing compilation errors.
import L from 'leaflet';
// Fix: Use Chart.js v3+ auto import to correctly resolve the Chart type and constructor.
import { Chart } from 'chart.js/auto';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

(window as any).L = L;

import 'leaflet-routing-machine';
import { GoogleGenAI, Type } from "@google/genai";

document.addEventListener('DOMContentLoaded', () => {
    const riskZones = [
        { id: 1, name: "COAHUILA: Fed 57, Tramo 'Los Chorros'", description: "Alta incidencia de accidentes por condiciones climáticas y geográficas.", state: "Coahuila", risk: "Alto", color: "#ef4444", coords: [[25.33, -100.95], [25.31, -100.93], [25.29, -100.92]], criticalityReason: "Accidentes por clima/geografía", mileage: 15, safeStops: "Parador 'El Potosino' (km 231), gasolineras en Arteaga." },
        { id: 2, name: "COAHUILA: Fed 40 Libre, Tramo Saltillo - Paila", description: "Riesgo de asaltos y condiciones de la vía en tramos solitarios.", state: "Coahuila", risk: "Medio", color: "#3b82f6", coords: [[25.43, -101.00], [25.55, -101.35], [25.77, -101.99]], criticalityReason: "Asaltos en tramos solitarios", mileage: 85, safeStops: "Gasolineras en Paila y La Cuchilla. Evitar paradas intermedias." },
        { id: 3, name: "COAHUILA: Fed 57, Tramo Monclova - Piedras Negras", description: "Tramos largos y solitarios con riesgo de asaltos esporádicos.", state: "Coahuila", risk: "Medio", color: "#3b82f6", coords: [[26.90, -101.42], [27.85, -101.12], [28.3, -100.8], [28.70, -100.52]], criticalityReason: "Tramos largos y solitarios", mileage: 250, safeStops: "Paradores en Sabinas y Nueva Rosita. Viajar de día." },
        { id: 4, name: "NUEVO LEÓN: Autopista 85D, Monterrey - Nuevo Laredo", description: "Riesgo elevado de asaltos, extorsión y bloqueos.", state: "Nuevo León", risk: "Alto", color: "#ef4444", coords: [[25.85, -100.22], [26.51, -100.17], [26.9, -99.85], [27.40, -99.56]], criticalityReason: "Asaltos y extorsión", mileage: 220, safeStops: "Parador de la autopista en La Gloria. Evitar la carretera libre." },
        { id: 5, name: "NUEVO LEÓN: Fed 40, Tramo Monterrey - Reynosa", description: "Autopista y libre con alto riesgo de robo de transporte y vehículos.", state: "Nuevo León", risk: "Alto", color: "#ef4444", coords: [[25.74, -100.15], [25.6, -99.8], [25.70, -99.23], [26.05, -98.35]], criticalityReason: "Robo de transporte y vehículos", mileage: 230, safeStops: "Casetas de peaje y paradores de autopista. No parar." },
        { id: 6, name: "NUEVO LEÓN: Anillo Periférico de Monterrey", description: "Conexión con carreteras a Laredo y Reynosa. Congestión y riesgo de robos.", state: "Nuevo León", risk: "Medio", color: "#3b82f6", coords: [[25.80, -100.41], [25.83, -100.30], [25.77, -100.10], [25.64, -100.05]], criticalityReason: "Congestión y robos", mileage: 45, safeStops: "Zonas comerciales e industriales con vigilancia." },
        { id: 7, name: "TAMAULIPAS: Fed 97, Reynosa - San Fernando", description: "Conocida como 'La Ribereña'. Alta presencia de grupos delictivos.", state: "Tamaulipas", risk: "Alto", color: "#ef4444", coords: [[26.05, -98.30], [25.45, -98.25], [24.85, -98.15]], criticalityReason: "Presencia de grupos delictivos", mileage: 130, safeStops: "Filtros de seguridad y puntos de revisión. No detenerse." },
        { id: 8, name: "TAMAULIPAS: Fed 101/180, Victoria - Matamoros", description: "Riesgo de asaltos y situaciones de inseguridad en varios puntos.", state: "Tamaulipas", risk: "Medio", color: "#3b82f6", coords: [[23.73, -99.13], [24.1, -98.8], [24.85, -98.15], [25.5, -97.7], [25.87, -97.51]], criticalityReason: "Inseguridad y asaltos", mileage: 310, safeStops: "Paradores en San Fernando y Jiménez. Viajar en convoy." },
        { id: 9, name: "TAMAULIPAS: Fed 83, Zaragoza - Soto La Marina", description: "Carretera con tramos en mal estado y poca vigilancia.", state: "Tamaulipas", risk: "Medio", color: "#3b82f6", coords: [[23.77, -98.77], [23.78, -98.5], [23.77, -98.21]], criticalityReason: "Mal estado y poca vigilancia", mileage: 110, safeStops: "Poblado de Soto La Marina. Cargar combustible previamente." },
        { id: 10, name: "GUANAJUATO: Fed 45D, Corredor Industrial", description: "Tramo Irapuato - Salamanca - Celaya. Asaltos a transporte de carga.", state: "Guanajuato", risk: "Alto", color: "#ef4444", coords: [[20.67, -101.34], [20.62, -101.25], [20.57, -101.19], [20.53, -100.95], [20.52, -100.81]], criticalityReason: "Robo a transporte de carga", mileage: 110, safeStops: "Casetas de peaje y paradores vigilados en la autopista." },
        { id: 11, name: "GUANAJUATO: Libramiento Sur de Irapuato", description: "Conexión de las autopistas 45D y 90. Punto rojo de robo de mercancías.", state: "Guanajuato", risk: "Medio", color: "#3b82f6", coords: [[20.62, -101.40], [20.65, -101.42], [20.70, -101.32]], criticalityReason: "Robo de mercancías", mileage: 20, safeStops: "Parques industriales cercanos." },
        { id: 12, name: "LAGUNA: Fed 40D, Torreón - Gómez Palacio", description: "Zona conurbada con alto tráfico y robos a transporte y vehículos.", state: "Laguna", risk: "Medio", color: "#3b82f6", coords: [[25.54, -103.42], [25.57, -103.46], [25.59, -103.50]], criticalityReason: "Robo a transporte y vehículos", mileage: 15, safeStops: "Zonas urbanas y comerciales. Evitar la periferia de noche." },
        { id: 13, name: "LAGUNA: Autopista Gómez Palacio - Jiménez", description: "Parte del corredor de la Laguna. Riesgos de asaltos en zonas despobladas.", state: "Laguna", risk: "Medio", color: "#3b82f6", coords: [[25.75, -103.52], [26.3, -104.1], [27.13, -104.91]], criticalityReason: "Asaltos en zonas despobladas", mileage: 210, safeStops: "Caseta de Ceballos. Cargar combustible en Gómez Palacio." },
        { id: 14, name: "GOLFO NORTE: Fed 180, Tampico - Cd. Valles", description: "Riesgo de accidentes por condiciones de la carretera y asaltos esporádicos.", state: "Golfo Norte", risk: "Medio", color: "#3b82f6", coords: [[22.25, -97.86], [22.23, -98.2], [22.05, -98.7], [21.98, -99.01]], criticalityReason: "Accidentes y asaltos", mileage: 130, safeStops: "Poblados de Ébano y Pánuco." },
        { id: 15, name: "CONEXIÓN: Fed 40, Saltillo, COAH - Monterrey, NL", description: "Autopista y libre. Alto tráfico, riesgo de accidentes y robos.", state: "Conexiones", risk: "Alto", color: "#ef4444", coords: [[25.42, -101.00], [25.53, -100.95], [25.68, -100.45], [25.68, -100.31]], criticalityReason: "Accidentes por alto tráfico y robos", mileage: 90, safeStops: "Paradores en la autopista (ej. El Jonuco). Evitar la libre de noche." },
        { id: 16, name: "CONEXIÓN: Fed 57, San Roberto, NL - Matehuala, SLP", description: "Conocido por asaltos a transporte de carga en un tramo largo y solitario.", state: "Conexiones", risk: "Alto", color: "#ef4444", coords: [[24.95, -100.41], [24.2, -100.5], [23.65, -100.62]], criticalityReason: "Asalto a transporte de carga", mileage: 135, safeStops: "Parador San Pedro (lado SLP). No detenerse en tramos solitarios." },
        { id: 17, name: "CONEXIÓN: Fed 85, MTY-Linares-Victoria", description: "Carretera Nacional. Riesgo de accidentes por alta velocidad y tramos sinuosos.", state: "Conexiones", risk: "Medio", color: "#3b82f6", coords: [[25.60, -100.25], [25.25, -99.85], [24.85, -99.56], [24.2, -99.2], [23.74, -99.14]], criticalityReason: "Accidentes por alta velocidad", mileage: 290, safeStops: "Paradores en Montemorelos y Linares." },
        { id: 18, name: "CONEXIÓN: Fed 54, Saltillo, COAH - Zacatecas, ZAC", description: "Largas rectas con poca vigilancia, riesgo de asaltos.", state: "Conexiones", risk: "Medio", color: "#3b82f6", coords: [[25.30, -101.05], [24.95, -101.18], [24.63, -101.41], [23.29, -102.33], [22.77, -102.58]], criticalityReason: "Asaltos por poca vigilancia", mileage: 315, safeStops: "Gasolinera en entronque a Concepción del Oro. Viajar de día." },
        { id: 19, name: "CONEXIÓN: Fed 45, Querétaro - Celaya, GTO", description: "Continuación del corredor industrial, alto tráfico de carga y riesgo de robo.", state: "Conexiones", risk: "Bajo", color: "#22c55e", coords: [[20.58, -100.38], [20.55, -100.5], [20.52, -100.81]], criticalityReason: "Robo a transporte por alto tráfico", mileage: 50, safeStops: "Paradores de la autopista y zonas industriales de Apaseo." }
    ];
    
    const cemexLocations = [
        { name: "Cemex Planta Atotonilco", type: "Planta", state: "Hidalgo", coords: [20.279, -99.444] }, { name: "Cemex Planta Barrientos", type: "Planta", state: "Estado de México", coords: [19.58, -99.19] }, { name: "Cemex Planta Ensenada", type: "Planta", state: "Baja California", coords: [31.78, -116.59] }, { name: "Cemex Planta Guadalajara", type: "Planta", state: "Jalisco", coords: [20.56, -103.32] }, { name: "Cemex Planta Hermosillo", type: "Planta", state: "Sonora", coords: [29.02, -111.05] }, { name: "Cemex Planta Huichapan", type: "Planta", state: "Hidalgo", coords: [20.39, -99.64] }, { name: "Cemex Planta Mérida", type: "Planta", state: "Yucatán", coords: [20.94, -89.67] }, { name: "Cemex Planta Monterrey", type: "Planta", state: "Nuevo León", coords: [25.72, -100.40] }, { name: "Cemex Planta Puebla", type: "Planta", state: "Puebla", coords: [19.05, -98.12] }, { name: "Cemex Planta Tamuín", type: "Planta", state: "San Luis Potosí", coords: [22.04, -98.79] }, { name: "Cemex Planta Tepeaca", type: "Planta", state: "Puebla", coords: [18.96, -97.90] }, { name: "Cemex Planta Torreón", type: "Planta", state: "Coahuila", coords: [25.52, -103.38] }, { name: "Cemex Planta Valles", type: "Planta", state: "San Luis Potosí", coords: [22.01, -99.01] }, { name: "Cemex Planta Zapotiltic", type: "Planta", state: "Jalisco", coords: [19.63, -103.42] }, { name: "Cemex CEDIS Chihuahua", type: "CEDIS", state: "Chihuahua", coords: [28.63, -106.08] }, { name: "Cemex CEDIS Ciudad Juárez", type: "CEDIS", state: "Chihuahua", coords: [31.70, -106.42] }, { name: "Cemex CEDIS Culiacán", type: "CEDIS", state: "Sinaloa", coords: [24.78, -107.41] }, { name: "Cemex CEDIS Durango", type: "CEDIS", state: "Durango", coords: [24.04, -104.60] }, { name: "Cemex CEDIS Irapuato", type: "CEDIS", state: "Guanajuato", coords: [20.68, -101.37] }, { name: "Cemex CEDIS Mexicali", type: "CEDIS", state: "Baja California", coords: [32.61, -115.45] }, { name: "Cemex CEDIS Monterrey", type: "CEDIS", state: "Nuevo León", coords: [25.70, -100.35] }, { name: "Cemex CEDIS Morelia", type: "CEDIS", state: "Michoacán", coords: [19.69, -101.25] }, { name: "Cemex CEDIS Oaxaca", type: "CEDIS", state: "Oaxaca", coords: [17.06, -96.72] }, { name: "Cemex CEDIS Querétaro", type: "CEDIS", state: "Querétaro", coords: [20.61, -100.36] }, { name: "Cemex CEDIS Reynosa", type: "CEDIS", state: "Tamaulipas", coords: [26.01, -98.33] }, { name: "Cemex CEDIS Saltillo", type: "CEDIS", state: "Coahuila", coords: [25.38, -101.05] }, { name: "Cemex CEDIS Tepic", type: "CEDIS", state: "Nayarit", coords: [21.50, -104.88] }, { name: "Cemex CEDIS Tijuana", type: "CEDIS", state: "Baja California", coords: [32.50, -116.97] }, { name: "Cemex CEDIS Toluca", type: "CEDIS", state: "Estado de México", coords: [19.27, -99.56] }, { name: "Cemex CEDIS Tuxtla", type: "CEDIS", state: "Chiapas", coords: [16.75, -93.15] }, { name: "Cemex CEDIS Veracruz", type: "CEDIS", state: "Veracruz", coords: [19.14, -96.15] }, { name: "Cemex CEDIS Villahermosa", type: "CEDIS", state: "Tabasco", coords: [18.00, -92.93] }, { name: "Cemex Terminal Altamira", type: "Terminal", state: "Tamaulipas", coords: [22.39, -97.87] }, { name: "Cemex Terminal Coatzacoalcos", type: "Terminal", state: "Veracruz", coords: [18.15, -94.43] }, { name: "Cemex Terminal Guaymas", type: "Terminal", state: "Sonora", coords: [27.91, -110.89] }, { name: "Cemex Terminal Manzanillo", type: "Terminal", state: "Colima", coords: [19.05, -104.32] }, { name: "Cemex Terminal Mazatlán", type: "Terminal", state: "Sinaloa", coords: [23.19, -106.41] }, { name: "Cemex Terminal Progreso", type: "Terminal", state: "Yucatán", coords: [21.28, -89.66] }, { name: "Cemex Terminal Topolobampo", type: "Terminal", state: "Sinaloa", coords: [25.60, -109.06] }, { name: "Cemex Terminal Tuxpan", type: "Terminal", state: "Veracruz", coords: [20.96, -97.35] }
    ];

    const map = L.map('map', { preferCanvas: true }).setView([23.6345, -102.5528], 5);

    const googleStreets = L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',{
        maxZoom: 20,
        subdomains:['mt0','mt1','mt2','mt3'],
        attribution: '&copy; <a href="https://www.google.com/maps">Google Maps</a>'
    });

    const googleSat = L.tileLayer('https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}',{
        maxZoom: 20,
        subdomains:['mt0','mt1','mt2','mt3'],
        attribution: '&copy; <a href="https://www.google.com/maps">Google Maps</a>'
    });
    
    const googleTraffic = L.tileLayer('https://{s}.google.com/vt/lyrs=traffic,h&x={x}&y={y}&z={z}',{
        maxZoom: 20,
        subdomains:['mt0','mt1','mt2','mt3'],
        attribution: '&copy; <a href="https://www.google.com/maps">Google Maps</a>',
        opacity: 0.7
    });

    googleStreets.addTo(map);

    const baseMaps = {
        "Google Maps": googleStreets,
        "Google Satélite": googleSat
    };

    const overlayMaps = {
        "Tráfico en Tiempo Real": googleTraffic
    };

    L.control.layers(baseMaps, overlayMaps).addTo(map);
    
    let locationMarkers: { [key: string]: L.Marker } = {};
    let routingControl: any = null;
    let routeLayerGroup = L.layerGroup().addTo(map);
    let activeRiskZonesLayer = L.layerGroup().addTo(map);
    let uploadedRiskZones: any[] = []; 
    let analysisInProgress = false;
    let riskChart: Chart | null = null;

    const plantIcon = L.divIcon({ html: `<div class="icon-cemex"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#00559f"><path d="M2 22h20V10l-2-2V3h-5v4l-3-2-3 2V3H4v5L2 10v12zm5-16h3v3H7V6zm5 0h3v3h-3V6z"/></svg></div>`, className: '', iconSize: [28, 28], iconAnchor: [14, 28] });
    const distIcon = L.divIcon({ html: `<div class="icon-cemex"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#00559f"><path d="M6,21H4V6L12,2L20,6V21H18V11H6M16,21H8V13H16V21M13,15H11V19H13V15Z"/></svg></div>`, className: '', iconSize: [28, 28], iconAnchor: [14, 28] });
    const terminalIcon = L.divIcon({ html: `<div class="icon-cemex"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#00559f"><path d="M1,6V17.5A1.5,1.5 0 0,0 2.5,19H3V21H5V19H19V21H21V19H21.5A1.5,1.5 0 0,0 23,17.5V6A1.5,1.5 0 0,0 21.5,4.5H2.5A1.5,1.5 0 0,0 1,6M3,8H5V11H3V8M7,8H9V11H7V8M11,8H13V11H11V8M21,17H3V13H21V17Z"/></svg></div>`, className: '', iconSize: [28, 28], iconAnchor: [14, 28] });
    
    const originHighlightIcon = L.divIcon({ html: `<div class="relative flex items-center justify-center"><div class="absolute w-8 h-8 bg-green-500 rounded-full animate-ping opacity-75"></div><div class="relative w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-green-700" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg></div></div>`, className: '', iconSize: [32, 32], iconAnchor: [16, 16] });
    const destinationHighlightIcon = L.divIcon({ html: `<div class="relative flex items-center justify-center"><div class="absolute w-8 h-8 bg-red-500 rounded-full animate-ping opacity-75"></div><div class="relative w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L20 23l-5.5-5.5"/><circle cx="10" cy="10" r="8"/></svg></div></div>`, className: '', iconSize: [32, 32], iconAnchor: [16, 16] });

    function initialRender() {
        cemexLocations.forEach(loc => {
            let icon;
            if (loc.type === 'Planta') icon = plantIcon;
            else if (loc.type === 'CEDIS') icon = distIcon;
            else icon = terminalIcon;
            const marker = L.marker(loc.coords as L.LatLngExpression, { icon: icon }).bindPopup(`<b>${loc.name}</b><br>Tipo: ${loc.type}`);
            marker.addTo(map);
            locationMarkers[loc.name] = marker;
        });
        populateLocationDropdowns();
        loadCSVFromStorage();
    }
    
    const csvFileInput = document.getElementById('csv-file-input') as HTMLInputElement;
    const csvStatusDiv = document.getElementById('csv-status') as HTMLDivElement;
    const clearCsvBtn = document.getElementById('clear-csv-btn') as HTMLButtonElement;
    csvFileInput.addEventListener('change', handleFileSelect, false);
    clearCsvBtn.addEventListener('click', clearStoredCSV);

    function handleFileSelect(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            const contents = e.target!.result as string;
            try {
                const parsedData = parseIMT_CSV(contents);
                processCSVData(parsedData);
                localStorage.setItem('user_csv_data', JSON.stringify(parsedData));
            } catch (error) {
                console.error("Error al procesar el archivo CSV:", error);
                updateCSVStatus("Error al procesar el archivo.", true);
            }
        };
        reader.readAsText(file);
    }
    
    function loadCSVFromStorage() {
        const storedData = localStorage.getItem('user_csv_data');
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            processCSVData(parsedData);
        }
    }
    
    function clearStoredCSV() {
        localStorage.removeItem('user_csv_data');
        uploadedRiskZones = [];
        updateCSVStatus("Tramos guardados eliminados.", false);
    }

    function updateCSVStatus(message: string, isError = false) {
        csvStatusDiv.textContent = message;
        csvStatusDiv.className = `text-xs mt-2 ${isError ? 'text-red-500' : 'text-green-600'}`;
        clearCsvBtn.style.display = uploadedRiskZones.length > 0 ? 'flex' : 'none';
    }

    function calculateDistanceInKm(coords: L.LatLngExpression[]) {
        let totalDistance = 0;
        for (let i = 0; i < coords.length - 1; i++) totalDistance += L.latLng(coords[i]).distanceTo(L.latLng(coords[i + 1]));
        return totalDistance / 1000;
    }

    function getRiskLevelByDistance(distance: number) {
        if (distance > 200) return { risk: "Alto", color: "#ef4444" };
        if (distance > 50) return { risk: "Medio", color: "#3b82f6" };
        return { risk: "Bajo", color: "#22c55e" };
    }

    function parseCSVLineWithQuotes(line: string) {
        const regex = /(?:"([^"]*(?:""[^"]*)*)"|([^,]*))(?:,|$)/g;
        let values: string[] = [];
        let match;
        while (match = regex.exec(line)) {
            let value = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2];
            values.push(value.trim());
            if (match[0].slice(-1) !== ',') break;
        }
        return values;
    }

    function parseIMT_CSV(csvText: string) {
        let lines = csvText.trim().split('\n');
        if (lines[0].charCodeAt(0) === 0xFEFF) lines[0] = lines[0].substring(1);
        const headerLine = lines.shift()!.toLowerCase();
        const headers = headerLine.split(',').map(h => h.trim().replace(/"/g, ''));
        const nameIndex = headers.findIndex(h => h.includes('nombre'));
        const geoIndex = headers.findIndex(h => h.includes('geometr'));
        const typeIndex = headers.findIndex(h => h.includes('tipo'));
        const velIndex = headers.findIndex(h => h.includes('speed_limit'));

        if (nameIndex === -1 || geoIndex === -1) throw new Error("El archivo CSV debe contener columnas 'Nombre' y 'Geometría'.");
        return lines.map(line => {
            const values = parseCSVLineWithQuotes(line);
            if (values.length <= Math.max(nameIndex, geoIndex)) return null;
            const coords = parseGeometryString(values[geoIndex] || '');
            if (coords.length < 2) return null;
            const distance = calculateDistanceInKm(coords as L.LatLngExpression[]);
            const riskInfo = getRiskLevelByDistance(distance);
            const speedLimit = velIndex !== -1 ? (values[velIndex] || 'No especificada') : 'No especificada';
            return { name: values[nameIndex] || 'Sin nombre', type: (values[typeIndex] || 'Polygon').toLowerCase(), coords: coords, distance: distance, risk: riskInfo.risk, color: riskInfo.color, speedLimit: speedLimit };
        }).filter(Boolean);
    }

    function parseGeometryString(geometryString: string) {
        const cleanedString = geometryString.replace(/"/g, '').trim();
        if (!cleanedString) return [];
        return cleanedString.split(',').map(pair => {
            const parts = pair.trim().split(' ');
            if (parts.length < 2) return null;
            const lon = parseFloat(parts[0]);
            const lat = parseFloat(parts[1]);
            return (!isNaN(lat) && !isNaN(lon)) ? [lat, lon] : null;
        }).filter(Boolean);
    }

    function processCSVData(data: any[]) {
        uploadedRiskZones = [];
        if (data.length === 0) {
            updateCSVStatus("No se encontraron tramos válidos.", true);
            return;
        }
        data.forEach(item => {
            uploadedRiskZones.push({ name: `(CSV) ${item.name}`, risk: item.risk, color: item.color, criticalityReason: `Tramo propio de ${item.distance.toFixed(2)} km`, coords: item.coords, isPolygon: item.type.includes('polygon'), speedLimit: item.speedLimit });
        });
        updateCSVStatus(`Se cargaron ${uploadedRiskZones.length} tramos propios.`, false);
    }
    
    const modal = document.getElementById('report-modal')!;
    const modalTitle = document.getElementById('modal-title')!;
    const modalBody = document.getElementById('modal-body')!;
    const closeModalBtn = document.getElementById('close-modal')!;

    function clearAnalysisDisplay() {
        if (routingControl) { map.removeControl(routingControl); routingControl = null; }
        routeLayerGroup.clearLayers();
        activeRiskZonesLayer.clearLayers();
    }
    closeModalBtn.onclick = () => { modal.classList.remove('visible'); };
    window.onclick = (event) => { if (event.target == modal) { modal.classList.remove('visible'); } };
    
    function populateLocationDropdowns() {
        const originSelect = document.getElementById('origin-select') as HTMLSelectElement;
        const destinationSelect = document.getElementById('destination-select') as HTMLSelectElement;
        const allLocations = [...cemexLocations].sort((a, b) => a.name.localeCompare(b.name));

        allLocations.forEach(loc => {
            const option = new Option(loc.name, loc.name);
            option.addEventListener('mouseover', () => { locationMarkers[loc.name]?.getElement()?.classList.add('bounce'); });
            option.addEventListener('mouseout', () => { locationMarkers[loc.name]?.getElement()?.classList.remove('bounce'); });
            originSelect.add(option);
            destinationSelect.add(new Option(loc.name, loc.name));
        });

        [originSelect, destinationSelect].forEach(select => {
            select.addEventListener('change', (e) => {
                const selectedName = (e.target as HTMLSelectElement).value;
                if (locationMarkers[selectedName]) {
                    const markerElement = locationMarkers[selectedName].getElement();
                    if(markerElement) {
                        markerElement.classList.add('bounce');
                        setTimeout(() => markerElement.classList.remove('bounce'), 500);
                    }
                }
            });
        });
    }

    const analyzeRouteBtn = document.getElementById('analyze-route-btn')! as HTMLButtonElement;
    analyzeRouteBtn.addEventListener('click', analyzeRoute);

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

    async function callGeminiAPI(prompt: string) {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { tools: [{ googleSearch: {} }] },
        });

        let jsonText = response.text.trim();
        const startIndex = jsonText.indexOf('```json');
        const endIndex = jsonText.lastIndexOf('```');
        if (startIndex !== -1 && endIndex > startIndex) {
            jsonText = jsonText.substring(startIndex + 7, endIndex).trim();
        }
        const data = JSON.parse(jsonText);

        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
            ?.map(chunk => chunk.web && { uri: chunk.web.uri, title: chunk.web.title })
            .filter((source): source is { uri: string; title: string; } => !!(source && source.uri && source.title)) ?? [];
        
        return { data, sources: Array.from(new Map(sources.map(item => [item.uri, item])).values()) };
    }
    
    async function analyzeRoute() {
        if (analysisInProgress) return;
        analysisInProgress = true;
        analyzeRouteBtn.disabled = true;
        clearAnalysisDisplay();

        const originName = (document.getElementById('origin-select') as HTMLSelectElement).value;
        const destName = (document.getElementById('destination-select') as HTMLSelectElement).value;

        if (originName === 'Seleccione un origen' || destName === 'Seleccione un destino' || originName === destName) {
            alert('Por favor, seleccione un origen y un destino válidos y diferentes.');
            analysisInProgress = false;
            analyzeRouteBtn.disabled = false;
            return;
        }

        const origin = cemexLocations.find(loc => loc.name === originName);
        const destination = cemexLocations.find(loc => loc.name === destName);
        if (!origin || !destination) { analysisInProgress = false; analyzeRouteBtn.disabled = false; return; }

        modalTitle.textContent = `Analizando: ${origin.name.replace('Cemex ', '')} a ${destination.name.replace('Cemex ', '')}`;
        modalBody.innerHTML = `<div class="col-span-1 md:col-span-3"><div class="spinner"></div><p class="text-center font-semibold text-gray-600">Generando dashboard de seguridad...</p><p class="text-center text-sm text-gray-500 mt-2">Consultando datos en tiempo real. Esto puede tardar hasta un minuto.</p></div>`;
        modal.classList.add('visible');
        
        routingControl = L.Routing.control({
            waypoints: [L.latLng(origin.coords as L.LatLngExpression), L.latLng(destination.coords as L.LatLngExpression)],
            routeWhileDragging: false, show: false, addWaypoints: false,
            createMarker: () => null
        } as any).addTo(map);
        
        routingControl.on('routingerror', function(e: any) {
            console.error('Routing Error:', e.error);
            modalTitle.textContent = `Error de Ruteo`;
            modalBody.innerHTML = `<div class="col-span-1 md:col-span-3 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 class="mt-2 text-lg font-medium text-gray-900">No se pudo encontrar la ruta</h3>
                <p class="mt-1 text-sm text-gray-500">El servicio de ruteo no pudo encontrar un camino entre el origen y el destino seleccionados. Esto puede deberse a la falta de caminos transitables o a una interrupción temporal del servicio.</p>
                <p class="mt-1 text-xs text-gray-400">Detalle del error: ${e.error?.message || 'Error desconocido'}</p>
            </div>`;
            modal.classList.add('visible');
            analysisInProgress = false;
            analyzeRouteBtn.disabled = false;
        });

        routingControl.on('routesfound', async function(e: any) {
            const route = e.routes[0];
            const routeLine = L.polyline(route.coordinates);
            map.fitBounds(routeLine.getBounds(), { padding: [50, 50] });

            const routeLayer = L.polyline(route.coordinates, { color: '#6b7280', opacity: 0.6, weight: 5, dashArray: '1, 10' }).addTo(routeLayerGroup);
            routeLayer.getElement()?.classList.add('draw-animation');

            L.marker(origin.coords as L.LatLngExpression, { icon: originHighlightIcon, zIndexOffset: 1000 }).addTo(routeLayerGroup);
            L.marker(destination.coords as L.LatLngExpression, { icon: destinationHighlightIcon, zIndexOffset: 1000 }).addTo(routeLayerGroup);

            const allRiskZones = [...riskZones, ...uploadedRiskZones];
            const riskDistances = { Alto: 0, Medio: 0, Bajo: 0, Seguro: 0 };

            for (let i = 0; i < route.coordinates.length - 1; i++) {
                const startPoint = route.coordinates[i];
                const endPoint = route.coordinates[i+1];
                const segment = L.polyline([startPoint, endPoint]);
                const segmentLengthKm = startPoint.distanceTo(endPoint) / 1000;
                let segmentRisk = null;

                for (const zone of allRiskZones) {
                    const zonePolygon = (zone as any).isPolygon ? L.polygon(zone.coords as L.LatLngExpression[]) : L.polyline(zone.coords as L.LatLngExpression[]);
                    if (segment.getBounds().intersects(zonePolygon.getBounds())) {
                        segmentRisk = zone.risk;
                        break;
                    }
                }
                
                if (segmentRisk) {
                    const riskZone = allRiskZones.find(z => z.risk === segmentRisk)!;
                    L.polyline([startPoint, endPoint], { color: riskZone.color, weight: 7, opacity: 1 }).addTo(routeLayerGroup);
                    riskDistances[segmentRisk as 'Alto' | 'Medio' | 'Bajo'] += segmentLengthKm;
                } else {
                    riskDistances.Seguro += segmentLengthKm;
                }
            }
            
            const intersectingCsvZonesForPrompt: { name: string; speedLimit: string; }[] = [];
            uploadedRiskZones.forEach(zone => {
                const zoneShape = (zone as any).isPolygon ? L.polygon(zone.coords as L.LatLngExpression[]) : L.polyline(zone.coords as L.LatLngExpression[]);
                if (routeLine.getBounds().intersects(zoneShape.getBounds())) {
                     intersectingCsvZonesForPrompt.push({
                        name: zone.name.replace('(CSV) ', ''),
                        speedLimit: zone.speedLimit || 'No especificada'
                     });
                }
            });

            const intersectingRiskZones = [];
            allRiskZones.forEach(zone => {
                const zoneShape = (zone as any).isPolygon ? L.polygon(zone.coords as L.LatLngExpression[]) : L.polyline(zone.coords as L.LatLngExpression[]);
                if (routeLine.getBounds().intersects(zoneShape.getBounds())) {
                    intersectingRiskZones.push(zone);
                    const style = { color: zone.color, weight: 4, opacity: 0.5 };
                    const layer = (zone as any).isPolygon ? L.polygon(zone.coords as L.LatLngExpression[], style) : L.polyline(zone.coords as L.LatLngExpression[], style);
                    if (zone.risk === 'Alto') {
                        (layer as any).options.className = 'high-risk-pulse';
                    }
                    layer.bindPopup(`<div class="popup-title">${zone.name}</div><div class="popup-description">${(zone as any).description || zone.criticalityReason}</div>`);
                    activeRiskZonesLayer.addLayer(layer);
                }
            });
            
            let csvPromptSegment = "";
            if (intersectingCsvZonesForPrompt.length > 0) {
                csvPromptSegment = `Adicionalmente, la ruta atraviesa estos tramos cargados por el usuario: ${JSON.stringify(intersectingCsvZonesForPrompt)}. Tu tarea es crear advertencias claras y concisas para cada uno de estos tramos en el array 'customSegmentWarnings', indicando el nombre del tramo y su límite de velocidad.`;
            }

            const geographicalContext = `La ruta atraviesa las siguientes zonas y estados clave: ${[...new Set(intersectingRiskZones.map(z => `${z.name} en ${z.state}`))].join('; ')}.`;

            const prompt = `Actúa como un analista de seguridad y logística para CEMEX en México. Genera un informe para la ruta de ${originName} a ${destName}. Tus tareas son:
1.  **Seguridad (Tarea Principal y Crítica):**
    - **Contexto Geográfico:** ${geographicalContext}
    - **Tu Misión:** Debes realizar búsquedas en Google enfocadas en este contexto geográfico para encontrar noticias de la última semana sobre incidentes de seguridad (bloqueos, asaltos, condiciones peligrosas, etc.). Busca específicamente por los nombres de las carreteras, tramos y estados mencionados. Las alertas deben basarse en noticias reales y recientes.
    - **Fiabilidad:** Si, y solo si, después de buscar específicamente en estas zonas no encuentras NINGUNA noticia relevante de la última semana, el array 'alerts' DEBE contener un único string: "No se encontraron alertas noticiosas específicas para esta ruta en la última semana.". No inventes alertas.
2.  **Clima:** Obtén un pronóstico del clima para los próximos 5 días, comenzando hoy, para la ruta. Resume el pronóstico más relevante para el viaje en el array 'weatherForecast'.
3.  **Tramos Propios:** ${csvPromptSegment}
Tu respuesta DEBE ser un único objeto JSON válido, envuelto en un bloque de código JSON (entre \`\`\`json y \`\`\`). No incluyas ningún otro texto fuera de este bloque. La estructura del JSON debe ser:
{
  "overallRisk": "Bajo|Medio|Alto",
  "riskSummary": "Un resumen de una oración",
  "alerts": ["Alerta 1 basada en noticias", "Alerta 2", ...],
  "customSegmentWarnings": [{"name": "Nombre del tramo", "warning": "Límite de velocidad: 80 km/h"}, ...],
  "recommendations": ["Recomendación de seguridad 1", "Recomendación 2", ...],
  "weatherForecast": [{"day": "Lunes", "icon": "cloudy", "highTemp": "25°C", "lowTemp": "15°C", "condition": "Parcialmente nublado"}, ...]
}
Si no hay tramos propios en la ruta, el array 'customSegmentWarnings' debe estar vacío [].`;

            try {
                const { data, sources } = await callGeminiAPI(prompt);
                renderDashboard(route, riskDistances, data, sources);
            } catch(error: any) {
                modalBody.innerHTML = `<div class="col-span-1 md:col-span-3"><p class="text-red-500 text-center">No se pudo generar el dashboard de IA. Error: ${error.message}</p></div>`;
            }
            analysisInProgress = false;
            analyzeRouteBtn.disabled = false;
        });
    }
    
    async function generatePDF() {
        const downloadBtn = document.getElementById('download-pdf-btn') as HTMLButtonElement;
        const btnText = downloadBtn.querySelector('span');
        if (btnText) btnText.textContent = 'Generando...';
        downloadBtn.disabled = true;
    
        const mapElement = document.getElementById('map') as HTMLDivElement;
        const dashboardElement = document.getElementById('modal-body') as HTMLDivElement;
        const modalContentElement = document.querySelector('.modal-content') as HTMLDivElement;
        const originName = (document.getElementById('origin-select') as HTMLSelectElement).value;
        const destName = (document.getElementById('destination-select') as HTMLSelectElement).value;
    
        document.body.classList.add('pdf-capture-in-progress');
        const originalMapHeight = mapElement.style.height;
        const originalModalMaxHeight = modalContentElement.style.maxHeight;
        const originalModalOverflowY = modalContentElement.style.overflowY;
    
        try {
            // Adjust map size to Letter aspect ratio for better PDF fitting
            const mapWidth = mapElement.offsetWidth;
            const letterHeight = mapWidth * (11 / 8.5); // US Letter aspect ratio
            mapElement.style.height = `${letterHeight}px`;
            map.invalidateSize(true); // Force map to redraw with new dimensions
    
            // Wait a moment longer to ensure all vector layers (route, etc.) are rendered on the canvas
            await new Promise(resolve => setTimeout(resolve, 750)); 
    
            const mapCanvas = await html2canvas(mapElement, {
                useCORS: true, 
                logging: false,
                scale: 2
            });

            // Prepare modal for full content capture
            modalContentElement.style.maxHeight = 'none';
            modalContentElement.style.overflowY = 'visible';
            await new Promise(resolve => setTimeout(resolve, 50)); // Allow browser to reflow
            
            const dashboardCanvas = await html2canvas(dashboardElement, {
                logging: false,
                scale: 2
            });
    
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            
            // Page 1: Map
            const mapImgData = mapCanvas.toDataURL('image/png', 0.9);
            const mapPdfHeight = (mapCanvas.height * pdfWidth) / mapCanvas.width;
            pdf.text(`Mapa de Ruta: ${originName} a ${destName}`, 10, 10);
            pdf.addImage(mapImgData, 'PNG', 0, 15, pdfWidth, mapPdfHeight);
    
            // Page 2: Dashboard
            pdf.addPage();
            const dashboardImgData = dashboardCanvas.toDataURL('image/png', 0.9);
            const dashboardPdfHeight = (dashboardCanvas.height * (pdfWidth - 20)) / dashboardCanvas.width;
            pdf.text(`Dashboard de Análisis de Ruta`, 10, 10);
            pdf.addImage(dashboardImgData, 'PNG', 10, 15, pdfWidth - 20, dashboardPdfHeight);
            
            pdf.save(`Reporte_Ruta_${originName.replace(/\s/g, '_')}_a_${destName.replace(/\s/g, '_')}.pdf`);
    
        } catch (error) {
            console.error("Error al generar el PDF:", error);
            alert("No se pudo generar el PDF. Revise la consola para más detalles.");
        } finally {
            mapElement.style.height = originalMapHeight;
            map.invalidateSize(true);
            modalContentElement.style.maxHeight = originalModalMaxHeight;
            modalContentElement.style.overflowY = originalModalOverflowY;
            document.body.classList.remove('pdf-capture-in-progress');
            if (btnText) btnText.textContent = 'Exportar PDF';
            downloadBtn.disabled = false;
        }
    }

    function getWeatherIcon(condition: string): string {
        const conditionText = condition ? condition.toLowerCase() : 'despejado';
        const icons = {
            sun: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="a" x1="27.5" x2="36.5" y1="17.21" y2="32.79" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbbf24"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><circle cx="32" cy="25" r="9" fill="url(#a)" stroke="#fde047" stroke-miterlimit="10" stroke-width=".5"/><path fill="none" stroke="#fbbf24" stroke-linecap="round" stroke-miterlimit="10" stroke-width="3" d="M32 10.5v-4m-12.25 12.25-2.83-2.83m-4.42 12.08h-4m12.25 12.25-2.83 2.83m12.08 4.42v4m12.25-12.25 2.83 2.83m4.42-12.08h4m-12.25-12.25 2.83-2.83"><animateTransform attributeName="transform" dur="45s" repeatCount="indefinite" type="rotate" values="0 32 25; 360 32 25"/></path></svg>`,
            cloud: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-full h-full"><path fill="#94a3b8" d="M46.5 31.5h-.32a10.49 10.49 0 00-19.11-8.43A10.13 10.13 0 0023 18.5a10.49 10.49 0 00-10.17 9.25 10.23 10.23 0 00-1.09.2A8.5 8.5 0 0010 43.5H46.5a8.49 8.49 0 00.5-16.95Z"/></svg>`,
            'partly-cloudy': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-full h-full"><defs><linearGradient id="h" x1="27.5" x2="36.5" y1="17.21" y2="32.79" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fbbf24"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><circle cx="32" cy="25" r="9" fill="url(#h)" stroke="#fde047" stroke-miterlimit="10" stroke-width=".5"/><path fill="#94a3b8" d="M46.5 31.5h-.32a10.49 10.49 0 00-19.11-8.43A10.13 10.13 0 0023 18.5a10.49 10.49 0 00-10.17 9.25 10.23 10.23 0 00-1.09.2A8.5 8.5 0 0010 43.5H46.5a8.49 8.49 0 00.5-16.95Z"/><path fill="none" stroke="#fbbf24" stroke-linecap="round" stroke-miterlimit="10" stroke-width="3" d="M32 10.5v-4m-12.25 12.25-2.83-2.83m.01 24.16h-4m12.25 12.25-2.83 2.83m12.08 4.42v4m12.25-12.25 2.83 2.83m4.42-12.08h4"><animateTransform attributeName="transform" dur="45s" repeatCount="indefinite" type="rotate" values="0 32 25; 360 32 25"/></path></svg>`,
            rain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-full h-full"><path fill="#94a3b8" d="M46.5 31.5h-.32a10.49 10.49 0 00-19.11-8.43A10.13 10.13 0 0023 18.5a10.49 10.49 0 00-10.17 9.25 10.23 10.23 0 00-1.09.2A8.5 8.5 0 0010 43.5H46.5a8.49 8.49 0 00.5-16.95Z"/><path fill="none" stroke="#3b82f6" stroke-linecap="round" stroke-miterlimit="10" stroke-width="2" d="M24.26 49.56l-2.52 4.36m8.26-6.4l-2.52 4.36m8.26-6.4l-2.52 4.36"><animateTransform attributeName="transform" dur="0.7s" repeatCount="indefinite" type="translate" values="1 -5; -2 10"/><animate attributeName="opacity" dur="0.7s" repeatCount="indefinite" values="0;1;1;0"/></path></svg>`,
            storm: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="w-full h-full"><path fill="#4b5563" d="M46.5 31.5h-.32a10.49 10.49 0 00-19.11-8.43A10.13 10.13 0 0023 18.5a10.49 10.49 0 00-10.17 9.25 10.23 10.23 0 00-1.09.2A8.5 8.5 0 0010 43.5H46.5a8.49 8.49 0 00.5-16.95Z"/><path fill="#fde047" stroke="#f59e0b" stroke-miterlimit="10" d="m30.41 42.97-6.72 9.3 10.14-5.22-4.2-7.58h.81l-6.75 9.31 10.14-5.23-4.2-7.58h.81Z"><animate attributeName="opacity" dur="2s" repeatCount="indefinite" values="1; 1; 1; 1; 1; 1; 0.1; 1; 0.1; 1; 1; 0.1; 1; 0.1; 1"/></path></svg>`
        };
        
        if (conditionText.includes('parcialmente nublado') || conditionText.includes('partly cloudy')) return icons['partly-cloudy'];
        if (conditionText.includes('tormenta') || conditionText.includes('storm') || conditionText.includes('thunder')) return icons['storm'];
        if (conditionText.includes('lluvia') || conditionText.includes('rain') || conditionText.includes('llovizna') || conditionText.includes('drizzle')) return icons['rain'];
        if (conditionText.includes('sol') || conditionText.includes('sun') || conditionText.includes('despejado') || conditionText.includes('clear')) return icons['sun'];
        if (conditionText.includes('nube') || conditionText.includes('cloud') || conditionText.includes('nublado') || conditionText.includes('overcast')) return icons['cloud'];

        return icons['cloud'];
    }

    function renderDashboard(route: any, riskDistances: any, aiData: any, sources: any[]) {
        const totalDistance = route.summary.totalDistance / 1000;
        const totalTime = route.summary.totalTime;
        const hours = Math.floor(totalTime / 3600);
        const minutes = Math.floor((totalTime % 3600) / 60);

        const riskColorClass = aiData.overallRisk === 'Alto' ? 'text-red-500' : aiData.overallRisk === 'Medio' ? 'text-yellow-500' : 'text-green-500';

        let customWarningsHtml = '';
        if (aiData.customSegmentWarnings && aiData.customSegmentWarnings.length > 0) {
            customWarningsHtml = `
                <div class="dashboard-card md:col-span-3">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Advertencias de Tramos Propios</h3>
                    <ul class="space-y-2 text-sm">
                        ${aiData.customSegmentWarnings.map((warn: {name: string, warning: string}) => `
                            <li class="flex items-start">
                               <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 mr-2 text-red-600 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                               <span><strong>${warn.name}:</strong> ${warn.warning}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
        
        let sourcesHtml = '';
        if (sources && sources.length > 0 && !(aiData.alerts.length === 1 && aiData.alerts[0].includes("No se encontraron alertas"))) {
            sourcesHtml = `
                <div class="dashboard-card md:col-span-3">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Fuentes de Información</h3>
                    <ul class="space-y-2 text-sm">
                        ${sources.map((source: {uri: string, title: string}) => `
                            <li class="flex items-start">
                                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 mr-2 text-gray-400 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72"></path></svg>
                                <a href="${source.uri}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline break-all">
                                    ${source.title}
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }

        let weatherHtml = '';
        if (aiData.weatherForecast && Array.isArray(aiData.weatherForecast) && aiData.weatherForecast.length > 0) {
            weatherHtml = `
                <div class="dashboard-card md:col-span-3">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Pronóstico del Clima (Próximos 5 Días)</h3>
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                        ${aiData.weatherForecast.slice(0, 5).map((forecast: any) => `
                            <div class="p-2 bg-gray-100 rounded-lg flex flex-col h-full">
                                <p class="font-bold text-sm text-gray-800 text-center">${forecast.day}</p>
                                <div class="w-12 h-12 mx-auto my-1 flex-grow flex items-center justify-center">
                                    ${getWeatherIcon(forecast.condition || forecast.icon)}
                                </div>
                                <div class="text-center">
                                    <p class="text-lg font-semibold text-gray-900">${forecast.highTemp}</p>
                                    <p class="text-sm text-gray-500 -mt-1">${forecast.lowTemp}</p>
                                    <p class="text-xs text-gray-600 mt-1 capitalize truncate" title="${forecast.condition}">${forecast.condition}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        modalBody.innerHTML = `
            <div class="dashboard-card md:col-span-1 flex flex-col items-center justify-center text-center">
                <h3 class="text-sm font-semibold text-gray-500">Riesgo General</h3>
                <p class="text-3xl font-bold ${riskColorClass}">${aiData.overallRisk}</p>
                <p class="text-xs text-gray-500 mt-1">${aiData.riskSummary}</p>
            </div>
            <div class="dashboard-card md:col-span-1 flex flex-col items-center justify-center text-center">
                <h3 class="text-sm font-semibold text-gray-500">Distancia Total</h3>
                <p class="text-3xl font-bold text-gray-900">${totalDistance.toFixed(1)} <span class="text-lg">km</span></p>
            </div>
            <div class="dashboard-card md:col-span-1 flex flex-col items-center justify-center text-center">
                <h3 class="text-sm font-semibold text-gray-500">Tiempo Estimado</h3>
                <p class="text-3xl font-bold text-gray-900">${hours}h ${minutes}m</p>
            </div>
            <div class="dashboard-card md:col-span-2">
                 <h3 class="text-lg font-semibold text-gray-900 mb-2">Desglose de Ruta por Riesgo</h3>
                 <div class="h-64 relative">
                    <canvas id="risk-chart"></canvas>
                 </div>
            </div>
             <div class="dashboard-card md:col-span-1 flex flex-col">
                <h3 class="text-lg font-semibold text-gray-900 mb-2">Leyenda</h3>
                <div id="chart-legend" class="text-sm space-y-2"></div>
            </div>
            <div class="dashboard-card md:col-span-3">
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Alertas de la Semana</h3>
                <ul class="space-y-2 text-sm">
                    ${aiData.alerts.map((alert: string) => `
                        <li class="flex items-start"><svg class="w-5 h-5 mr-2 text-yellow-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg><span>${alert}</span></li>
                    `).join('')}
                </ul>
            </div>
            ${customWarningsHtml}
            <div class="dashboard-card md:col-span-3">
                <h3 class="text-lg font-semibold text-gray-900 mb-3">Protocolo de Seguridad Recomendado</h3>
                <ul class="space-y-2 text-sm">
                     ${aiData.recommendations.map((rec: string) => `
                        <li class="flex items-start"><svg class="w-5 h-5 mr-2 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><span>${rec}</span></li>
                    `).join('')}
                </ul>
            </div>
            ${weatherHtml}
            ${sourcesHtml}
        `;
        
        const chartCanvas = document.getElementById('risk-chart') as HTMLCanvasElement;
        const legendContainer = document.getElementById('chart-legend')!;

        const chartData = {
            labels: ['Riesgo Alto', 'Riesgo Medio', 'Riesgo Bajo', 'Seguro'],
            datasets: [{
                data: [riskDistances.Alto, riskDistances.Medio, riskDistances.Bajo, riskDistances.Seguro].map(d => d.toFixed(1)),
                backgroundColor: ['#ef4444', '#3b82f6', '#22c55e', '#6b7280'],
                borderColor: '#ffffff',
                borderWidth: 4,
                hoverOffset: 10
            }]
        };

        if (riskChart) {
            riskChart.destroy();
        }

        riskChart = new Chart(chartCanvas, {
            type: 'doughnut',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed !== null) {
                                    label += context.parsed + ' km';
                                }
                                return label;
                            }
                        }
                    }
                }
            }
        });

        chartData.labels.forEach((label, index) => {
            const km = chartData.datasets[0].data[index];
            if (parseFloat(km) > 0) {
                const color = chartData.datasets[0].backgroundColor[index];
                legendContainer.innerHTML += `
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <div class="w-4 h-4 rounded-full mr-2" style="background-color: ${color}"></div>
                            <span>${label}</span>
                        </div>
                        <span class="font-semibold">${km} km</span>
                    </div>
                `;
            }
        });

        const downloadPdfBtn = document.getElementById('download-pdf-btn');
        downloadPdfBtn?.addEventListener('click', generatePDF);
    }

    initialRender();
});