/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Text, Group, Circle, Rect } from 'react-konva';
import { 
  Router, 
  Network, 
  Monitor, 
  Server, 
  Plus, 
  Trash2, 
  Settings2, 
  Play, 
  Square,
  Zap,
  Pointer,
  Link as LinkIcon,
  X,
  Minus,
  Info,
  Laptop,
  Printer,
  Wifi,
  Cloud,
  Smartphone,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  Menu,
  Terminal,
  Box,
  Edit2,
  Type,
  Cpu,
  Home,
  Building2,
  Factory,
  Battery,
  Users,
  Layers,
  Phone,
  Radio,
  Shield,
  Activity,
  Settings,
  HardDrive,
  Undo,
  Redo,
  Map,
  Layout
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'motion/react';
import { DeviceConfigModal } from './components/DeviceConfigModal';
import { Device, DeviceType, Connection, DeviceTemplate, NetworkState, TextBox, Packet, Port, PortType, DeviceCategory, SimulationEvent } from './types';
import { cn } from './utils';

const DEVICE_TEMPLATES: DeviceTemplate[] = [
  // Network Devices
  { type: DeviceType.ROUTER, category: DeviceCategory.NETWORK, model: '1941', icon: Router, label: 'Router 1941', defaultName: 'Router' },
  { type: DeviceType.ROUTER, category: DeviceCategory.NETWORK, model: '2911', icon: Router, label: 'Router 2911', defaultName: 'Router' },
  { type: DeviceType.ROUTER, category: DeviceCategory.NETWORK, model: '2901', icon: Router, label: 'Router 2901', defaultName: 'Router' },
  { type: DeviceType.ROUTER, category: DeviceCategory.NETWORK, model: 'ISR4331', icon: Router, label: 'Router 4331', defaultName: 'Router' },
  { type: DeviceType.SWITCH, category: DeviceCategory.NETWORK, model: '2960', icon: Network, label: 'Switch 2960', defaultName: 'Switch' },
  { type: DeviceType.SWITCH, category: DeviceCategory.NETWORK, model: '3560', icon: Network, label: 'Switch 3560 (L3)', defaultName: 'Switch' },
  { type: DeviceType.SWITCH, category: DeviceCategory.NETWORK, model: '3650', icon: Network, label: 'Switch 3650 (PoE)', defaultName: 'Switch' },
  { type: DeviceType.HUB, category: DeviceCategory.NETWORK, model: 'Generic', icon: Layers, label: 'Hub', defaultName: 'Hub' },
  { type: DeviceType.WIRELESS, category: DeviceCategory.NETWORK, model: 'WRT300N', icon: Radio, label: 'Wireless Router', defaultName: 'Wireless' },
  { type: DeviceType.WIRELESS, category: DeviceCategory.NETWORK, model: 'LAP', icon: Wifi, label: 'Lightweight AP', defaultName: 'AP' },
  { type: DeviceType.SECURITY, category: DeviceCategory.NETWORK, model: 'ASA 5505', icon: Shield, label: 'Firewall', defaultName: 'Firewall' },
  
  // End Devices
  { type: DeviceType.PC, category: DeviceCategory.END_DEVICE, model: 'Generic', icon: Monitor, label: 'PC', defaultName: 'PC' },
  { type: DeviceType.LAPTOP, category: DeviceCategory.END_DEVICE, model: 'Generic', icon: Laptop, label: 'Laptop', defaultName: 'Laptop' },
  { type: DeviceType.SERVER, category: DeviceCategory.END_DEVICE, model: 'Generic', icon: Server, label: 'Server', defaultName: 'Server' },
  { type: DeviceType.SERVER, category: DeviceCategory.END_DEVICE, model: 'Web Server', icon: Server, label: 'Web Server', defaultName: 'WebServer' },
  { type: DeviceType.SERVER, category: DeviceCategory.END_DEVICE, model: 'Database', icon: Server, label: 'DB Server', defaultName: 'DBServer' },
  { type: DeviceType.PRINTER, category: DeviceCategory.END_DEVICE, model: 'Generic', icon: Printer, label: 'Printer', defaultName: 'Printer' },
  { type: DeviceType.IP_PHONE, category: DeviceCategory.END_DEVICE, model: '7960', icon: Phone, label: 'IP Phone', defaultName: 'Phone' },
  { type: DeviceType.PC, category: DeviceCategory.END_DEVICE, model: 'Tablet', icon: Smartphone, label: 'Tablet', defaultName: 'Tablet' },
  { type: DeviceType.PC, category: DeviceCategory.END_DEVICE, model: 'Smartphone', icon: Smartphone, label: 'Smartphone', defaultName: 'Smartphone' },
  
  // Components
  { type: DeviceType.BOARD, category: DeviceCategory.COMPONENT, model: 'MCU', icon: Cpu, label: 'MCU Board', defaultName: 'Board' },
  { type: DeviceType.ACTUATOR, category: DeviceCategory.COMPONENT, model: 'Generic', icon: Settings, label: 'Actuator', defaultName: 'Actuator' },
  { type: DeviceType.SENSOR, category: DeviceCategory.COMPONENT, model: 'Generic', icon: Activity, label: 'Sensor', defaultName: 'Sensor' },

  // Home
  { type: DeviceType.IOT_HOME, category: DeviceCategory.HOME, model: 'Thermostat', icon: Home, label: 'Thermostat', defaultName: 'HomeDevice' },
  { type: DeviceType.IOT_HOME, category: DeviceCategory.HOME, model: 'Light', icon: Zap, label: 'Smart Light', defaultName: 'HomeDevice' },
  { type: DeviceType.IOT_HOME, category: DeviceCategory.HOME, model: 'Fan', icon: Settings, label: 'Ceiling Fan', defaultName: 'HomeDevice' },
  { type: DeviceType.IOT_HOME, category: DeviceCategory.HOME, model: 'Door', icon: Shield, label: 'Smart Door', defaultName: 'HomeDevice' },

  // Smart City
  { type: DeviceType.IOT_CITY, category: DeviceCategory.SMART_CITY, model: 'Street Light', icon: Building2, label: 'Street Light', defaultName: 'CityDevice' },
  { type: DeviceType.IOT_CITY, category: DeviceCategory.SMART_CITY, model: 'Camera', icon: Monitor, label: 'CCTV', defaultName: 'CityDevice' },
  { type: DeviceType.IOT_CITY, category: DeviceCategory.SMART_CITY, model: 'Parking', icon: Box, label: 'Parking Sensor', defaultName: 'CityDevice' },

  // Industrial
  { type: DeviceType.IOT_INDUSTRIAL, category: DeviceCategory.INDUSTRIAL, model: 'Motor', icon: Factory, label: 'Industrial Motor', defaultName: 'IndDevice' },
  { type: DeviceType.IOT_INDUSTRIAL, category: DeviceCategory.INDUSTRIAL, model: 'Boiler', icon: HardDrive, label: 'Industrial Boiler', defaultName: 'IndDevice' },

  // Power Grid
  { type: DeviceType.IOT_POWER, category: DeviceCategory.POWER_GRID, model: 'Meter', icon: Battery, label: 'Smart Meter', defaultName: 'PowerDevice' },
  { type: DeviceType.IOT_POWER, category: DeviceCategory.POWER_GRID, model: 'Turbine', icon: Zap, label: 'Wind Turbine', defaultName: 'PowerDevice' },

  // Miscellaneous
  { type: DeviceType.MISC, category: DeviceCategory.MISC, model: 'Generic', icon: Box, label: 'Misc Item', defaultName: 'Misc' },

  // Multiuser
  { type: DeviceType.MULTIUSER, category: DeviceCategory.MULTIUSER, model: 'Generic', icon: Users, label: 'Multiuser', defaultName: 'Multiuser' },
  
  { type: DeviceType.CLOUD, category: DeviceCategory.NETWORK, model: 'Generic', icon: Cloud, label: 'Cloud', defaultName: 'Cloud' },
];

const ICON_SIZE = 48;

const CATEGORY_ICONS: Record<DeviceCategory, any> = {
  [DeviceCategory.NETWORK]: Network,
  [DeviceCategory.END_DEVICE]: Monitor,
  [DeviceCategory.COMPONENT]: Cpu,
  [DeviceCategory.CONNECTION]: LinkIcon,
  [DeviceCategory.MISC]: Layers,
  [DeviceCategory.MULTIUSER]: Users,
  [DeviceCategory.HOME]: Home,
  [DeviceCategory.SMART_CITY]: Building2,
  [DeviceCategory.INDUSTRIAL]: Factory,
  [DeviceCategory.POWER_GRID]: Battery,
};

const generatePorts = (type: DeviceType): Port[] => {
  const ports: Port[] = [];
  switch (type) {
    case DeviceType.ROUTER:
      ports.push({ id: uuidv4(), name: 'GigabitEthernet0/0', type: PortType.GIGABIT_ETHERNET, isConnected: false });
      ports.push({ id: uuidv4(), name: 'GigabitEthernet0/1', type: PortType.GIGABIT_ETHERNET, isConnected: false });
      ports.push({ id: uuidv4(), name: 'Serial0/0/0', type: PortType.SERIAL, isConnected: false });
      ports.push({ id: uuidv4(), name: 'Serial0/0/1', type: PortType.SERIAL, isConnected: false });
      break;
    case DeviceType.SWITCH:
      for (let i = 1; i <= 24; i++) {
        ports.push({ id: uuidv4(), name: `FastEthernet0/${i}`, type: PortType.FAST_ETHERNET, isConnected: false });
      }
      ports.push({ id: uuidv4(), name: 'GigabitEthernet0/1', type: PortType.GIGABIT_ETHERNET, isConnected: false });
      ports.push({ id: uuidv4(), name: 'GigabitEthernet0/2', type: PortType.GIGABIT_ETHERNET, isConnected: false });
      break;
    case DeviceType.HUB:
      for (let i = 1; i <= 6; i++) {
        ports.push({ id: uuidv4(), name: `Port ${i}`, type: PortType.ETHERNET, isConnected: false });
      }
      break;
    case DeviceType.PC:
    case DeviceType.SERVER:
    case DeviceType.LAPTOP:
    case DeviceType.PRINTER:
    case DeviceType.IP_PHONE:
      ports.push({ id: uuidv4(), name: 'FastEthernet0', type: PortType.FAST_ETHERNET, isConnected: false });
      break;
    case DeviceType.WIRELESS:
      ports.push({ id: uuidv4(), name: 'Internet', type: PortType.GIGABIT_ETHERNET, isConnected: false });
      for (let i = 1; i <= 4; i++) {
        ports.push({ id: uuidv4(), name: `Ethernet${i}`, type: PortType.ETHERNET, isConnected: false });
      }
      break;
    case DeviceType.CLOUD:
      for (let i = 0; i < 8; i++) {
        ports.push({ id: uuidv4(), name: `Ethernet${i}`, type: PortType.ETHERNET, isConnected: false });
      }
      break;
    case DeviceType.BOARD:
      ports.push({ id: uuidv4(), name: 'Ethernet0', type: PortType.ETHERNET, isConnected: false });
      ports.push({ id: uuidv4(), name: 'Digital0', type: PortType.ETHERNET, isConnected: false });
      break;
    case DeviceType.IOT_HOME:
    case DeviceType.IOT_CITY:
    case DeviceType.IOT_INDUSTRIAL:
    case DeviceType.IOT_POWER:
      ports.push({ id: uuidv4(), name: 'FastEthernet0', type: PortType.FAST_ETHERNET, isConnected: false });
      break;
    default:
      ports.push({ id: uuidv4(), name: 'Ethernet0', type: PortType.ETHERNET, isConnected: false });
  }
  return ports;
};

export default function App() {
  const [state, setState] = useState<NetworkState>({
    devices: [],
    connections: [],
    textBoxes: [],
    packets: [],
    selectedDeviceIds: [],
    selectedConnectionId: null,
    selectedTextBoxId: null,
    isSimulating: false,
    simMode: 'realtime',
    viewMode: 'logical',
    eventList: [],
  });

  const [selectionBox, setSelectionBox] = useState<{ start: { x: number, y: number }, end: { x: number, y: number } } | null>(null);
  const [hoveredDeviceId, setHoveredDeviceId] = useState<string | null>(null);
  const [bootingDevices, setBootingDevices] = useState<Set<string>>(new Set());
  const [blink, setBlink] = useState(true);
  const [history, setHistory] = useState<NetworkState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const getCursor = () => {
    if (state.isSimulating) return 'wait';
    switch (tool) {
      case 'connect': return 'crosshair';
      case 'delete': return 'not-allowed';
      case 'text': return 'text';
      case 'select': return state.selectedDeviceIds.length > 0 ? 'grabbing' : 'grab';
      default: return 'default';
    }
  };

  const pushToHistory = (newState: NetworkState) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(newState))); // Deep clone
    if (newHistory.length > 50) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const nextIndex = historyIndex - 1;
      setHistoryIndex(nextIndex);
      setState(JSON.parse(JSON.stringify(history[nextIndex])));
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setState(JSON.parse(JSON.stringify(history[nextIndex])));
    }
  };

  useEffect(() => {
    if (history.length === 0) {
      setHistory([JSON.parse(JSON.stringify(state))]);
      setHistoryIndex(0);
    }
  }, []);

  const [canDragDeviceId, setCanDragDeviceId] = useState<string | null>(null);
  const lastSavedState = useRef<string>('');
  
  useEffect(() => {
    // Only save to history if not currently dragging or simulating
    if (canDragDeviceId || state.isSimulating) return;

    const structuralState = JSON.stringify({
      devices: state.devices,
      connections: state.connections,
      textBoxes: state.textBoxes
    });
    
    if (structuralState !== lastSavedState.current) {
      if (lastSavedState.current !== '') {
        pushToHistory(state);
      }
      lastSavedState.current = structuralState;
    }
  }, [state.devices, state.connections, state.textBoxes, canDragDeviceId, state.isSimulating]);

  const [tool, setTool] = useState<'select' | 'connect' | 'delete' | 'text'>('select');
  const [activeCategory, setActiveCategory] = useState<DeviceCategory>(DeviceCategory.NETWORK);
  const [cableType, setCableType] = useState<'STRAIGHT_THROUGH' | 'CROSS_OVER' | 'CONSOLE' | 'FIBER' | 'SERIAL' | 'COAXIAL'>('STRAIGHT_THROUGH');
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);
  const [logs, setLogs] = useState<{ id: string; message: string; type: 'info' | 'success' | 'error' }[]>([]);
  const stageRef = useRef<any>(null);

  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, deviceId?: string } | null>(null);
  const [lastDist, setLastDist] = useState(0);
  const [dashOffset, setDashOffset] = useState(0);
  const [renamingDeviceId, setRenamingDeviceId] = useState<string | null>(null);
  const [editingTextBoxId, setEditingTextBoxId] = useState<string | null>(null);
  const [portSelectionModal, setPortSelectionModal] = useState<{ fromId: string, toId: string } | null>(null);
  const [selectedPorts, setSelectedPorts] = useState<{ fromPortId?: string, toPortId?: string }>({});
  const simulationTimeouts = useRef<any[]>([]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      const sidebarWidth = (!mobile) ? 256 : 0;
      const propertyWidth = (!mobile && state.selectedDeviceIds.length === 1) ? 320 : 0;
      
      setDimensions({
        width: window.innerWidth - sidebarWidth - propertyWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial call
    return () => window.removeEventListener('resize', handleResize);
  }, [state.selectedDeviceIds]);

  useEffect(() => {
    const interval = setInterval(() => setBlink(prev => !prev), 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        // Don't delete if we're typing in a terminal or input
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

        if (state.selectedDeviceIds.length > 0) {
          const idsToDelete = state.selectedDeviceIds;
          const connectionsToDelete = state.connections.filter(c => idsToDelete.includes(c.fromId) || idsToDelete.includes(c.toId));
          
          setState(prev => ({
            ...prev,
            devices: prev.devices.filter(d => !idsToDelete.includes(d.id)).map(d => {
              const relevantConns = connectionsToDelete.filter(c => (c.fromId === d.id && idsToDelete.includes(c.toId)) || (c.toId === d.id && idsToDelete.includes(c.fromId)));
              if (relevantConns.length > 0) {
                return {
                  ...d,
                  ports: d.ports.map(p => {
                    if (relevantConns.some(c => c.fromPortId === p.id || c.toPortId === p.id)) {
                      return { ...p, isConnected: false };
                    }
                    return p;
                  })
                };
              }
              return d;
            }),
            connections: prev.connections.filter(c => !idsToDelete.includes(c.fromId) && !idsToDelete.includes(c.toId)),
            selectedDeviceIds: [],
          }));
          addLog(`Deleted ${idsToDelete.length} devices`, 'info');
        } else if (state.selectedConnectionId) {
          deleteConnection(state.selectedConnectionId);
          setState(prev => ({ ...prev, selectedConnectionId: null }));
        } else if (state.selectedTextBoxId) {
          setState(prev => ({
            ...prev,
            textBoxes: prev.textBoxes.filter(t => t.id !== state.selectedTextBoxId),
            selectedTextBoxId: null
          }));
          addLog(`Deleted text box`, 'info');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history]);

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setLogs(prev => [{ id: uuidv4(), message, type }, ...prev].slice(0, 50));
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = stageRef.current;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    
    // Limit scale
    const limitedScale = Math.max(0.2, Math.min(newScale, 3));

    setStageScale(limitedScale);
    setStagePos({
      x: pointer.x - mousePointTo.x * limitedScale,
      y: pointer.y - mousePointTo.y * limitedScale,
    });
  };

  const getDistance = (p1: { x: number, y: number }, p2: { x: number, y: number }) => {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
  };

  const getCenter = (p1: { x: number, y: number }, p2: { x: number, y: number }) => {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2,
    };
  };

  const handleTouchStart = (e: any) => {
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    if (touch1 && touch2) {
      const dist = getDistance(
        { x: touch1.clientX, y: touch1.clientY },
        { x: touch2.clientX, y: touch2.clientY }
      );
      setLastDist(dist);
    }
  };

  const handleTouchMove = (e: any) => {
    e.evt.preventDefault();
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    if (touch1 && touch2) {
      const stage = stageRef.current;
      const oldScale = stage.scaleX();

      const p1 = { x: touch1.clientX, y: touch1.clientY };
      const p2 = { x: touch2.clientX, y: touch2.clientY };

      const dist = getDistance(p1, p2);
      const center = getCenter(p1, p2);

      // Adjust center for stage position
      const stageBox = stage.container().getBoundingClientRect();
      const relativeCenter = {
        x: center.x - stageBox.left,
        y: center.y - stageBox.top,
      };

      const mousePointTo = {
        x: (relativeCenter.x - stage.x()) / oldScale,
        y: (relativeCenter.y - stage.y()) / oldScale,
      };

      const newScale = oldScale * (dist / lastDist);
      const limitedScale = Math.max(0.2, Math.min(newScale, 3));

      setStageScale(limitedScale);
      setStagePos({
        x: relativeCenter.x - mousePointTo.x * limitedScale,
        y: relativeCenter.y - mousePointTo.y * limitedScale,
      });
      setLastDist(dist);
    } else if (connectingFrom) {
      const stage = e.target.getStage();
      const pointer = stage?.getPointerPosition();
      if (pointer) {
        setMousePos({
          x: (pointer.x - stagePos.x) / stageScale,
          y: (pointer.y - stagePos.y) / stageScale
        });
      }
    }
  };

  const handleStageMouseDown = (e: any) => {
    if (e.target === e.target.getStage()) {
      if (tool === 'select') {
        const stage = e.target.getStage();
        const pointer = stage.getPointerPosition();
        setSelectionBox({ start: pointer, end: pointer });
        setState(prev => ({ ...prev, selectedDeviceIds: [], selectedConnectionId: null, selectedTextBoxId: null }));
      } else {
        setState(prev => ({ ...prev, selectedDeviceIds: [], selectedConnectionId: null, selectedTextBoxId: null }));
      }
    }
  };

  const handleStageMouseMove = (e: any) => {
    if (selectionBox) {
      const stage = e.target.getStage();
      const pointer = stage.getPointerPosition();
      setSelectionBox(prev => prev ? { ...prev, end: pointer } : null);
    }
  };

  const handleStageMouseUp = () => {
    if (selectionBox) {
      const stage = stageRef.current;
      const { start, end } = selectionBox;
      if (!start || !end) return;
      
      // Calculate selection area in world coordinates
      const x1 = (Math.min(start.x, end.x) - stagePos.x) / stageScale;
      const y1 = (Math.min(start.y, end.y) - stagePos.y) / stageScale;
      const x2 = (Math.max(start.x, end.x) - stagePos.x) / stageScale;
      const y2 = (Math.max(start.y, end.y) - stagePos.y) / stageScale;

      const selectedIds = state.devices
        .filter(d => d.x >= x1 && d.x <= x2 && d.y >= y1 && d.y <= y2)
        .map(d => d.id);

      setState(prev => ({ ...prev, selectedDeviceIds: selectedIds }));
      setSelectionBox(null);
    }
  };

  const handleStageClick = (e: any) => {
    if (e.target === e.target.getStage()) {
      if (tool === 'text') {
        const stage = e.target.getStage();
        const pointer = stage.getPointerPosition();
        const x = (pointer.x - stagePos.x) / stageScale;
        const y = (pointer.y - stagePos.y) / stageScale;
        
        const newTextBox: TextBox = {
          id: uuidv4(),
          text: 'Double click to edit',
          x,
          y,
          fontSize: 14,
          color: '#ffffff'
        };
        
        setState(prev => ({
          ...prev,
          textBoxes: [...prev.textBoxes, newTextBox],
          selectedTextBoxId: newTextBox.id,
          selectedDeviceIds: [],
          selectedConnectionId: null
        }));
        setEditingTextBoxId(newTextBox.id);
        return;
      }
      
      setState(prev => ({ ...prev, selectedDeviceIds: [], selectedConnectionId: null, selectedTextBoxId: null }));
      setConnectingFrom(null);
      setMousePos(null);
      setContextMenu(null);
      setRenamingDeviceId(null);
      setEditingTextBoxId(null);
    }
  };

  const handleTextBoxClick = (id: string) => {
    if (tool === 'delete') {
      setState(prev => ({
        ...prev,
        textBoxes: prev.textBoxes.filter(t => t.id !== id),
        selectedTextBoxId: prev.selectedTextBoxId === id ? null : prev.selectedTextBoxId,
      }));
      addLog(`Deleted text box`, 'info');
      return;
    }
    setState(prev => ({ ...prev, selectedTextBoxId: id, selectedDeviceIds: [], selectedConnectionId: null }));
  };

  const handleTextBoxDragEnd = (id: string, e: any) => {
    const x = e.target.x();
    const y = e.target.y();
    setState(prev => ({
      ...prev,
      textBoxes: prev.textBoxes.map(t => t.id === id ? { ...t, x, y } : t),
    }));
  };

  const handleDeviceContextMenu = (e: any, id: string) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const pointer = stage.getPointerPosition();
    setContextMenu({ x: pointer.x, y: pointer.y, deviceId: id });
  };

  const handleAddDevice = (template: DeviceTemplate) => {
    const id = uuidv4();
    const stage = stageRef.current;
    
    // Calculate center of visible area
    let centerX = 100 + Math.random() * 200;
    let centerY = 100 + Math.random() * 200;

    if (stage) {
      centerX = (dimensions.width / 2 - stagePos.x) / stageScale;
      centerY = (dimensions.height / 2 - stagePos.y) / stageScale;
    }

    const newDevice: Device = {
      id,
      type: template.type,
      model: template.model,
      name: `${template.defaultName} ${state.devices.filter(d => d.type === template.type).length + 1}`,
      x: centerX + (Math.random() - 0.5) * 40,
      y: centerY + (Math.random() - 0.5) * 40,
      ipAddress: template.type === DeviceType.PC || template.type === DeviceType.SERVER || template.type === DeviceType.LAPTOP ? `192.168.1.${state.devices.length + 10}` : undefined,
      subnetMask: '255.255.255.0',
      ports: generatePorts(template.type),
      terminalMode: 'user',
      bootTextShown: false,
    };
    setState(prev => ({ 
      ...prev, 
      devices: [...prev.devices, newDevice],
      selectedDeviceIds: [id] // Auto-select for immediate dragging
    }));
    
    setBootingDevices(prev => new Set(prev).add(id));
    setTimeout(() => {
      setBootingDevices(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      addLog(`${newDevice.name} has finished booting`, 'success');
    }, 4000);

    addLog(`Added ${newDevice.name} (${template.model || 'Generic'})`, 'info');
  };

  const processCommand = (deviceId: string, command: string) => {
    if (bootingDevices.has(deviceId)) {
      return 'System is booting... [####################] 100%\nPOST (Power On Self Test) in progress...\nInitializing hardware...';
    }
    
    const device = state.devices.find(d => d.id === deviceId);
    if (!device) return '';

    const cmd = command.toLowerCase().trim();
    let output = '';
    const hostname = device.name || 'Router';
    let newMode = device.terminalMode || 'user';
    let bootTextShown = device.bootTextShown;

    // Handle initial return if boot text not shown
    if (!bootTextShown && command === '') {
      bootTextShown = true;
      output = ''; // Just clear the boot prompt
    } else if (!bootTextShown) {
      // If they type something before pressing return
      bootTextShown = true;
    }

    if (cmd === 'help' || cmd === '?') {
      if (newMode === 'user') {
        output = 'Available commands: enable, exit, logout, ping, show, help';
      } else if (newMode === 'enable') {
        output = 'Available commands: configure terminal, disable, exit, logout, ping, show, write, reload, help';
      } else if (newMode === 'config') {
        output = 'Available commands: hostname, interface, ip address, no, exit, end, help';
      }
    } else if (cmd === 'enable' || cmd === 'en') {
      if (newMode === 'user') newMode = 'enable';
      output = '';
    } else if (cmd === 'disable') {
      if (newMode === 'enable') newMode = 'user';
      output = '';
    } else if (cmd === 'configure terminal' || cmd === 'conf t') {
      if (newMode === 'enable') {
        newMode = 'config';
        output = 'Enter configuration commands, one per line. End with CNTL/Z.';
      } else {
        output = '% Invalid input detected at \'^\' marker.';
      }
    } else if (cmd === 'exit') {
      if (newMode === 'config') newMode = 'enable';
      else if (newMode === 'enable') newMode = 'user';
      else output = 'Connection closed';
    } else if (cmd === 'end' || cmd === 'ctrl+z') {
      if (newMode === 'config') newMode = 'enable';
    } else if (cmd.startsWith('hostname ')) {
      if (newMode === 'config') {
        const newName = command.split(' ')[1];
        if (newName) {
          updateDevice(deviceId, { name: newName });
          output = '';
        }
      } else {
        output = '% Invalid input detected at \'^\' marker.';
      }
    } else if (cmd.startsWith('ip address')) {
      if (newMode === 'config') {
        const parts = cmd.split(' ');
        if (parts.length >= 4) {
          const ip = parts[2];
          const mask = parts[3];
          updateDevice(deviceId, { ipAddress: ip, subnetMask: mask });
          output = '';
        } else {
          output = 'Usage: ip address <ip> <maskSubnet>';
        }
      } else {
        output = '% Invalid input detected at \'^\' marker.';
      }
    } else if (cmd === 'show ip interface brief' || cmd === 'sh ip int br') {
      const header = 'Interface    IP-Address      OK? Method Status                Protocol\n';
      const portLines = device.ports.map(p => {
        const ip = p.id === 'Fa0' ? (device.ipAddress || 'unassigned') : 'unassigned';
        return `${p.name.padEnd(12)} ${ip.padEnd(15)} YES manual up                    up`;
      }).join('\n');
      output = header + portLines;
    } else if (cmd === 'show running-config' || cmd === 'sh run') {
      if (newMode !== 'user') {
        const interfaceConfigs = device.ports.map(p => {
          const ip = p.id === 'Fa0' ? (device.ipAddress || 'unassigned') : 'unassigned';
          const mask = p.id === 'Fa0' ? (device.subnetMask || '255.255.255.0') : '255.255.255.0';
          return `interface ${p.name}\n ip address ${ip} ${mask}\n duplex auto\n speed auto\n!`;
        }).join('\n');
        output = `Building configuration...\n\nCurrent configuration :\n!\nversion 15.1\nservice timestamps debug datetime msec\nservice timestamps log datetime msec\nno service password-encryption\n!\nhostname ${hostname}\n!\n${interfaceConfigs}\n!\nend`;
      } else {
        output = '% Invalid input detected at \'^\' marker.';
      }
    } else if (cmd === 'write memory' || cmd === 'wr' || cmd === 'copy run start') {
      if (newMode !== 'user') {
        output = 'Building configuration...\n[OK]';
      } else {
        output = '% Invalid input detected at \'^\' marker.';
      }
    } else if (cmd === 'reload') {
      if (newMode !== 'user') {
        output = 'System configuration has been modified. Save? [yes/no]:';
        // In a real sim we'd trigger a reboot here
      } else {
        output = '% Invalid input detected at \'^\' marker.';
      }
    } else if (cmd.startsWith('ping')) {
      const targetIp = cmd.split(' ')[1];
      if (!targetIp) {
        output = 'Usage: ping <ip>';
      } else {
        const target = state.devices.find(d => d.ipAddress === targetIp);
        if (target) {
          output = `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${targetIp}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms`;
        } else {
          output = `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${targetIp}, timeout is 2 seconds:\n.....\nSuccess rate is 0 percent (0/5)`;
        }
      }
    } else if (cmd === 'no shutdown' || cmd === 'no sh') {
      output = '';
    } else if (cmd === '') {
      output = '';
    } else {
      output = `% Unknown command or computer name, or unable to find computer address`;
    }

    setState(prev => ({
      ...prev,
      devices: prev.devices.map(d => 
        d.id === deviceId 
          ? { 
              ...d, 
              terminalHistory: [...(d.terminalHistory || []), { command, output }],
              terminalMode: newMode,
              bootTextShown: bootTextShown
            } 
          : d
      )
    }));
  };

  const handleDeviceClick = (id: string, isShiftKey = false) => {
    if (tool === 'delete') {
      const connectionsToDelete = state.connections.filter(c => c.fromId === id || c.toId === id);
      
      setState(prev => ({
        ...prev,
        devices: prev.devices.filter(d => d.id !== id).map(d => {
          const relevantConns = connectionsToDelete.filter(c => (c.fromId === d.id && c.toId === id) || (c.toId === d.id && c.fromId === id));
          if (relevantConns.length > 0) {
            return {
              ...d,
              ports: d.ports.map(p => {
                if (relevantConns.some(c => c.fromPortId === p.id || c.toPortId === p.id)) {
                  return { ...p, isConnected: false };
                }
                return p;
              })
            };
          }
          return d;
        }),
        connections: prev.connections.filter(c => c.fromId !== id && c.toId !== id),
        selectedDeviceIds: prev.selectedDeviceIds.filter(sid => sid !== id),
      }));
      addLog(`Deleted device`, 'info');
      return;
    }

    if (tool === 'connect') {
      if (!connectingFrom) {
        setConnectingFrom(id);
        addLog(`Select destination device to connect`, 'info');
      } else if (connectingFrom !== id) {
        setPortSelectionModal({ fromId: connectingFrom, toId: id });
        setSelectedPorts({});
        setConnectingFrom(null);
      }
      return;
    }

    if (tool === 'select') {
      setState(prev => {
        let newSelectedIds = [...prev.selectedDeviceIds];
        if (isShiftKey) {
          if (newSelectedIds.includes(id)) {
            newSelectedIds = newSelectedIds.filter(sid => sid !== id);
          } else {
            newSelectedIds.push(id);
          }
        } else {
          newSelectedIds = [id];
        }
        return { ...prev, selectedDeviceIds: newSelectedIds, selectedConnectionId: null, selectedTextBoxId: null };
      });
    }
  };

  const deleteConnection = (id: string) => {
    const conn = state.connections.find(c => c.id === id);
    if (!conn) return;

    setState(prev => ({
      ...prev,
      connections: prev.connections.filter(c => c.id !== id),
      selectedConnectionId: prev.selectedConnectionId === id ? null : prev.selectedConnectionId,
      devices: prev.devices.map(d => {
        if (d.id === conn.fromId) {
          return {
            ...d,
            ports: d.ports.map(p => p.id === conn.fromPortId ? { ...p, isConnected: false } : p)
          };
        }
        if (d.id === conn.toId) {
          return {
            ...d,
            ports: d.ports.map(p => p.id === conn.toPortId ? { ...p, isConnected: false } : p)
          };
        }
        return d;
      })
    }));
    addLog(`Deleted connection`, 'info');
  };

  const handleDragEnd = (id: string, e: any) => {
    setState(prev => ({
      ...prev,
      devices: prev.devices.map(d => {
        if (prev.selectedDeviceIds.includes(d.id)) {
          return { 
            ...d, 
            x: Math.round(d.x / 25) * 25, 
            y: Math.round(d.y / 25) * 25 
          };
        }
        return d;
      }),
    }));
  };

  const updateDevice = (id: string, updates: Partial<Device>) => {
    setState(prev => ({
      ...prev,
      devices: prev.devices.map(d => d.id === id ? { ...d, ...updates } : d),
    }));
  };

  const selectedDevice = state.devices.find(d => d.id === state.selectedDeviceIds[0]);
  const selectedTextBox = state.textBoxes.find(t => t.id === state.selectedTextBoxId);

  useEffect(() => {
    let animationFrame: number;
    
    if (state.isSimulating) {
      const animate = () => {
        setDashOffset(prev => (prev + 1) % 100);
        
        if (state.packets.length > 0) {
          setState(prev => {
            const updatedPackets = prev.packets.map(p => ({
              ...p,
              progress: Math.min(p.progress + 0.02, 1)
            })).filter(p => p.progress < 1);
            
            return {
              ...prev,
              packets: updatedPackets,
              isSimulating: updatedPackets.length > 0 || prev.isSimulating
            };
          });
        }
        animationFrame = requestAnimationFrame(animate);
      };
      animationFrame = requestAnimationFrame(animate);
    }
    
    return () => cancelAnimationFrame(animationFrame);
  }, [state.isSimulating, state.packets.length]);

  const stopSimulation = () => {
    simulationTimeouts.current.forEach(clearTimeout);
    simulationTimeouts.current = [];
    setState(prev => ({ ...prev, isSimulating: false, packets: [], eventList: [] }));
    addLog("Simulation stopped manually", "info");
  };

  const runPing = () => {
    if (state.devices.length < 2) {
      addLog("Need at least 2 devices to simulate", "error");
      return;
    }

    // Find the first connection to simulate
    const connection = state.connections[0];

    if (!connection) {
      addLog("No connections found to simulate. Connect two devices first.", "error");
      return;
    }

    const fromDevice = state.devices.find(d => d.id === connection.fromId);
    const toDevice = state.devices.find(d => d.id === connection.toId);

    if (!fromDevice || !toDevice) {
      addLog("Connection error: Device not found", "error");
      return;
    }
    
    addLog(`Simulating traffic between ${fromDevice.name} and ${toDevice.name}...`, "info");
    
    const initialEvent: SimulationEvent = {
      id: uuidv4(),
      time: new Date().toLocaleTimeString(),
      lastDevice: '-',
      atDevice: fromDevice.name,
      type: 'ICMP',
      info: 'Echo Request'
    };

    setState(prev => ({ 
      ...prev, 
      isSimulating: true,
      eventList: [initialEvent]
    }));

    // Send Request
    const requestPacket: Packet = {
      id: uuidv4(),
      fromId: fromDevice.id,
      toId: toDevice.id,
      progress: 0,
      type: 'REQUEST'
    };

    setState(prev => ({ ...prev, packets: [requestPacket] }));

    const t1 = setTimeout(() => {
      addLog("Packet received by destination", "info");
      
      const receiveEvent: SimulationEvent = {
        id: uuidv4(),
        time: new Date().toLocaleTimeString(),
        lastDevice: fromDevice.name,
        atDevice: toDevice.name,
        type: 'ICMP',
        info: 'Echo Request Received'
      };

      const replyEvent: SimulationEvent = {
        id: uuidv4(),
        time: new Date().toLocaleTimeString(),
        lastDevice: '-',
        atDevice: toDevice.name,
        type: 'ICMP',
        info: 'Echo Reply'
      };

      setState(prev => ({ 
        ...prev, 
        eventList: [...prev.eventList, receiveEvent, replyEvent]
      }));

      // Send Reply
      const replyPacket: Packet = {
        id: uuidv4(),
        fromId: toDevice.id,
        toId: fromDevice.id,
        progress: 0,
        type: 'REPLY'
      };
      
      setState(prev => ({ ...prev, packets: [replyPacket] }));
      
      const t2 = setTimeout(() => {
        addLog("Reply received by source", "success");
        
        const finalEvent: SimulationEvent = {
          id: uuidv4(),
          time: new Date().toLocaleTimeString(),
          lastDevice: toDevice.name,
          atDevice: fromDevice.name,
          type: 'ICMP',
          info: 'Echo Reply Received'
        };

        setState(prev => ({ 
          ...prev, 
          isSimulating: false, 
          packets: [],
          eventList: [...prev.eventList, finalEvent]
        }));
        simulationTimeouts.current = [];
      }, 1500);
      
      simulationTimeouts.current.push(t2);
    }, 1500);

    simulationTimeouts.current.push(t1);
  };

  const finalizeConnection = () => {
    if (!portSelectionModal || !selectedPorts.fromPortId || !selectedPorts.toPortId) return;

    const fromDevice = state.devices.find(d => d.id === portSelectionModal.fromId);
    const toDevice = state.devices.find(d => d.id === portSelectionModal.toId);

    if (!fromDevice || !toDevice) return;

    const newConnection: Connection = {
      id: uuidv4(),
      fromId: portSelectionModal.fromId,
      toId: portSelectionModal.toId,
      fromPortId: selectedPorts.fromPortId,
      toPortId: selectedPorts.toPortId,
      type: cableType,
    };

    setState(prev => ({
      ...prev,
      connections: [...prev.connections, newConnection],
      devices: prev.devices.map(d => {
        if (d.id === portSelectionModal.fromId) {
          return {
            ...d,
            ports: d.ports.map(p => p.id === selectedPorts.fromPortId ? { ...p, isConnected: true } : p)
          };
        }
        if (d.id === portSelectionModal.toId) {
          return {
            ...d,
            ports: d.ports.map(p => p.id === selectedPorts.toPortId ? { ...p, isConnected: true } : p)
          };
        }
        return d;
      })
    }));

    addLog(`Connected ${fromDevice.name} to ${toDevice.name}`, 'success');
    setPortSelectionModal(null);
    setSelectedPorts({});
  };

  return (
    <div className="flex h-screen w-full bg-[#1a1a1a] text-white font-sans overflow-hidden flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#242424] border-b border-white/10 z-50">
        <div className="flex items-center gap-2">
          <Zap className="text-emerald-400 w-5 h-5" />
          <span className="font-bold tracking-tight">NetSim Pro</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsConsoleOpen(!isConsoleOpen)}
            className={cn("p-2 rounded-lg transition-colors", isConsoleOpen ? "bg-emerald-500/20 text-emerald-400" : "text-white/60")}
          >
            <Terminal size={20} />
          </button>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-white/60 hover:text-white transition-colors"
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Sidebar - Toolset (Drawer on Mobile) */}
      <AnimatePresence>
        {(isSidebarOpen || !isMobile) && (
          <motion.div 
            initial={isMobile ? { x: -280 } : false}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className={cn(
              "w-64 border-r border-white/10 bg-[#242424] flex flex-col z-[60]",
              isMobile ? "fixed inset-y-0 left-0 shadow-2xl" : "relative"
            )}
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <Zap className="text-emerald-400 w-6 h-6" />
                  NetSim Pro
                </h1>
                <p className="text-xs text-white/40 mt-1 italic font-serif">Network Design Studio</p>
              </div>
              {isMobile && (
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-white/40">
                  <X size={20} />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <section className="hidden md:block">
                <h2 className="text-[10px] uppercase tracking-widest text-white/30 font-semibold mb-3">Tools</h2>
                <div className="grid grid-cols-4 gap-2">
                  <button 
                    onClick={() => { setTool('select'); setConnectingFrom(null); setActiveCategory(DeviceCategory.NETWORK); }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2 rounded-lg transition-all border border-transparent min-h-[44px]",
                      tool === 'select' && activeCategory !== DeviceCategory.CONNECTION ? "bg-blue-500/20 border-blue-500/50 text-blue-400" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <Pointer size={18} />
                    <span className="text-[10px] mt-1">Select</span>
                  </button>
                  <button 
                    onClick={() => { setTool('connect'); setConnectingFrom(null); setActiveCategory(DeviceCategory.CONNECTION); }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2 rounded-lg transition-all border border-transparent min-h-[44px]",
                      tool === 'connect' || activeCategory === DeviceCategory.CONNECTION ? "bg-blue-500/20 border-blue-500/50 text-blue-400" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <LinkIcon size={18} />
                    <span className="text-[10px] mt-1">Link</span>
                  </button>
                  <button 
                    onClick={() => { setTool('delete'); setConnectingFrom(null); }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2 rounded-lg transition-all border border-transparent min-h-[44px]",
                      tool === 'delete' ? "bg-red-500/20 border-red-500/50 text-red-400" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <Trash2 size={18} />
                    <span className="text-[10px] mt-1">Delete</span>
                  </button>
                  <button 
                    onClick={() => { setTool('text'); setConnectingFrom(null); }}
                    className={cn(
                      "flex flex-col items-center justify-center p-2 rounded-lg transition-all border border-transparent min-h-[44px]",
                      tool === 'text' ? "bg-purple-500/20 border-purple-500/50 text-purple-400" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <Type size={18} />
                    <span className="text-[10px] mt-1">Text</span>
                  </button>
                </div>
              </section>

              {/* Removed redundant cable type section */}

              <section>
                <h2 className="text-[10px] uppercase tracking-widest text-white/30 font-semibold mb-3">Device Categories</h2>
                <div className="grid grid-cols-2 gap-2 mb-6">
                  {Object.values(DeviceCategory).map((cat) => {
                    const Icon = CATEGORY_ICONS[cat];
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          setActiveCategory(cat);
                          if (cat === DeviceCategory.CONNECTION) {
                            setTool('connect');
                          } else {
                            setTool('select');
                          }
                        }}
                        className={cn(
                          "flex flex-col items-center justify-center p-2 rounded-xl transition-all border text-center min-h-[70px] gap-2",
                          activeCategory === cat 
                            ? "bg-blue-500/20 border-blue-500/50 text-blue-400 shadow-lg shadow-blue-900/10" 
                            : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10 hover:text-white/60"
                        )}
                      >
                        <Icon size={16} />
                        <span className="text-[9px] font-medium leading-tight">{cat}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-4">
                  {activeCategory === DeviceCategory.CONNECTION ? (
                    <section className="animate-in fade-in slide-in-from-left-2 duration-300">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-[10px] uppercase tracking-widest text-white/30 font-semibold">Cable Type</h2>
                      </div>
                      <div className="flex flex-col gap-1">
                        {([
                          { id: 'STRAIGHT_THROUGH', label: 'Straight-Through', color: 'bg-slate-400' },
                          { id: 'CROSS_OVER', label: 'Cross-Over', color: 'bg-slate-400 border-dashed border-white/40' },
                          { id: 'CONSOLE', label: 'Console', color: 'bg-sky-400' },
                          { id: 'FIBER', label: 'Fiber', color: 'bg-orange-400' },
                          { id: 'SERIAL', label: 'Serial', color: 'bg-red-500' },
                          { id: 'COAXIAL', label: 'Coaxial', color: 'bg-blue-600' },
                        ] as const).map((type) => (
                          <button
                            key={type.id}
                            onClick={() => setCableType(type.id as any)}
                            className={cn(
                              "w-full flex items-center gap-3 p-2 rounded-lg transition-all border border-transparent text-xs",
                              cableType === type.id ? "bg-blue-500/20 border-blue-500/50 text-blue-400" : "hover:bg-white/5 text-white/60"
                            )}
                          >
                            <div className={cn(
                              "w-3 h-3 rounded-full",
                              type.color,
                              type.id === 'CROSS_OVER' ? "border" : ""
                            )} />
                            {type.label}
                          </button>
                        ))}
                      </div>
                    </section>
                  ) : (
                    <DeviceCategorySection 
                      title={activeCategory} 
                      templates={DEVICE_TEMPLATES.filter(t => t.category === activeCategory)} 
                      onAdd={(t) => { handleAddDevice(t); if(isMobile) setIsSidebarOpen(false); }} 
                    />
                  )}
                </div>
              </section>

              <section>
                <h2 className="text-[10px] uppercase tracking-widest text-white/30 font-semibold mb-3">Actions</h2>
                {!state.isSimulating ? (
                  <button 
                    onClick={() => { runPing(); if(isMobile) setIsSidebarOpen(false); }}
                    className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 transition-all font-semibold text-sm shadow-lg shadow-emerald-900/20 min-h-[44px]"
                  >
                    <Play size={16} fill="currentColor" />
                    Simulate Network
                  </button>
                ) : (
                  <button 
                    onClick={stopSimulation}
                    className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-600 hover:bg-red-500 transition-all font-semibold text-sm shadow-lg shadow-red-900/20 min-h-[44px]"
                  >
                    <Square size={16} fill="currentColor" />
                    Stop Simulation
                  </button>
                )}
              </section>
            </div>

            <div className="p-4 border-t border-white/10 bg-black/20">
              <div className="flex items-center gap-2 text-[10px] text-white/40">
                <Info size={12} />
                <span>v1.0.4 Stable Build</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Overlay */}
      {isMobile && isSidebarOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55]"
        />
      )}

      {/* Main Workspace */}
      <div className="flex-1 relative bg-[#141414] overflow-hidden flex flex-col">
        {/* Grid Background */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ 
            backgroundImage: state.viewMode === 'logical' 
              ? 'radial-gradient(circle, white 1px, transparent 1px)' 
              : 'none', 
            backgroundSize: '30px 30px',
            backgroundColor: state.viewMode === 'physical' ? '#1a1a1a' : 'transparent'
          }} 
        />

        {state.viewMode === 'physical' && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
            <div className="absolute top-0 left-0 w-full h-full border-[40px] border-white/5" />
            <div className="absolute top-1/2 left-0 w-full h-px bg-white/10" />
            <div className="absolute top-0 left-1/2 w-px h-full bg-white/10" />
          </div>
        )}

        {/* Top Toolbar */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 p-1.5 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
          <div className="flex items-center gap-1 pr-2 border-r border-white/10">
            <button 
              onClick={undo}
              disabled={historyIndex <= 0}
              className="p-2 rounded-xl text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-all"
              title="Undo (Ctrl+Z)"
            >
              <Undo size={18} />
            </button>
            <button 
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="p-2 rounded-xl text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent transition-all"
              title="Redo (Ctrl+Y)"
            >
              <Redo size={18} />
            </button>
          </div>
          
          <div className="flex items-center gap-1 px-1">
            <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 mr-2">
              <button 
                onClick={() => setState(prev => ({ ...prev, simMode: 'realtime' }))}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  state.simMode === 'realtime' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-white/40 hover:text-white"
                )}
              >
                <Zap size={12} />
                Realtime
              </button>
              <button 
                onClick={() => setState(prev => ({ ...prev, simMode: 'simulation' }))}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  state.simMode === 'simulation' ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20" : "text-white/40 hover:text-white"
                )}
              >
                <Cpu size={12} />
                Simulation
              </button>
            </div>

            <button 
              onClick={() => setState(prev => ({ ...prev, viewMode: 'logical' }))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                state.viewMode === 'logical' ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20" : "text-white/40 hover:bg-white/5"
              )}
            >
              <Layout size={14} />
              Logical
            </button>
            <button 
              onClick={() => setState(prev => ({ ...prev, viewMode: 'physical' }))}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                state.viewMode === 'physical' ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20" : "text-white/40 hover:bg-white/5"
              )}
            >
              <Map size={14} />
              Physical
            </button>
          </div>
        </div>

        <div className="flex-1 relative">
          <Stage 
            width={dimensions.width} 
            height={dimensions.height - (isMobile ? 120 : 0)}
            ref={stageRef}
            scaleX={stageScale}
            scaleY={stageScale}
            x={stagePos.x}
            y={stagePos.y}
            style={{ cursor: getCursor() }}
            draggable={tool === 'select' && state.selectedDeviceIds.length === 0}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={() => setLastDist(0)}
            onDragEnd={(e) => {
              if (e.target === stageRef.current) {
                setStagePos({ x: e.target.x(), y: e.target.y() });
              }
            }}
            onMouseDown={handleStageMouseDown}
            onMouseUp={handleStageMouseUp}
            onMouseMove={(e) => {
              handleStageMouseMove(e);
              if (connectingFrom) {
                const stage = e.target.getStage();
                const pointer = stage?.getPointerPosition();
                if (pointer) {
                  // Adjust for scale and position
                  setMousePos({
                    x: (pointer.x - stagePos.x) / stageScale,
                    y: (pointer.y - stagePos.y) / stageScale
                  });
                }
              }
            }}
            onClick={handleStageClick}
          >
            <Layer>
              {state.viewMode === 'physical' && <PhysicalMap scale={stageScale} />}
              
              {/* Grid Background (Logical) */}
              {state.viewMode === 'logical' && (
                <Group>
                  {[...Array(100)].map((_, i) => (
                    <Line 
                      key={`h-${i}`}
                      points={[-5000, i * 50 - 2500, 5000, i * 50 - 2500]}
                      stroke="#ffffff"
                      strokeWidth={0.5}
                      opacity={0.02}
                    />
                  ))}
                  {[...Array(100)].map((_, i) => (
                    <Line 
                      key={`v-${i}`}
                      points={[i * 50 - 2500, -5000, i * 50 - 2500, 5000]}
                      stroke="#ffffff"
                      strokeWidth={0.5}
                      opacity={0.02}
                    />
                  ))}
                </Group>
              )}
            </Layer>

            <Layer>
              {/* Grid Background (moves with stage) */}
              <Group>
                {[...Array(100)].map((_, i) => (
                  <Line
                    key={`v-${i}`}
                    points={[i * 50, -5000, i * 50, 5000]}
                    stroke="white"
                    strokeWidth={0.5}
                    opacity={0.03}
                  />
                ))}
                {[...Array(100)].map((_, i) => (
                  <Line
                    key={`h-${i}`}
                    points={[-5000, i * 50, 5000, i * 50]}
                    stroke="white"
                    strokeWidth={0.5}
                    opacity={0.03}
                  />
                ))}
              </Group>

              {/* Connections */}
              {state.connections.map((conn) => {
                const from = state.devices.find(d => d.id === conn.fromId);
                const to = state.devices.find(d => d.id === conn.toId);
                if (!from || !to) return null;

                const fromPort = from.ports.find(p => p.id === conn.fromPortId);
                const toPort = to.ports.find(p => p.id === conn.toPortId);

                const getStrokeColor = () => {
                  if (state.isSimulating) return "#10b981";
                  if (conn.type === 'SERIAL') return "#ef4444";
                  if (conn.type === 'FIBER') return "#fb923c";
                  if (conn.type === 'CONSOLE') return "#38bdf8";
                  if (conn.type === 'COAXIAL') return "#2563eb";
                  return "#4b5563";
                };

                const startX = from.x + ICON_SIZE/2;
                const startY = from.y + ICON_SIZE/2;
                const endX = to.x + ICON_SIZE/2;
                const endY = to.y + ICON_SIZE/2;

                // Calculate label positions (slightly offset from ends)
                const labelOffset = 35;
                const angle = Math.atan2(endY - startY, endX - startX);
                
                const fromLabelX = startX + Math.cos(angle) * labelOffset;
                const fromLabelY = startY + Math.sin(angle) * labelOffset;
                
                const toLabelX = endX - Math.cos(angle) * labelOffset;
                const toLabelY = endY - Math.sin(angle) * labelOffset;

                return (
                  <Group 
                    key={conn.id}
                    onClick={() => {
                      if (tool === 'delete') {
                        deleteConnection(conn.id);
                      } else {
                        setState(prev => ({ ...prev, selectedConnectionId: conn.id, selectedDeviceIds: [], selectedTextBoxId: null }));
                      }
                    }}
                  >
                    <Line
                      points={[startX, startY, endX, endY]}
                      stroke={getStrokeColor()}
                      strokeWidth={conn.type === 'FIBER' ? 1 : 2}
                      dash={state.isSimulating ? [10, 5] : (conn.type === 'SERIAL' || conn.type === 'CROSS_OVER' ? [5, 2] : undefined)}
                      dashOffset={state.isSimulating ? -dashOffset : 0}
                    />
                    
                    {/* Link Status LEDs */}
                    <Circle
                      x={startX + Math.cos(angle) * 20}
                      y={startY + Math.sin(angle) * 20}
                      radius={2.5}
                      fill={fromPort?.isConnected ? "#10b981" : "#ef4444"}
                      shadowBlur={fromPort?.isConnected && blink ? 8 : 0}
                      shadowColor="#10b981"
                      opacity={fromPort?.isConnected && !blink ? 0.6 : 1}
                    />
                    <Circle
                      x={endX - Math.cos(angle) * 20}
                      y={endY - Math.sin(angle) * 20}
                      radius={2.5}
                      fill={toPort?.isConnected ? "#10b981" : "#ef4444"}
                      shadowBlur={toPort?.isConnected && blink ? 8 : 0}
                      shadowColor="#10b981"
                      opacity={toPort?.isConnected && !blink ? 0.6 : 1}
                    />

                    {fromPort && (
                      <Text
                        text={fromPort.name}
                        x={fromLabelX - 30}
                        y={fromLabelY - 5}
                        fontSize={7}
                        fill="#9ca3af"
                        fontFamily="JetBrains Mono"
                        align="center"
                        width={60}
                      />
                    )}
                    {toPort && (
                      <Text
                        text={toPort.name}
                        x={toLabelX - 30}
                        y={toLabelY - 5}
                        fontSize={7}
                        fill="#9ca3af"
                        fontFamily="JetBrains Mono"
                        align="center"
                        width={60}
                      />
                    )}
                  </Group>
                );
              })}

              {/* Ghost Connection */}
              {connectingFrom && mousePos && (
                <Line
                  points={[
                    state.devices.find(d => d.id === connectingFrom)!.x + ICON_SIZE/2,
                    state.devices.find(d => d.id === connectingFrom)!.y + ICON_SIZE/2,
                    mousePos.x,
                    mousePos.y
                  ]}
                  stroke="#3b82f6"
                  strokeWidth={1}
                  dash={[5, 5]}
                  opacity={0.5}
                />
              )}

              {/* Devices */}
              {state.devices.map((device) => {
                const isSelected = state.selectedDeviceIds.includes(device.id);
                const isConnecting = connectingFrom === device.id;
                
                // Calculate physical dimensions for selection ring
                let pWidth = ICON_SIZE;
                let pHeight = ICON_SIZE;
                if (state.viewMode === 'physical') {
                  switch (device.type) {
                    case DeviceType.ROUTER:
                    case DeviceType.SWITCH:
                      pWidth = ICON_SIZE * 3;
                      pHeight = ICON_SIZE * 0.5;
                      break;
                    case DeviceType.PC:
                    case DeviceType.SERVER:
                      pWidth = ICON_SIZE * 1.2;
                      pHeight = ICON_SIZE * 2;
                      break;
                    case DeviceType.LAPTOP:
                      pWidth = ICON_SIZE * 1.5;
                      pHeight = ICON_SIZE * 1.2;
                      break;
                    default:
                      pWidth = ICON_SIZE * 1.5;
                      pHeight = ICON_SIZE * 0.8;
                  }
                }

                return (
                  <Group
                    key={device.id}
                    x={device.x}
                    y={device.y}
                    draggable={tool === 'select'}
                    onMouseDown={(e) => {
                      if (tool === 'select') {
                        handleDeviceClick(device.id, e.evt.shiftKey);
                        e.cancelBubble = true;
                      }
                    }}
                    onTouchStart={(e) => {
                      if (tool === 'connect') {
                        handleDeviceClick(device.id);
                        // Prevent stage click from clearing selection
                        e.cancelBubble = true;
                      } else {
                        handleDeviceClick(device.id);
                      }
                    }}
                    onTouchEnd={() => {
                      setCanDragDeviceId(null);
                    }}
                    onDragStart={() => {
                      setCanDragDeviceId(device.id);
                      if (!state.selectedDeviceIds.includes(device.id)) {
                        setState(prev => ({ ...prev, selectedDeviceIds: [device.id], selectedConnectionId: null }));
                      }
                    }}
                    onDragMove={(e) => {
                      const dx = e.target.x() - device.x;
                      const dy = e.target.y() - device.y;
                      
                      setState(prev => ({
                        ...prev,
                        devices: prev.devices.map(d => {
                          if (prev.selectedDeviceIds.includes(d.id)) {
                            return { ...d, x: d.x + dx, y: d.y + dy };
                          }
                          return d;
                        }),
                      }));
                    }}
                    onDragEnd={(e) => {
                      handleDragEnd(device.id, e);
                      setCanDragDeviceId(null);
                    }}
                    onClick={(e) => handleDeviceClick(device.id, e.evt.shiftKey)}
                    onContextMenu={(e) => handleDeviceContextMenu(e, device.id)}
                    onMouseEnter={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'pointer';
                      setHoveredDeviceId(device.id);
                    }}
                    onMouseLeave={(e) => {
                      const container = e.target.getStage()?.container();
                      if (container) container.style.cursor = 'default';
                      setHoveredDeviceId(null);
                    }}
                  >
                    {/* Device Status LED */}
                    <Circle 
                      x={pWidth - 5}
                      y={5}
                      radius={3}
                      fill={bootingDevices.has(device.id) ? "#fb923c" : "#10b981"}
                      shadowBlur={blink ? 10 : 0}
                      shadowColor={bootingDevices.has(device.id) ? "#fb923c" : "#10b981"}
                      opacity={blink ? 1 : 0.5}
                    />

                    {bootingDevices.has(device.id) && (
                      <Text 
                        text="BOOTING..."
                        x={0}
                        y={-15}
                        width={pWidth}
                        align="center"
                        fill="#fb923c"
                        fontSize={8}
                        fontStyle="bold"
                        fontFamily="JetBrains Mono"
                      />
                    )}

                    {/* Selection Ring */}
                    {(isSelected || isConnecting) && (
                      <Rect
                        width={pWidth + 10}
                        height={pHeight + 10}
                        x={-5}
                        y={-5}
                        stroke={isConnecting ? "#3b82f6" : "#10b981"}
                        strokeWidth={2}
                        dash={[5, 5]}
                        cornerRadius={state.viewMode === 'physical' ? 4 : 10}
                      />
                    )}

                    <RectWithIcon 
                      type={device.type} 
                      isSelected={isSelected} 
                      viewMode={state.viewMode}
                    />

                    <Text
                      text={device.name}
                      y={pHeight + 5}
                      width={pWidth}
                      align="center"
                      fill="white"
                      fontSize={10}
                      fontStyle="bold"
                      fontFamily="Inter"
                      onDblClick={() => setRenamingDeviceId(device.id)}
                    />
                    {device.ipAddress && (
                      <Text
                        text={device.ipAddress}
                        y={ICON_SIZE + 18}
                        width={ICON_SIZE}
                        align="center"
                        fill="#9ca3af"
                        fontSize={8}
                        fontFamily="JetBrains Mono"
                      />
                    )}
                  </Group>
                );
              })}

              {/* Text Boxes */}
              {state.textBoxes.map((box) => {
                const isSelected = state.selectedTextBoxId === box.id;
                return (
                  <Group
                    key={box.id}
                    x={box.x}
                    y={box.y}
                    draggable={tool === 'select'}
                    onMouseDown={(e) => {
                      if (tool === 'select') {
                        handleTextBoxClick(box.id);
                        e.cancelBubble = true;
                      }
                    }}
                    onDragEnd={(e) => handleTextBoxDragEnd(box.id, e)}
                    onClick={() => handleTextBoxClick(box.id)}
                  >
                    {isSelected && (
                      <Rect
                        width={100}
                        height={20}
                        x={-5}
                        y={-2}
                        stroke="#10b981"
                        strokeWidth={1}
                        dash={[2, 2]}
                      />
                    )}
                    <Text
                      text={box.text}
                      fill={box.color}
                      fontSize={box.fontSize}
                      fontFamily="Inter"
                      onDblClick={() => setEditingTextBoxId(box.id)}
                    />
                  </Group>
                );
              })}

              {/* Packets */}
              {state.packets.map((packet) => {
                const from = state.devices.find(d => d.id === packet.fromId);
                const to = state.devices.find(d => d.id === packet.toId);
                if (!from || !to) return null;

                const startX = from.x + ICON_SIZE / 2;
                const startY = from.y + ICON_SIZE / 2;
                const endX = to.x + ICON_SIZE / 2;
                const endY = to.y + ICON_SIZE / 2;

                const currentX = startX + (endX - startX) * packet.progress;
                const currentY = startY + (endY - startY) * packet.progress;

                return (
                  <Group key={packet.id} x={currentX} y={currentY}>
                    <Circle
                      radius={6}
                      fill={packet.type === 'REQUEST' ? "#3b82f6" : "#10b981"}
                      shadowBlur={10}
                      shadowColor={packet.type === 'REQUEST' ? "#3b82f6" : "#10b981"}
                    />
                    <Text
                      text={packet.type === 'REQUEST' ? "REQ" : "REP"}
                      fontSize={6}
                      fill="white"
                      x={-6}
                      y={-3}
                      width={12}
                      align="center"
                    />
                  </Group>
                );
              })}

              {/* Tooltip */}
              {hoveredDeviceId && (
                <Group 
                  x={(state.devices.find(d => d.id === hoveredDeviceId)?.x || 0) + 10} 
                  y={(state.devices.find(d => d.id === hoveredDeviceId)?.y || 0) - 50}
                >
                  {(() => {
                    const device = state.devices.find(d => d.id === hoveredDeviceId);
                    if (!device) return null;
                    return (
                      <>
                        <Rect
                          width={140}
                          height={45}
                          fill="#111827"
                          stroke="#374151"
                          strokeWidth={1}
                          cornerRadius={6}
                          shadowBlur={15}
                          shadowColor="black"
                          opacity={0.95}
                        />
                        <Text
                          text={`${device.name}\n${device.model || 'Generic'}\n${device.ipAddress || 'No IP'}`}
                          fontSize={10}
                          fill="#e5e7eb"
                          padding={8}
                          fontFamily="JetBrains Mono"
                          lineHeight={1.4}
                        />
                      </>
                    );
                  })()}
                </Group>
              )}

              {/* Selection Box */}
              {selectionBox && (
                <Rect
                  x={(Math.min(selectionBox.start.x, selectionBox.end.x) - stagePos.x) / stageScale}
                  y={(Math.min(selectionBox.start.y, selectionBox.end.y) - stagePos.y) / stageScale}
                  width={Math.abs(selectionBox.end.x - selectionBox.start.x) / stageScale}
                  height={Math.abs(selectionBox.end.y - selectionBox.start.y) / stageScale}
                  fill="rgba(16, 185, 129, 0.1)"
                  stroke="#10b981"
                  strokeWidth={1 / stageScale}
                />
              )}
            </Layer>
          </Stage>

          {/* Context Menu */}
          <AnimatePresence>
            {contextMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{ left: contextMenu.x, top: contextMenu.y }}
                className="fixed z-[100] bg-[#242424] border border-white/10 rounded-xl shadow-2xl p-1 min-w-[160px]"
              >
                {contextMenu.deviceId ? (
                  <>
                    <button 
                      onClick={() => {
                        const device = state.devices.find(d => d.id === contextMenu.deviceId);
                        if (device) {
                          const newId = uuidv4();
                          setState(prev => ({
                            ...prev,
                            devices: [...prev.devices, { ...device, id: newId, x: device.x + 50, y: device.y + 50, name: `${device.name} (Copy)` }],
                            selectedDeviceIds: [newId]
                          }));
                        }
                        setContextMenu(null);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <Plus size={14} /> Duplicate
                    </button>
                    <button 
                      onClick={() => {
                        setConnectingFrom(contextMenu.deviceId!);
                        setTool('connect');
                        setContextMenu(null);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <LinkIcon size={14} /> Connect
                    </button>
                    <button 
                      onClick={() => {
                        setRenamingDeviceId(contextMenu.deviceId!);
                        setContextMenu(null);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <Edit2 size={14} /> Rename
                    </button>
                    <div className="h-px bg-white/5 my-1" />
                    <button 
                      onClick={() => {
                        setState(prev => ({
                          ...prev,
                          devices: prev.devices.filter(d => d.id !== contextMenu.deviceId),
                          connections: prev.connections.filter(c => c.fromId !== contextMenu.deviceId && c.toId !== contextMenu.deviceId),
                          selectedDeviceIds: []
                        }));
                        setContextMenu(null);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </>
                ) : (
                  <div className="px-3 py-2 text-xs text-white/30 italic">Workspace Menu</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Rename Input Overlay */}
          <AnimatePresence>
            {renamingDeviceId && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                style={{
                  position: 'absolute',
                  left: (state.devices.find(d => d.id === renamingDeviceId)!.x * stageScale) + stagePos.x,
                  top: ((state.devices.find(d => d.id === renamingDeviceId)!.y + ICON_SIZE + 5) * stageScale) + stagePos.y,
                  width: ICON_SIZE * stageScale,
                  zIndex: 1000,
                  pointerEvents: 'auto'
                }}
              >
                <input
                  autoFocus
                  type="text"
                  defaultValue={state.devices.find(d => d.id === renamingDeviceId)?.name}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const newName = e.currentTarget.value.trim();
                      if (newName) {
                        updateDevice(renamingDeviceId, { name: newName });
                      }
                      setRenamingDeviceId(null);
                    } else if (e.key === 'Escape') {
                      setRenamingDeviceId(null);
                    }
                  }}
                  onBlur={(e) => {
                    const newName = e.currentTarget.value.trim();
                    if (newName) {
                      updateDevice(renamingDeviceId, { name: newName });
                    }
                    setRenamingDeviceId(null);
                  }}
                  className="w-full bg-[#1a1a1a] border border-emerald-500 rounded text-[10px] text-white text-center outline-none py-0.5 px-1 shadow-xl"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* TextBox Edit Overlay */}
          <AnimatePresence>
            {editingTextBoxId && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                style={{
                  position: 'absolute',
                  left: (state.textBoxes.find(t => t.id === editingTextBoxId)!.x * stageScale) + stagePos.x,
                  top: (state.textBoxes.find(t => t.id === editingTextBoxId)!.y * stageScale) + stagePos.y,
                  zIndex: 1000,
                  pointerEvents: 'auto'
                }}
              >
                <input
                  autoFocus
                  type="text"
                  defaultValue={state.textBoxes.find(t => t.id === editingTextBoxId)?.text}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const newText = e.currentTarget.value.trim();
                      if (newText) {
                        setState(prev => ({
                          ...prev,
                          textBoxes: prev.textBoxes.map(t => t.id === editingTextBoxId ? { ...t, text: newText } : t)
                        }));
                      }
                      setEditingTextBoxId(null);
                    } else if (e.key === 'Escape') {
                      setEditingTextBoxId(null);
                    }
                  }}
                  onBlur={(e) => {
                    const newText = e.currentTarget.value.trim();
                    if (newText) {
                      setState(prev => ({
                        ...prev,
                        textBoxes: prev.textBoxes.map(t => t.id === editingTextBoxId ? { ...t, text: newText } : t)
                      }));
                    }
                    setEditingTextBoxId(null);
                  }}
                  className="bg-[#1a1a1a] border border-purple-500 rounded text-xs text-white outline-none py-0.5 px-2 shadow-xl min-w-[150px]"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Port Selection Modal */}
          <AnimatePresence>
            {portSelectionModal && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="bg-[#242424] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
                >
                  <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <LinkIcon size={20} className="text-blue-400" />
                      Select Ports
                    </h3>
                    <button 
                      onClick={() => setPortSelectionModal(null)}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      {/* From Device Ports */}
                      <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold truncate block">
                          {state.devices.find(d => d.id === portSelectionModal.fromId)?.name}
                        </label>
                        <div className="space-y-1 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                          {state.devices.find(d => d.id === portSelectionModal.fromId)?.ports.map(port => (
                            <button
                              key={port.id}
                              disabled={port.isConnected}
                              onClick={() => setSelectedPorts(prev => ({ ...prev, fromPortId: port.id }))}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-lg text-[10px] transition-all border",
                                port.isConnected ? "opacity-30 cursor-not-allowed bg-black/20 border-transparent" :
                                selectedPorts.fromPortId === port.id ? "bg-blue-500/20 border-blue-500/50 text-blue-400" :
                                "bg-white/5 border-transparent hover:bg-white/10"
                              )}
                            >
                              {port.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* To Device Ports */}
                      <div className="space-y-3">
                        <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold truncate block">
                          {state.devices.find(d => d.id === portSelectionModal.toId)?.name}
                        </label>
                        <div className="space-y-1 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                          {state.devices.find(d => d.id === portSelectionModal.toId)?.ports.map(port => (
                            <button
                              key={port.id}
                              disabled={port.isConnected}
                              onClick={() => setSelectedPorts(prev => ({ ...prev, toPortId: port.id }))}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-lg text-[10px] transition-all border",
                                port.isConnected ? "opacity-30 cursor-not-allowed bg-black/20 border-transparent" :
                                selectedPorts.toPortId === port.id ? "bg-blue-500/20 border-blue-500/50 text-blue-400" :
                                "bg-white/5 border-transparent hover:bg-white/10"
                              )}
                            >
                              {port.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-black/20 border-t border-white/5 flex gap-3">
                    <button
                      onClick={() => setPortSelectionModal(null)}
                      className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!selectedPorts.fromPortId || !selectedPorts.toPortId}
                      onClick={finalizeConnection}
                      className="flex-1 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition-all text-sm font-bold shadow-lg shadow-blue-900/20"
                    >
                      Connect
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Zoom Controls */}
          <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-40">
            <button 
              onClick={() => setStageScale(s => Math.min(s * 1.2, 3))}
              className="p-2 bg-[#242424] border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all"
            >
              <Plus size={18} />
            </button>
            <div className="bg-[#242424] border border-white/10 rounded-lg px-2 py-1 text-[10px] font-mono text-white/40 text-center">
              {Math.round(stageScale * 100)}%
            </div>
            <button 
              onClick={() => setStageScale(s => Math.max(s / 1.2, 0.2))}
              className="p-2 bg-[#242424] border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all"
            >
              <Minus size={18} />
            </button>
            <button 
              onClick={() => { setStageScale(1); setStagePos({ x: 0, y: 0 }); }}
              className="p-2 bg-[#242424] border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all"
            >
              <Pointer size={18} />
            </button>
          </div>
        </div>

        {/* Floating Console (Drawer on Mobile) */}
        <AnimatePresence>
          {(isConsoleOpen || !isMobile) && (
            <motion.div 
              initial={isMobile ? { y: 300 } : false}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className={cn(
                "bg-[#1a1a1a]/90 backdrop-blur-md border border-white/10 overflow-hidden flex flex-col shadow-2xl",
                isMobile 
                  ? "fixed bottom-0 left-0 right-0 h-[40vh] z-[70] rounded-t-3xl" 
                  : "absolute bottom-6 left-6 right-6 h-48 rounded-2xl"
              )}
            >
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">System Console</span>
                </div>
                <div className="flex items-center gap-4">
                  <button onClick={() => setLogs([])} className="text-[10px] text-white/40 hover:text-white transition-colors">Clear</button>
                  {isMobile && (
                    <button onClick={() => setIsConsoleOpen(false)} className="text-white/40">
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1">
                {logs.length === 0 && <div className="text-white/20 italic">No activity recorded yet...</div>}
                {logs.map((log) => (
                  <div key={log.id} className={cn(
                    "flex gap-2",
                    log.type === 'success' ? "text-emerald-400" : 
                    log.type === 'error' ? "text-red-400" : "text-white/60"
                  )}>
                    <span className="opacity-30">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                    <span>{log.message}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden flex flex-col bg-[#242424] border-t border-white/10 z-50 pb-safe">
          {tool === 'connect' && (
            <div className="flex items-center gap-4 p-2 border-b border-white/5 bg-black/20 overflow-x-auto no-scrollbar">
              {[
                { id: 'STRAIGHT_THROUGH', label: 'Straight', color: 'bg-slate-400' },
                { id: 'CROSS_OVER', label: 'Cross', color: 'bg-slate-400 border border-white/40' },
                { id: 'CONSOLE', label: 'Console', color: 'bg-sky-400' },
                { id: 'FIBER', label: 'Fiber', color: 'bg-orange-400' },
                { id: 'SERIAL', label: 'Serial', color: 'bg-red-500' },
                { id: 'COAXIAL', label: 'Coax', color: 'bg-blue-600' },
              ].map((type) => (
                <button
                  key={type.id}
                  onClick={() => setCableType(type.id as any)}
                  className={cn(
                    "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border",
                    cableType === type.id ? "bg-blue-500/20 border-blue-500/50 text-blue-400" : "bg-white/5 border-transparent text-white/40"
                  )}
                >
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    type.color
                  )} />
                  {type.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center justify-around p-4">
            <button 
              onClick={() => { setTool('select'); setConnectingFrom(null); }}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                tool === 'select' ? "text-emerald-400" : "text-white/40"
              )}
            >
              <Pointer size={20} />
              <span className="text-[10px]">Select</span>
            </button>
            <button 
              onClick={() => setTool('connect')}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                tool === 'connect' ? "text-blue-400" : "text-white/40"
              )}
            >
              <LinkIcon size={20} />
              <span className="text-[10px]">Link</span>
            </button>
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="flex flex-col items-center gap-1 text-white/40"
            >
              <Box size={20} />
              <span className="text-[10px]">Devices</span>
            </button>
            <button 
              onClick={() => { setTool('delete'); setConnectingFrom(null); }}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                tool === 'delete' ? "text-red-400" : "text-white/40"
              )}
            >
              <Trash2 size={20} />
              <span className="text-[10px]">Delete</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Properties (Drawer on Mobile) */}
      <AnimatePresence>
        {(selectedDevice || selectedTextBox) && (
          <>
            {isMobile && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setState(prev => ({ ...prev, selectedDeviceIds: [], selectedTextBoxId: null }))}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[75]"
              />
            )}
            <motion.div 
              initial={isMobile ? { y: '100%' } : { x: 320 }}
              animate={isMobile ? { y: 0 } : { x: 0 }}
              exit={isMobile ? { y: '100%' } : { x: 320 }}
              className={cn(
                "border-white/10 bg-[#242424] p-6 flex flex-col shadow-2xl z-[80]",
                isMobile 
                  ? "fixed bottom-0 left-0 right-0 h-[70vh] rounded-t-3xl" 
                  : "w-80 border-l relative"
              )}
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Settings2 size={20} className="text-emerald-400" />
                  Properties
                </h2>
                <button 
                  onClick={() => setState(prev => ({ ...prev, selectedDeviceIds: [], selectedTextBoxId: null }))}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {selectedDevice ? (
                <div className="flex-1 flex flex-col">
                  <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <Settings2 className="text-emerald-500" size={20} />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{selectedDevice.name}</div>
                        <div className="text-[10px] text-white/40 font-mono">{selectedDevice.model}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsConfigModalOpen(true)}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/20"
                    >
                      Open Configuration
                    </button>
                  </div>

                  <div className="space-y-6 overflow-y-auto custom-scrollbar pr-2">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Quick Actions</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all flex flex-col items-center gap-2">
                          <Zap size={16} className="text-yellow-400" />
                          <span className="text-[9px] font-bold uppercase">Reboot</span>
                        </button>
                        <button className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all flex flex-col items-center gap-2">
                          <Trash2 size={16} className="text-red-400" />
                          <span className="text-[9px] font-bold uppercase">Reset</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Interfaces</label>
                      <div className="space-y-2">
                        {selectedDevice.ports.map(port => (
                          <div key={port.id} className="flex items-center justify-between p-3 rounded-xl bg-black/20 border border-white/5">
                            <div className="flex items-center gap-2">
                              <div className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                port.isConnected ? "bg-emerald-500" : "bg-white/10"
                              )} />
                              <span className="text-[10px] font-mono text-white/60">{port.name}</span>
                            </div>
                            <span className="text-[9px] text-white/20 uppercase font-bold">{port.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pt-6 border-t border-white/10">
                    <button 
                      onClick={() => {
                        setState(prev => ({
                          ...prev,
                          devices: prev.devices.filter(d => d.id !== selectedDevice.id),
                          connections: prev.connections.filter(c => c.fromId !== selectedDevice.id && c.toId !== selectedDevice.id),
                          selectedDeviceIds: [],
                        }));
                        addLog(`Removed ${selectedDevice.name}`, 'info');
                      }}
                      className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all text-sm font-medium min-h-[44px]"
                    >
                      <Trash2 size={16} />
                      Remove Device
                    </button>
                  </div>
                </div>
              ) : selectedTextBox ? (
                <div className="space-y-6 flex-1 overflow-y-auto">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Text Content</label>
                    <textarea 
                      value={selectedTextBox.text}
                      onChange={(e) => setState(prev => ({
                        ...prev,
                        textBoxes: prev.textBoxes.map(t => t.id === selectedTextBox.id ? { ...t, text: e.target.value } : t)
                      }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors min-h-[100px] resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Font Size ({selectedTextBox.fontSize}px)</label>
                    <input 
                      type="range" 
                      min="8" 
                      max="72" 
                      value={selectedTextBox.fontSize}
                      onChange={(e) => setState(prev => ({
                        ...prev,
                        textBoxes: prev.textBoxes.map(t => t.id === selectedTextBox.id ? { ...t, fontSize: parseInt(e.target.value) } : t)
                      }))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Color</label>
                    <div className="flex flex-wrap gap-2">
                      {['#ffffff', '#9ca3af', '#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'].map(color => (
                        <button
                          key={color}
                          onClick={() => setState(prev => ({
                            ...prev,
                            textBoxes: prev.textBoxes.map(t => t.id === selectedTextBox.id ? { ...t, color } : t)
                          }))}
                          className={cn(
                            "w-8 h-8 rounded-full border-2 transition-all",
                            selectedTextBox.color === color ? "border-emerald-500 scale-110" : "border-transparent"
                          )}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto pt-6 border-t border-white/10">
                    <button 
                      onClick={() => {
                        setState(prev => ({
                          ...prev,
                          textBoxes: prev.textBoxes.filter(t => t.id !== selectedTextBox.id),
                          selectedTextBoxId: null,
                        }));
                        addLog(`Removed text box`, 'info');
                      }}
                      className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all text-sm font-medium min-h-[44px]"
                    >
                      <Trash2 size={16} />
                      Remove Text Box
                    </button>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Simulation Panel */}
      <AnimatePresence>
        {state.isSimulating && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 right-6 w-96 max-h-[400px] bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl z-[60] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-emerald-400 animate-pulse" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-white">Simulation Panel</h3>
              </div>
              <button 
                onClick={stopSimulation}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
              <div className="grid grid-cols-4 text-[10px] uppercase tracking-widest text-white/30 font-bold px-2 mb-2">
                <div>Time</div>
                <div>Last</div>
                <div>At</div>
                <div>Type</div>
              </div>
              
              {state.eventList.map((event) => (
                <div 
                  key={event.id}
                  className="grid grid-cols-4 items-center p-2 rounded-xl bg-white/5 border border-white/5 text-[10px] text-white/60 hover:bg-white/10 transition-all cursor-pointer group"
                >
                  <div className="font-mono">{event.time}</div>
                  <div className="truncate">{event.lastDevice}</div>
                  <div className="truncate font-bold text-white/80">{event.atDevice}</div>
                  <div>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                      {event.type}
                    </span>
                  </div>
                  <div className="col-span-4 mt-1 text-[9px] text-white/30 italic group-hover:text-white/50 transition-all">
                    {event.info}
                  </div>
                </div>
              ))}
              
              {state.eventList.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-white/20 italic">
                  <Activity size={32} className="mb-4 opacity-10" />
                  <p className="text-xs">No events captured yet</p>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-white/5 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] text-white/40 font-medium">Capturing Events...</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setState(prev => ({ ...prev, eventList: [] }))}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold text-white/60 transition-all"
                >
                  Reset
                </button>
                <button className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-bold text-white/60 transition-all">
                  Filter
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Device Configuration Modal */}
      {isConfigModalOpen && selectedDevice && (
        <DeviceConfigModal 
          device={selectedDevice}
          onClose={() => setIsConfigModalOpen(false)}
          onUpdate={(updates) => updateDevice(selectedDevice.id, updates)}
          onCommand={(cmd) => processCommand(selectedDevice.id, cmd)}
        />
      )}
    </div>
  );
}

function PhysicalMap({ scale }: { scale: number }) {
  const isHighZoom = scale > 1.5;
  const isMediumZoom = scale > 0.8;
  
  return (
    <Group>
      {/* Base Terrain - Realistic Earthy/Asphalt Tone */}
      <Rect 
        x={-5000} y={-5000} width={10000} height={10000} 
        fill="#1e2124" 
      />
      
      {/* Grass/Parks */}
      <Rect x={-2000} y={-2000} width={1200} height={1200} fill="#14532d" opacity={0.3} cornerRadius={20} />
      <Rect x={1000} y={500} width={800} height={1500} fill="#14532d" opacity={0.3} cornerRadius={20} />
      
      {/* Water Bodies */}
      <Rect x={-5000} y={3000} width={10000} height={2000} fill="#1e3a8a" opacity={0.4} />
      
      {/* Major Roads with Lanes */}
      {[...Array(10)].map((_, i) => (
        <Group key={`road-h-${i}`}>
          <Rect 
            x={-5000} y={i * 1000 - 4000} width={10000} height={60} 
            fill="#334155" 
          />
          {isMediumZoom && (
            <Line 
              points={[-5000, i * 1000 - 3970, 5000, i * 1000 - 3970]}
              stroke="#f1f5f9"
              strokeWidth={2}
              dash={[20, 20]}
              opacity={0.5}
            />
          )}
        </Group>
      ))}
      {[...Array(10)].map((_, i) => (
        <Group key={`road-v-${i}`}>
          <Rect 
            x={i * 1000 - 4000} y={-5000} width={60} height={10000} 
            fill="#334155" 
          />
          {isMediumZoom && (
            <Line 
              points={[i * 1000 - 3970, -5000, i * 1000 - 3970, 5000]}
              stroke="#f1f5f9"
              strokeWidth={2}
              dash={[20, 20]}
              opacity={0.5}
            />
          )}
        </Group>
      ))}

      {/* City Grid / Streets (Subtle) */}
      {[...Array(40)].map((_, i) => (
        <Line 
          key={`h-${i}`}
          points={[-5000, i * 200 - 4000, 5000, i * 200 - 4000]}
          stroke="#ffffff"
          strokeWidth={1}
          opacity={0.03}
        />
      ))}

      {/* Buildings / Infrastructure */}
      {isMediumZoom && (
        <Group>
          {[...Array(150)].map((_, i) => {
            const x = (i % 15) * 600 - 4000 + (Math.random() * 50);
            const y = Math.floor(i / 10) * 600 - 3000 + (Math.random() * 50);
            
            // Skip if in water or major road
            if (y > 2900) return null;
            if (Math.abs(x % 1000) < 100 || Math.abs(y % 1000) < 100) return null;

            const bWidth = 80 + Math.random() * 60;
            const bHeight = 80 + Math.random() * 60;
            const bColor = ["#334155", "#475569", "#1e293b", "#0f172a"][i % 4];

            return (
              <Group key={i} x={x} y={y}>
                {/* Building Shadow */}
                <Rect 
                  x={5} y={5} width={bWidth} height={bHeight} 
                  fill="black" opacity={0.3} cornerRadius={2}
                />
                {/* Building Block */}
                <Rect 
                  width={bWidth} height={bHeight} 
                  fill={bColor} 
                  stroke="#444" 
                  strokeWidth={1}
                  cornerRadius={2}
                />
                {/* Roof Details */}
                {isHighZoom && (
                  <Group>
                    <Rect x={bWidth * 0.2} y={bWidth * 0.2} width={bWidth * 0.6} height={bHeight * 0.6} fill="#111" opacity={0.5} />
                    <Circle x={bWidth * 0.8} y={bHeight * 0.2} radius={5} fill="#333" />
                  </Group>
                )}
              </Group>
            );
          })}
        </Group>
      )}

      {/* Power Grid Lines - Realistic High Voltage Lines */}
      {isHighZoom && (
        <Group>
          <Line points={[-4000, -4000, 4000, 4000]} stroke="#f59e0b" strokeWidth={2} opacity={0.2} />
          <Line points={[4000, -4000, -4000, 4000]} stroke="#f59e0b" strokeWidth={2} opacity={0.2} />
          {/* Pylons */}
          {[...Array(10)].map((_, i) => (
            <Rect key={i} x={i * 800 - 4000} y={i * 800 - 4000} width={20} height={20} fill="#444" rotation={45} />
          ))}
        </Group>
      )}
    </Group>
  );
}

// Helper component to render device icons in Konva
function RectWithIcon({ type, isSelected, viewMode }: { type: DeviceType, isSelected: boolean, viewMode: 'logical' | 'physical' }) {
  const isPhysical = viewMode === 'physical';
  
  // Physical dimensions are more varied
  let width = ICON_SIZE;
  let height = ICON_SIZE;
  
  if (isPhysical) {
    switch (type) {
      case DeviceType.ROUTER:
      case DeviceType.SWITCH:
        width = ICON_SIZE * 3;
        height = ICON_SIZE * 0.5;
        break;
      case DeviceType.PC:
      case DeviceType.SERVER:
        width = ICON_SIZE * 1.2;
        height = ICON_SIZE * 2;
        break;
      case DeviceType.LAPTOP:
        width = ICON_SIZE * 1.5;
        height = ICON_SIZE * 1.2;
        break;
      default:
        width = ICON_SIZE * 1.5;
        height = ICON_SIZE * 0.8;
    }
  }

  const baseColor = isSelected ? "#10b981" : "#2d2d2d";
  const accentColor = isSelected ? "#34d399" : "#4a4a4a";
  
  return (
    <Group>
      {/* Main Body with Gradient */}
      <Rect
        width={width}
        height={height}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: width, y: height }}
        fillLinearGradientColorStops={[0, baseColor, 1, "#1a1a1a"]}
        cornerRadius={isPhysical ? 2 : 8}
        stroke={isSelected ? "#10b981" : "#404040"}
        strokeWidth={1}
        shadowBlur={isSelected ? 15 : 5}
        shadowColor={isSelected ? "#10b981" : "black"}
        shadowOpacity={0.5}
      />
      
      {isPhysical && (
        <Group>
          {/* Rack Ears for Network Devices */}
          {(type === DeviceType.ROUTER || type === DeviceType.SWITCH) && (
            <Group>
              <Rect x={-6} y={0} width={6} height={height} fill="#333" cornerRadius={1} />
              <Rect x={width} y={0} width={6} height={height} fill="#333" cornerRadius={1} />
              {/* Screws */}
              <Circle x={-3} y={height * 0.25} radius={1.5} fill="#555" />
              <Circle x={-3} y={height * 0.75} radius={1.5} fill="#555" />
              <Circle x={width + 3} y={height * 0.25} radius={1.5} fill="#555" />
              <Circle x={width + 3} y={height * 0.75} radius={1.5} fill="#555" />
            </Group>
          )}
          
          {/* Specific Physical Details */}
          {type === DeviceType.SWITCH && (
            <Group x={10} y={height/2 - 6}>
              {[...Array(24)].map((_, i) => (
                <Rect 
                  key={i} 
                  x={(i % 12) * 10} 
                  y={Math.floor(i / 12) * 8} 
                  width={6} height={6} 
                  fill="#000" stroke="#444" strokeWidth={0.5} cornerRadius={1} 
                />
              ))}
              {/* SFP Ports */}
              <Group x={130}>
                <Rect x={0} y={0} width={12} height={12} fill="#222" stroke="#666" cornerRadius={1} />
                <Rect x={15} y={0} width={12} height={12} fill="#222" stroke="#666" cornerRadius={1} />
              </Group>
            </Group>
          )}

          {type === DeviceType.ROUTER && (
            <Group x={10} y={height/2 - 8}>
              <Rect x={0} y={0} width={20} height={16} fill="#000" stroke="#444" cornerRadius={1} />
              <Rect x={25} y={0} width={20} height={16} fill="#000" stroke="#444" cornerRadius={1} />
              <Rect x={50} y={4} width={40} height={8} fill="#111" stroke="#333" cornerRadius={1} />
              {/* Console Port */}
              <Rect x={100} y={4} width={12} height={8} fill="#0ea5e9" stroke="#0369a1" cornerRadius={1} />
              <Text x={100} y={14} text="CON" fill="#0ea5e9" fontSize={4} fontFamily="JetBrains Mono" />
            </Group>
          )}

          {type === DeviceType.SERVER && (
            <Group>
              {/* Server Rack Details */}
              {[...Array(8)].map((_, i) => (
                <Rect key={i} x={width * 0.1} y={height * 0.15 + i * height * 0.1} width={width * 0.8} height={height * 0.05} fill="#111" cornerRadius={0.5} />
              ))}
              {/* Drive Bays */}
              <Group x={width * 0.2} y={height * 0.1}>
                {[...Array(4)].map((_, i) => (
                  <Rect key={i} x={0} y={i * height * 0.2} width={width * 0.6} height={height * 0.15} fill="#222" stroke="#333" cornerRadius={1} />
                ))}
              </Group>
              {/* Status LEDs */}
              <Group x={width * 0.85} y={height * 0.1}>
                <Circle y={0} radius={1.5} fill="#10b981" />
                <Circle y={10} radius={1.5} fill="#fb923c" />
                <Circle y={20} radius={1.5} fill="#3b82f6" />
              </Group>
            </Group>
          )}

          {type === DeviceType.PC && (
            <Group>
              {/* Case Details */}
              <Rect x={width * 0.1} y={height * 0.1} width={width * 0.8} height={height * 0.1} fill="#111" cornerRadius={1} />
              <Rect x={width * 0.1} y={height * 0.8} width={width * 0.8} height={height * 0.1} fill="#111" cornerRadius={1} />
              {/* Optical Drive */}
              <Rect x={width * 0.2} y={height * 0.2} width={width * 0.6} height={height * 0.05} fill="#333" stroke="#444" strokeWidth={0.5} />
              {/* Power Button */}
              <Circle x={width * 0.5} y={height * 0.7} radius={4} fill="#222" stroke="#444" />
              <Circle x={width * 0.5} y={height * 0.7} radius={1.5} fill="#10b981" opacity={0.8} />
              {/* Front Ports */}
              <Rect x={width * 0.3} y={height * 0.85} width={6} height={3} fill="#000" />
              <Rect x={width * 0.45} y={height * 0.85} width={6} height={3} fill="#000" />
            </Group>
          )}

          {type === DeviceType.LAPTOP && (
            <Group>
              {/* Screen Lid */}
              <Rect x={0} y={0} width={width} height={height * 0.05} fill="#333" cornerRadius={1} />
              {/* Keyboard Area */}
              <Rect x={width * 0.1} y={height * 0.2} width={width * 0.8} height={height * 0.5} fill="#111" cornerRadius={1} />
              {/* Trackpad */}
              <Rect x={width * 0.35} y={height * 0.75} width={width * 0.3} height={height * 0.15} fill="#111" stroke="#222" cornerRadius={1} />
              {/* Side Ports */}
              <Rect x={-2} y={height * 0.4} width={2} height={4} fill="#000" />
              <Rect x={width} y={height * 0.4} width={2} height={4} fill="#000" />
            </Group>
          )}
          
          {/* Status LEDs */}
          <Group x={width - 25} y={height - 10}>
            <Circle x={0} y={0} radius={1.5} fill="#10b981" />
            <Circle x={6} y={0} radius={1.5} fill="#10b981" />
            <Circle x={12} y={0} radius={1.5} fill="#f59e0b" />
          </Group>
        </Group>
      )}

      {/* Glossy Overlay for Logical View */}
      {!isPhysical && (
        <Rect
          width={width}
          height={height / 2}
          fillLinearGradientStartPoint={{ x: 0, y: 0 }}
          fillLinearGradientEndPoint={{ x: 0, y: height / 2 }}
          fillLinearGradientColorStops={[0, "rgba(255,255,255,0.1)", 1, "transparent"]}
          cornerRadius={[8, 8, 0, 0]}
          listening={false}
        />
      )}

      {/* Visual indicators for device types - only in logical mode */}
      {!isPhysical && type === DeviceType.ROUTER && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          <Circle radius={14} stroke={accentColor} strokeWidth={3} />
          <Circle radius={10} stroke="white" strokeWidth={1.5} opacity={0.8} />
          <Line points={[-10, 0, 10, 0]} stroke="white" strokeWidth={1.5} opacity={0.8} />
          <Line points={[0, -10, 0, 10]} stroke="white" strokeWidth={1.5} opacity={0.8} />
          {/* LED indicators */}
          <Circle x={-16} y={-16} radius={1.5} fill="#10b981" />
          <Circle x={-12} y={-16} radius={1.5} fill="#10b981" />
        </Group>
      )}
      {type === DeviceType.SWITCH && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          <Rect x={-16} y={-10} width={32} height={20} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} cornerRadius={2} />
          {/* Ports */}
          {[...Array(4)].map((_, i) => (
            <Rect key={i} x={-12 + i * 6.5} y={-4} width={4} height={4} fill="#000" cornerRadius={0.5} />
          ))}
          {[...Array(4)].map((_, i) => (
            <Rect key={i} x={-12 + i * 6.5} y={2} width={4} height={4} fill="#000" cornerRadius={0.5} />
          ))}
          {/* LED strip */}
          <Rect x={-14} y={-8} width={28} height={1} fill="#10b981" opacity={0.5} />
        </Group>
      )}
      {type === DeviceType.PC && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          {/* Monitor */}
          <Rect x={-16} y={-14} width={32} height={22} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} cornerRadius={2} />
          <Rect x={-14} y={-12} width={28} height={16} fill="#000" cornerRadius={1} />
          {/* Screen highlight */}
          <Rect x={-14} y={-12} width={28} height={8} fillLinearGradientStartPoint={{x:0, y:0}} fillLinearGradientEndPoint={{x:0, y:8}} fillLinearGradientColorStops={[0, 'rgba(255,255,255,0.05)', 1, 'transparent']} />
          {/* Stand */}
          <Rect x={-4} y={8} width={8} height={4} fill={accentColor} />
          <Rect x={-10} y={12} width={20} height={2} fill={accentColor} cornerRadius={1} />
        </Group>
      )}
      {type === DeviceType.SERVER && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          <Rect x={-12} y={-16} width={24} height={32} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} cornerRadius={2} />
          {/* Drive bays */}
          {[...Array(3)].map((_, i) => (
            <Group key={i} y={-10 + i * 10}>
              <Rect x={-8} y={-2} width={16} height={6} fill="#000" cornerRadius={1} />
              <Circle x={6} y={1} radius={1} fill="#10b981" />
            </Group>
          ))}
        </Group>
      )}
      {type === DeviceType.LAPTOP && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          {/* Screen */}
          <Rect x={-16} y={-12} width={32} height={20} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} cornerRadius={2} />
          <Rect x={-14} y={-10} width={28} height={16} fill="#000" cornerRadius={1} />
          {/* Base */}
          <Rect x={-18} y={8} width={36} height={4} fill={accentColor} cornerRadius={[0, 0, 4, 4]} />
          <Rect x={-8} y={9} width={16} height={1.5} fill="#000" opacity={0.3} cornerRadius={1} />
        </Group>
      )}
      {type === DeviceType.PRINTER && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          <Rect x={-14} y={-6} width={28} height={16} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} cornerRadius={2} />
          {/* Paper tray */}
          <Rect x={-10} y={-12} width={20} height={8} fill={accentColor} cornerRadius={[2, 2, 0, 0]} />
          <Rect x={-8} y={-10} width={16} height={4} fill="#fff" opacity={0.2} />
          {/* Output slot */}
          <Rect x={-10} y={4} width={20} height={2} fill="#000" />
          {/* Buttons */}
          <Circle x={10} y={0} radius={1.5} fill="#10b981" />
        </Group>
      )}
      {type === DeviceType.WIRELESS && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          <Rect x={-16} y={-4} width={32} height={12} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} cornerRadius={2} />
          {/* Antennas */}
          <Line points={[-10, -4, -10, -16]} stroke={accentColor} strokeWidth={2} />
          <Line points={[10, -4, 10, -16]} stroke={accentColor} strokeWidth={2} />
          {/* Signal LEDs */}
          {[...Array(3)].map((_, i) => (
            <Circle key={i} x={-8 + i * 8} y={2} radius={1.5} fill="#10b981" />
          ))}
        </Group>
      )}
      {type === DeviceType.CLOUD && (
        <Group x={ICON_SIZE/2} y={ICON_SIZE/2}>
          <Circle x={-10} y={0} radius={10} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} />
          <Circle x={10} y={0} radius={10} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} />
          <Circle x={0} y={-8} radius={10} fill="#1f1f1f" stroke={accentColor} strokeWidth={1} />
          <Rect x={-10} y={0} width={20} height={10} fill="#1f1f1f" />
          <Line points={[-10, 10, 10, 10]} stroke={accentColor} strokeWidth={1} />
          {/* Internal detail */}
          <Circle x={0} y={-2} radius={4} stroke="white" strokeWidth={1} opacity={0.2} />
        </Group>
      )}
    </Group>
  );
}

function DeviceCategorySection({ title, templates, onAdd }: { title: string, templates: DeviceTemplate[], onAdd: (t: DeviceTemplate) => void }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="space-y-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-[9px] uppercase tracking-widest text-white/20 font-bold hover:text-white/40 transition-colors"
      >
        {title}
        {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      
      {isOpen && (
        <div className="space-y-1">
          {templates.length > 0 ? (
            templates.map((template, idx) => (
              <button
                key={`${template.type}-${template.model}-${idx}`}
                onClick={() => onAdd(template)}
                className="w-full flex items-center gap-3 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all border border-white/5 group"
              >
                <div className="p-1.5 rounded-md bg-white/5 group-hover:bg-emerald-500/20 transition-colors">
                  <template.icon size={16} className="group-hover:text-emerald-400" />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <div className="text-xs font-medium truncate">{template.label}</div>
                  {template.model && <div className="text-[8px] text-white/30 font-mono">{template.model}</div>}
                </div>
                <Plus size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))
          ) : (
            <div className="p-4 text-center border border-dashed border-white/5 rounded-lg">
              <span className="text-[10px] text-white/20 italic">No devices in this category yet</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
